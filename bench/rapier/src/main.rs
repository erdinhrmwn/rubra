//! Steps a scene in Rapier: `rapier-rival SCENE WARM STEPS RUNS`.
//!
//! The scene is what `bench/scenes.blood` writes, a line `KIND X Y Z A B C` for each thing: its kind, its middle
//! and its size. Prints the milliseconds of a step, the best of all runs, then how far anything sank and how far
//! anything strayed. Below that is where each thing ended up, but for the walls.
//!
//! `rapier-rival rays SCENE RAYS RUNS` steps the scene once and follows rays, a line for each with where it
//! begins and its direction. Prints the nanoseconds of a ray, how many hit, and how long all of those are.
use rapier3d::prelude::*;
use std::time::Instant;

const DENSITY: f32 = 500.0;

/// Its kind, its middle and its size, as `bench/scenes.blood` says.
type Thing = [f32; 7];

/// The corners of every stone, and the boxes of every hammer.
struct Forms {
    corners: Vec<Vector>,
    boxes: Vec<(Pose, SharedShape)>,
}

/// Takes the lines that say what stones and hammers look like out of a scene.
fn split_scene(lines: Vec<Thing>) -> (Forms, Vec<Thing>) {
    let place = |t: &Thing| Vector::new(t[1], t[2], t[3]);
    let corners = lines.iter().filter(|t| t[0] == 10.0).map(place).collect();
    let boxes = lines
        .iter()
        .filter(|t| t[0] == 11.0)
        .map(|t| (Pose::from_translation(place(t)), SharedShape::cuboid(t[4], t[5], t[6])))
        .collect();
    let things = lines.into_iter().filter(|t| t[0] < 10.0).collect();
    (Forms { corners, boxes }, things)
}

fn is_wall(thing: &Thing) -> bool {
    thing[0] == 0.0
}

fn shape_of(thing: &Thing, forms: &Forms) -> ColliderBuilder {
    let [kind, _, _, _, a, b, c] = *thing;
    match kind as u32 {
        0 | 1 => ColliderBuilder::cuboid(a, b, c),
        2 => ColliderBuilder::ball(a),
        3 => ColliderBuilder::capsule_y(a, b),
        4 => ColliderBuilder::cylinder(a, b),
        5 => ColliderBuilder::convex_hull(&forms.corners).expect("a hull"),
        6 => ColliderBuilder::compound(forms.boxes.clone()),
        _ => panic!("a kind that is not known"),
    }
}

fn build(things: &[Thing], forms: &Forms) -> (PhysicsWorld, Vec<RigidBodyHandle>) {
    let mut world = PhysicsWorld::new();
    world.gravity = Vector::new(0.0, -9.81, 0.0);
    world.integration_parameters.dt = 1.0 / 60.0;
    let ground = world
        .bodies
        .insert(RigidBodyBuilder::fixed().translation(Vector::new(0.0, -1.0, 0.0)));
    world.colliders.insert_with_parent(
        ColliderBuilder::cuboid(50.0, 1.0, 50.0)
            .friction(0.5)
            .restitution(0.0),
        ground,
        &mut world.bodies,
    );
    for wall in things.iter().filter(|t| is_wall(t)) {
        let body = world
            .bodies
            .insert(RigidBodyBuilder::fixed().translation(Vector::new(wall[1], wall[2], wall[3])));
        let shape = shape_of(wall, forms).friction(0.5).restitution(0.0);
        world
            .colliders
            .insert_with_parent(shape, body, &mut world.bodies);
    }
    let loose = things
        .iter()
        .filter(|t| !is_wall(t))
        .map(|p| {
            let body = world.bodies.insert(
                RigidBodyBuilder::dynamic()
                    .translation(Vector::new(p[1], p[2], p[3]))
                    .can_sleep(false),
            );
            let shape = shape_of(p, forms).density(DENSITY).friction(0.5).restitution(0.0);
            world
                .colliders
                .insert_with_parent(shape, body, &mut world.bodies);
            body
        })
        .collect();
    (world, loose)
}

fn read<const N: usize>(path: &str) -> Vec<[f32; N]> {
    std::fs::read_to_string(path)
        .expect("a file")
        .lines()
        .map(|line| {
            let mut words = line.split(' ').map(|word| word.parse().expect("a number"));
            std::array::from_fn(|_| words.next().expect("enough numbers"))
        })
        .collect()
}

fn follow_rays(scene: &str, rays: &str, runs: usize) {
    let (forms, things) = split_scene(read(scene));
    let (mut world, _) = build(&things, &forms);
    world.step();
    let rays: Vec<Ray> = read::<6>(rays)
        .iter()
        .map(|r| Ray::new(Vector::new(r[0], r[1], r[2]), Vector::new(r[3], r[4], r[5])))
        .collect();
    let (mut best, mut hits, mut sum) = (f64::MAX, 0u64, 0.0f64);
    let seen = world.query_pipeline_with_filter(QueryFilter::default());
    for _ in 0..runs {
        (hits, sum) = (0, 0.0);
        let start = Instant::now();
        for ray in &rays {
            if let Some((_, hit)) = seen.cast_ray_and_get_normal(ray, f32::MAX, true) {
                hits += 1;
                sum += hit.time_of_impact as f64;
            }
        }
        best = best.min(start.elapsed().as_secs_f64() * 1e9 / rays.len() as f64);
    }
    println!("{best} {hits} {sum}");
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let count = |i: usize| -> usize { args[i].parse().expect("a number") };
    if args[1] == "rays" {
        return follow_rays(&args[2], &args[3], count(4));
    }
    let (forms, things) = split_scene(read(&args[1]));

    let (mut best, mut sank, mut strayed) = (f64::MAX, 0.0f32, 0.0f32);
    let mut ends = Vec::new();
    for _ in 0..count(4) {
        let (mut world, loose) = build(&things, &forms);
        for _ in 0..count(2) {
            world.step();
        }
        let start = Instant::now();
        for _ in 0..count(3) {
            world.step();
        }
        best = best.min(start.elapsed().as_secs_f64() * 1000.0 / count(3) as f64);
        ends.clear();
        for (from, body) in things.iter().filter(|t| !is_wall(t)).zip(&loose) {
            let to = world.bodies[*body].translation();
            sank = sank.max(from[2] - to.y);
            strayed = strayed.max((to.x - from[1]).hypot(to.z - from[3]));
            ends.push(format!("{} {} {}", to.x, to.y, to.z));
        }
    }
    println!("{best} {sank} {strayed}\n{}", ends.join("\n"));
}
