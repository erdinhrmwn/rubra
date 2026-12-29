//! Steps a flat scene in Rapier: `rapier2d-rival SCENE WARM STEPS RUNS`.
//!
//! The scene is what `bench/flat_scenes.blood` writes: how many things there are, a line `KIND X Y A B` for each, and
//! a line `ONE OTHER X Y X Y` for each hinge. Down is where y grows. Prints the milliseconds of a step, the best of
//! all runs, then how far anything sank and how far anything strayed. Below that is where each thing ended up.
//!
//! `rapier2d-rival rays SCENE RAYS RUNS` steps the scene once and follows rays, a line for each with where it begins
//! and its direction. Prints the nanoseconds of a ray, how many hit, and how long all of those are.
use rapier2d::prelude::*;
use std::time::Instant;

const DENSITY: f32 = 500.0;

struct Scene {
    /// Kind, middle and size.
    things: Vec<Vec<f32>>,
    hinges: Vec<Vec<f32>>,
}

fn read_scene(path: &str) -> Scene {
    let mut things = read(path);
    let count = things.remove(0)[0] as usize;
    let hinges = things.split_off(count);
    Scene { things, hinges }
}

fn read(path: &str) -> Vec<Vec<f32>> {
    std::fs::read_to_string(path)
        .expect("a file")
        .lines()
        .map(|line| {
            line.split(' ')
                .map(|word| word.parse().expect("a number"))
                .collect()
        })
        .collect()
}

fn shape_of(thing: &[f32]) -> ColliderBuilder {
    let (a, b) = (thing[3], thing[4]);
    match thing[0] as u32 {
        0 | 1 => ColliderBuilder::cuboid(a, b),
        2 => ColliderBuilder::ball(a),
        3 => ColliderBuilder::capsule_y(a, b),
        4 => {
            let corners: Vec<Vector> = (0..6)
                .map(|i| {
                    let (sine, cosine) = (i as f32 * std::f32::consts::FRAC_PI_3).sin_cos();
                    Vector::new(cosine * a, sine * a)
                })
                .collect();
            ColliderBuilder::convex_hull(&corners).expect("a hexagon")
        }
        _ => panic!("a kind that is not known"),
    }
}

fn build(scene: &Scene) -> (PhysicsWorld, Vec<RigidBodyHandle>) {
    let mut world = PhysicsWorld::new();
    world.gravity = Vector::new(0.0, 9.81);
    world.integration_parameters.dt = 1.0 / 60.0;
    let ground = world
        .bodies
        .insert(RigidBodyBuilder::fixed().translation(Vector::new(0.0, 1.0)));
    world.colliders.insert_with_parent(
        ColliderBuilder::cuboid(200.0, 1.0)
            .friction(0.5)
            .restitution(0.0),
        ground,
        &mut world.bodies,
    );
    let all: Vec<RigidBodyHandle> = scene
        .things
        .iter()
        .map(|thing| {
            let place = Vector::new(thing[1], thing[2]);
            let builder = if thing[0] == 0.0 {
                RigidBodyBuilder::fixed()
            } else {
                RigidBodyBuilder::dynamic().can_sleep(false)
            };
            let body = world.bodies.insert(builder.translation(place));
            let shape = shape_of(thing)
                .density(DENSITY)
                .friction(0.5)
                .restitution(0.0);
            world
                .colliders
                .insert_with_parent(shape, body, &mut world.bodies);
            body
        })
        .collect();
    for hinge in &scene.hinges {
        let joint = RevoluteJointBuilder::new()
            .local_anchor1(Vector::new(hinge[2], hinge[3]))
            .local_anchor2(Vector::new(hinge[4], hinge[5]));
        world
            .impulse_joints
            .insert(all[hinge[0] as usize], all[hinge[1] as usize], joint, true);
    }
    (world, all)
}

fn follow_rays(scene: &str, rays: &str, runs: usize) {
    let (mut world, _) = build(&read_scene(scene));
    world.step();
    let rays: Vec<Ray> = read(rays)
        .iter()
        .map(|r| Ray::new(Vector::new(r[0], r[1]), Vector::new(r[2], r[3])))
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
    let scene = read_scene(&args[1]);
    let (mut best, mut sank, mut strayed) = (f64::MAX, 0.0f32, 0.0f32);
    let mut ends = Vec::new();
    for _ in 0..count(4) {
        let (mut world, all) = build(&scene);
        for _ in 0..count(2) {
            world.step();
        }
        let start = Instant::now();
        for _ in 0..count(3) {
            world.step();
        }
        best = best.min(start.elapsed().as_secs_f64() * 1000.0 / count(3) as f64);
        ends.clear();
        for (from, body) in scene.things.iter().zip(&all) {
            let to = world.bodies[*body].translation();
            sank = sank.max(to.y - from[2]);
            strayed = strayed.max((to.x - from[1]).abs());
            ends.push(format!("{} {}", to.x, to.y));
        }
    }
    println!("{best} {sank} {strayed}\n{}", ends.join("\n"));
}
