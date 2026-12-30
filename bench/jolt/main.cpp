// Steps a scene in Jolt: `jolt-rival SCENE WARM STEPS RUNS PARTS`.
//
// The same as `rapier/src/main.rs`. Whatever is not set here is as Jolt comes: 10 rounds for speeds and 2 for
// places, and boxes with an edge rounded by 5 cm. PARTS is how many smaller steps each step is made of.
// It comes with 1, and tall towers want more.
//
// `jolt-rival rays SCENE RAYS RUNS PARTS` follows rays instead, as `rapier/src/main.rs` says.
#include <Jolt/Jolt.h>

#include <Jolt/Core/Factory.h>
#include <Jolt/Core/JobSystemSingleThreaded.h>
#include <Jolt/Core/TempAllocator.h>
#include <Jolt/Physics/Body/BodyCreationSettings.h>
#include <Jolt/Physics/Collision/CastResult.h>
#include <Jolt/Physics/Collision/NarrowPhaseQuery.h>
#include <Jolt/Physics/Collision/RayCast.h>
#include <Jolt/Physics/Collision/Shape/BoxShape.h>
#include <Jolt/Physics/Collision/Shape/CapsuleShape.h>
#include <Jolt/Physics/Collision/Shape/ConvexHullShape.h>
#include <Jolt/Physics/Collision/Shape/CylinderShape.h>
#include <Jolt/Physics/Collision/Shape/HeightFieldShape.h>
#include <Jolt/Physics/Collision/Shape/MeshShape.h>
#include <Jolt/Physics/Collision/Shape/SphereShape.h>
#include <Jolt/Physics/Collision/Shape/StaticCompoundShape.h>
#include <Jolt/Physics/PhysicsSettings.h>
#include <Jolt/Physics/PhysicsSystem.h>
#include <Jolt/RegisterTypes.h>

#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <limits>
#include <vector>

using namespace JPH;

static constexpr float STEP = 1.0f / 60.0f;
static constexpr float DENSITY = 500.0f;
static constexpr float FRICTION = 0.5f;
// Room for more than any scene needs.
static constexpr uint MOST_BODIES = 4096;
static constexpr uint MOST_PAIRS = 65536;

namespace Layers {
static constexpr ObjectLayer FIXED = 0;
static constexpr ObjectLayer LOOSE = 1;
}

class LayerPairs final : public ObjectLayerPairFilter {
public:
	bool ShouldCollide(ObjectLayer a, ObjectLayer b) const override
	{
		return a == Layers::LOOSE || b == Layers::LOOSE;
	}
};

class BroadLayers final : public BroadPhaseLayerInterface {
public:
	uint GetNumBroadPhaseLayers() const override { return 2; }
	BroadPhaseLayer GetBroadPhaseLayer(ObjectLayer layer) const override
	{
		return BroadPhaseLayer(uint8(layer));
	}
};

class LayerAgainstBroad final : public ObjectVsBroadPhaseLayerFilter {
public:
	bool ShouldCollide(ObjectLayer a, BroadPhaseLayer b) const override
	{
		return a == Layers::LOOSE || b == BroadPhaseLayer(uint8(Layers::LOOSE));
	}
};

// A line of the scene: its kind, its middle and its size, as `bench/scenes.blood` says.
struct Thing {
	int kind;
	Vec3 at, size;
	bool IsWall() const { return kind == 0 || kind == 7 || kind == 8; }
};

// The corners of every stone, and the boxes of every hammer.
static std::vector<Vec3> stone_corners;
static std::vector<Thing> hammer_boxes;
// The heights of hills, a metre apart and across along x first.
static std::vector<float> heights;

// Hills as triangles or as heights.
static Ref<ShapeSettings> land_of(bool from_heights)
{
	uint across = uint(std::sqrt(float(heights.size())));
	float half = float(across - 1) / 2.0f;
	if (from_heights)
		return new HeightFieldShapeSettings(heights.data(), Vec3(-half, 0.0f, -half), Vec3::sReplicate(1.0f), across);
	VertexList points;
	IndexedTriangleList triangles;
	for (uint i = 0; i < across * across; i++)
		points.push_back(Float3(float(i % across) - half, heights[i], float(i / across) - half));
	for (uint z = 0; z + 1 < across; z++)
		for (uint x = 0; x + 1 < across; x++) {
			uint here = z * across + x, below = here + across;
			triangles.push_back(IndexedTriangle(here, below, below + 1, 0));
			triangles.push_back(IndexedTriangle(here, below + 1, here + 1, 0));
		}
	return new MeshShapeSettings(points, triangles);
}

static Ref<ShapeSettings> shape_of(const Thing &thing)
{
	if (thing.kind == 7 || thing.kind == 8) return land_of(thing.kind == 8);
	Vec3 size = thing.size;
	Ref<ConvexShapeSettings> shape;
	switch (thing.kind) {
	case 2: shape = new SphereShapeSettings(size.GetX()); break;
	case 3: shape = new CapsuleShapeSettings(size.GetX(), size.GetY()); break;
	case 4: shape = new CylinderShapeSettings(size.GetX(), size.GetY()); break;
	case 5: shape = new ConvexHullShapeSettings(stone_corners.data(), int(stone_corners.size())); break;
	case 6: {
		Ref<StaticCompoundShapeSettings> hammer = new StaticCompoundShapeSettings;
		for (const Thing &box : hammer_boxes)
			hammer->AddShape(box.at, Quat::sIdentity(), shape_of(box));
		return hammer.GetPtr();
	}
	default: shape = new BoxShapeSettings(size); break;
	}
	shape->SetDensity(DENSITY);
	return shape.GetPtr();
}

static void add(BodyInterface &bodies, std::vector<BodyID> *loose, const Thing &thing)
{
	Ref<ShapeSettings> shape = shape_of(thing);
	EMotionType kind = loose ? EMotionType::Dynamic : EMotionType::Static;
	ObjectLayer layer = loose ? Layers::LOOSE : Layers::FIXED;
	BodyCreationSettings body(shape->Create().Get(), thing.at, Quat::sIdentity(), kind, layer);
	body.mFriction = FRICTION;
	body.mRestitution = 0.0f;
	body.mLinearDamping = 0.0f;
	body.mAngularDamping = 0.0f;
	body.mAllowSleeping = false;
	BodyID id = bodies.CreateAndAddBody(body, loose ? EActivation::Activate : EActivation::DontActivate);
	if (loose) loose->push_back(id);
}

// Follows rays through a world that has made a step.
static void follow_rays(PhysicsSystem &world, const char *path, int runs)
{
	std::ifstream file(path);
	std::vector<RRayCast> rays;
	// Further than anything in the scenes, as the length of a ray is part of its direction here.
	constexpr float FAR = 1000.0f;
	for (float x, y, z, a, b, c; file >> x >> y >> z >> a >> b >> c;)
		rays.push_back(RRayCast(RVec3(x, y, z), Vec3(a, b, c) * FAR));
	const NarrowPhaseQuery &seen = world.GetNarrowPhaseQueryNoLock();
	double best = std::numeric_limits<double>::max(), sum = 0.0;
	size_t hits = 0;
	for (int run = 0; run < runs; run++) {
		hits = 0, sum = 0.0;
		auto start = std::chrono::steady_clock::now();
		for (const RRayCast &ray : rays) {
			RayCastResult hit;
			if (!seen.CastRay(ray, hit)) continue;
			hits++;
			sum += hit.mFraction * FAR;
		}
		std::chrono::duration<double, std::nano> took = std::chrono::steady_clock::now() - start;
		best = std::min(best, took.count() / rays.size());
	}
	std::printf("%.9g %zu %.9g\n", best, hits, sum);
}

int main(int count, char **words)
{
	if (count != 6) {
		std::fprintf(stderr, "usage: jolt-rival [rays] SCENE [WARM STEPS | RAYS] RUNS PARTS\n");
		return 2;
	}
	bool only_rays = std::strcmp(words[1], "rays") == 0;
	std::ifstream scene(words[only_rays ? 2 : 1]);
	std::vector<Thing> things;
	int kind;
	for (float x, y, z, a, b, c; scene >> kind >> x >> y >> z >> a >> b >> c;) {
		if (kind == 10) {
			stone_corners.push_back(Vec3(x, y, z));
			continue;
		}
		if (kind == 11) {
			hammer_boxes.push_back({1, Vec3(x, y, z), Vec3(a, b, c)});
			continue;
		}
		if (kind == 12) {
			heights.push_back(y);
			continue;
		}
		if (kind < 0 || kind > 8) {
			std::fprintf(stderr, "%d is a kind that is not known\n", kind);
			return 1;
		}
		things.push_back({kind, Vec3(x, y, z), Vec3(a, b, c)});
	}
	if (things.empty()) {
		std::fprintf(stderr, "nothing in %s\n", words[only_rays ? 2 : 1]);
		return 1;
	}
	int warm = only_rays ? 1 : std::atoi(words[2]);
	int steps = only_rays ? 1 : std::atoi(words[3]), runs = std::atoi(words[4]);
	int parts = std::atoi(words[5]);

	RegisterDefaultAllocator();
	Factory::sInstance = new Factory();
	RegisterTypes();
	TempAllocatorImpl memory(256 * 1024 * 1024);
	JobSystemSingleThreaded jobs(cMaxPhysicsJobs);
	BroadLayers broad;
	LayerAgainstBroad against;
	LayerPairs pairs;

	double best = std::numeric_limits<double>::max();
	float sank = 0.0f, strayed = 0.0f;
	for (int run = 0; run < runs; run++) {
		PhysicsSystem world;
		world.Init(MOST_BODIES, 0, MOST_PAIRS, MOST_PAIRS, broad, against, pairs);
		world.SetGravity(Vec3(0.0f, -9.81f, 0.0f));
		BodyInterface &bodies = world.GetBodyInterfaceNoLock();
		std::vector<BodyID> loose;
		std::vector<Vec3> begins;
		add(bodies, nullptr, {0, Vec3(0.0f, -1.0f, 0.0f), Vec3(50.0f, 1.0f, 50.0f)});
		for (const Thing &thing : things) {
			add(bodies, thing.IsWall() ? nullptr : &loose, thing);
			if (!thing.IsWall()) begins.push_back(thing.at);
		}
		world.OptimizeBroadPhase();

		EPhysicsUpdateError failed = EPhysicsUpdateError::None;
		if (only_rays) {
			world.Update(STEP, parts, &memory, &jobs);
			follow_rays(world, words[3], runs);
			return 0;
		}
		for (int i = 0; i < warm; i++) failed |= world.Update(STEP, parts, &memory, &jobs);
		auto start = std::chrono::steady_clock::now();
		for (int i = 0; i < steps; i++) failed |= world.Update(STEP, parts, &memory, &jobs);
		std::chrono::duration<double, std::milli> took = std::chrono::steady_clock::now() - start;
		if (failed != EPhysicsUpdateError::None) {
			std::fprintf(stderr, "Jolt ran out of room for contacts\n");
			return 1;
		}
		best = std::min(best, took.count() / steps);
		for (size_t i = 0; i < begins.size(); i++) {
			Vec3 to = Vec3(bodies.GetCenterOfMassPosition(loose[i]));
			sank = std::max(sank, begins[i].GetY() - to.GetY());
			strayed = std::max(strayed, std::hypot(to.GetX() - begins[i].GetX(), to.GetZ() - begins[i].GetZ()));
		}
	}
	std::printf("%.9g %.9g %.9g\n", best, sank, strayed);
	return 0;
}
