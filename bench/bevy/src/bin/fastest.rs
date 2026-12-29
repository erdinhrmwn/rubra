//! The work of `bench/entities.blood` in the fastest ways that Bevy offers. Each gives something up: a loop is no system
//! and notes no changes, entities are made all alike at once, and what is quick to change is slow to go through.
use bevy_ecs::prelude::*;
use std::hint::black_box;
use work::{Place, STEP, Speed, count_told, show};

#[path = "../work.rs"]
mod work;

/// The same as `Speed`, kept so that it is quick to take away and give back.
#[derive(Component)]
#[component(storage = "SparseSet")]
struct LooseSpeed([f32; 3]);

/// Without a schedule around the loop, and without noting what was changed.
fn move_fastest(count: usize, rounds: usize) {
    let half = count / 2;
    let mut world = World::new();
    for i in 0..count {
        let place = Place([i as f32, 0.0, 0.0]);
        if i % 2 == 0 {
            world.spawn((place, Speed([0.5, 1.0, -0.5])));
        } else {
            world.spawn(place);
        }
    }
    let mut crowd = world.query::<(&mut Place, &Speed)>();
    show("loop", rounds * half, || {
        for _ in 0..rounds {
            crowd.iter_mut(&mut world).for_each(|(mut place, speed)| {
                let place = place.bypass_change_detection();
                for k in 0..3 {
                    place.0[k] += speed.0[k] * STEP;
                }
            });
        }
    });
    show("bulk", rounds * half, || {
        for _ in 0..rounds {
            for (mut places, speeds) in crowd
                .contiguous_iter_mut(&mut world)
                .expect("dense components")
            {
                for (place, speed) in places.bypass_change_detection().iter_mut().zip(speeds) {
                    for k in 0..3 {
                        place.0[k] += speed.0[k] * STEP;
                    }
                }
            }
        }
    });
}

/// All that are alike at once.
fn spawn_fastest(count: usize) {
    let half = count / 2;
    show("spawn", count, || {
        let mut world = World::new();
        let mut all: Vec<Entity> = Vec::with_capacity(count);
        let speed = [0.5, 1.0, -0.5];
        all.extend(
            world.spawn_batch((0..half).map(|i| (Place([(i * 2) as f32, 0.0, 0.0]), Speed(speed)))),
        );
        all.extend(world.spawn_batch((0..half).map(|i| Place([(i * 2 + 1) as f32, 0.0, 0.0]))));
        drop(black_box((world, all)));
    });
}

/// With a component that is kept for this, and what a loop over it costs.
fn change_fastest(count: usize, rounds: usize) {
    let half = count / 2;
    let speed = [0.5, 1.0, -0.5];
    let mut world = World::new();
    let all: Vec<Entity> = (0..count)
        .map(|i| {
            let place = Place([i as f32, 0.0, 0.0]);
            if i % 2 == 0 {
                world.spawn((place, LooseSpeed(speed))).id()
            } else {
                world.spawn(place).id()
            }
        })
        .collect();
    show("change", half, || {
        for i in 0..half {
            world.entity_mut(all[i * 2]).remove::<LooseSpeed>();
        }
        for i in 0..half {
            world.entity_mut(all[i * 2]).insert(LooseSpeed(speed));
        }
    });
    let mut crowd = world.query::<(&mut Place, &LooseSpeed)>();
    show("loop-after-change", rounds * half, || {
        for _ in 0..rounds {
            crowd.iter_mut(&mut world).for_each(|(mut place, speed)| {
                let place = place.bypass_change_detection();
                for k in 0..3 {
                    place.0[k] += speed.0[k] * STEP;
                }
            });
        }
    });
}

fn main() {
    let count = count_told();
    let rounds = 100_000_000 / count;
    move_fastest(count, rounds);
    spawn_fastest(count);
    change_fastest(count, rounds);
}
