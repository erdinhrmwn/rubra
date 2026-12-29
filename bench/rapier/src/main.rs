//! Steps a scene of boxes in Rapier: `rapier-rival SCENE WARM STEPS RUNS`.
//!
//! The scene is what `bench/scenes.blood` writes, a line `x y z` for the middle of each box. Prints the
//! milliseconds of a step, the best of all runs, then how far any box sank and how far any strayed.
use rapier3d::prelude::*;
use std::time::Instant;

const DENSITY: f32 = 500.0;

fn build(boxes: &[[f32; 3]]) -> (PhysicsWorld, Vec<RigidBodyHandle>) {
    let mut world = PhysicsWorld::new();
    world.gravity = Vector::new(0.0, -9.81, 0.0);
    world.integration_parameters.dt = 1.0 / 60.0;
    let ground = world
        .bodies
        .insert(RigidBodyBuilder::fixed().translation(Vector::new(0.0, -1.0, 0.0)));
    world.colliders.insert_with_parent(
        ColliderBuilder::cuboid(50.0, 1.0, 50.0).friction(0.5).restitution(0.0),
        ground,
        &mut world.bodies,
    );
    let loose = boxes
        .iter()
        .map(|p| {
            let body = world.bodies.insert(
                RigidBodyBuilder::dynamic()
                    .translation(Vector::new(p[0], p[1], p[2]))
                    .can_sleep(false),
            );
            let shape = ColliderBuilder::cuboid(0.5, 0.5, 0.5)
                .density(DENSITY)
                .friction(0.5)
                .restitution(0.0);
            world.colliders.insert_with_parent(shape, body, &mut world.bodies);
            body
        })
        .collect();
    (world, loose)
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let count = |i: usize| -> usize { args[i].parse().expect("a number") };
    let boxes: Vec<[f32; 3]> = std::fs::read_to_string(&args[1])
        .expect("the scene")
        .lines()
        .map(|line| {
            let mut words = line.split(' ').map(|word| word.parse().expect("a number"));
            std::array::from_fn(|_| words.next().expect("three numbers"))
        })
        .collect();

    let (mut best, mut sank, mut strayed) = (f64::MAX, 0.0f32, 0.0f32);
    for _ in 0..count(4) {
        let (mut world, loose) = build(&boxes);
        for _ in 0..count(2) {
            world.step();
        }
        let start = Instant::now();
        for _ in 0..count(3) {
            world.step();
        }
        best = best.min(start.elapsed().as_secs_f64() * 1000.0 / count(3) as f64);
        for (from, body) in boxes.iter().zip(&loose) {
            let to = world.bodies[*body].translation();
            sank = sank.max(from[1] - to.y);
            strayed = strayed.max((to.x - from[0]).hypot(to.z - from[2]));
        }
    }
    println!("{best} {sank} {strayed}");
}
