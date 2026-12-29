// Steps a scene of boxes in Jolt: `jolt-rival SCENE WARM STEPS RUNS PARTS`.
//
// The same as `rapier/src/main.rs`. Whatever is not set here is as Jolt comes: 10 rounds for speeds and 2 for
// places, and boxes with an edge rounded by 5 cm. PARTS is how many smaller steps each step is made of.
// It comes with 1, and tall towers want more.
#include <Jolt/Jolt.h>

#include <Jolt/Core/Factory.h>
#include <Jolt/Core/JobSystemSingleThreaded.h>
#include <Jolt/Core/TempAllocator.h>
#include <Jolt/Physics/Body/BodyCreationSettings.h>
#include <Jolt/Physics/Collision/Shape/BoxShape.h>
#include <Jolt/Physics/PhysicsSettings.h>
#include <Jolt/Physics/PhysicsSystem.h>
#include <Jolt/RegisterTypes.h>

#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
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

static void add(BodyInterface &bodies, std::vector<BodyID> *loose, Vec3 half, Vec3 at)
{
	BoxShapeSettings shape(half);
	shape.SetEmbedded();
	shape.SetDensity(DENSITY);
	EMotionType kind = loose ? EMotionType::Dynamic : EMotionType::Static;
	ObjectLayer layer = loose ? Layers::LOOSE : Layers::FIXED;
	BodyCreationSettings body(shape.Create().Get(), at, Quat::sIdentity(), kind, layer);
	body.mFriction = FRICTION;
	body.mRestitution = 0.0f;
	body.mLinearDamping = 0.0f;
	body.mAngularDamping = 0.0f;
	body.mAllowSleeping = false;
	BodyID id = bodies.CreateAndAddBody(body, loose ? EActivation::Activate : EActivation::DontActivate);
	if (loose) loose->push_back(id);
}

int main(int count, char **words)
{
	if (count != 6) {
		std::fprintf(stderr, "usage: jolt-rival SCENE WARM STEPS RUNS PARTS\n");
		return 2;
	}
	std::ifstream scene(words[1]);
	std::vector<Vec3> boxes;
	for (float x, y, z; scene >> x >> y >> z;) boxes.push_back(Vec3(x, y, z));
	if (boxes.empty()) {
		std::fprintf(stderr, "no boxes in %s\n", words[1]);
		return 1;
	}
	int warm = std::atoi(words[2]), steps = std::atoi(words[3]), runs = std::atoi(words[4]);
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
		add(bodies, nullptr, Vec3(50.0f, 1.0f, 50.0f), Vec3(0.0f, -1.0f, 0.0f));
		for (Vec3 at : boxes) add(bodies, &loose, Vec3::sReplicate(0.5f), at);
		world.OptimizeBroadPhase();

		EPhysicsUpdateError failed = EPhysicsUpdateError::None;
		for (int i = 0; i < warm; i++) failed |= world.Update(STEP, parts, &memory, &jobs);
		auto start = std::chrono::steady_clock::now();
		for (int i = 0; i < steps; i++) failed |= world.Update(STEP, parts, &memory, &jobs);
		std::chrono::duration<double, std::milli> took = std::chrono::steady_clock::now() - start;
		if (failed != EPhysicsUpdateError::None) {
			std::fprintf(stderr, "Jolt ran out of room for contacts\n");
			return 1;
		}
		best = std::min(best, took.count() / steps);
		for (size_t i = 0; i < boxes.size(); i++) {
			Vec3 to = Vec3(bodies.GetCenterOfMassPosition(loose[i]));
			sank = std::max(sank, boxes[i].GetY() - to.GetY());
			strayed = std::max(strayed, std::hypot(to.GetX() - boxes[i].GetX(), to.GetZ() - boxes[i].GetZ()));
		}
	}
	std::printf("%.9g %.9g %.9g\n", best, sank, strayed);
	return 0;
}
