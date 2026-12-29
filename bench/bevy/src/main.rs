//! The work of `bench/entities.blood`, with Bevy's entities and systems, each in the fastest way it offers.
use bevy_ecs::prelude::*;
use std::hint::black_box;
use std::time::Instant;

#[derive(Component)]
struct Place([f32; 3]);
#[derive(Component)]
struct Speed([f32; 3]);

const STEP: f32 = 0.016;
const REPEATS: usize = 5;

fn move_by_loop(mut crowd: Query<(&mut Place, &Speed)>) {
    // Faster than a `for` loop, as Bevy's own documentation says.
    crowd.iter_mut().for_each(|(mut place, speed)| {
        for k in 0..3 {
            place.0[k] += speed.0[k] * STEP;
        }
    });
}

fn move_in_bulk(mut crowd: Query<(&mut Place, &Speed)>) {
    for (mut places, speeds) in crowd.contiguous_iter_mut().expect("dense components") {
        for (place, speed) in places.iter_mut().zip(speeds) {
            for k in 0..3 {
                place.0[k] += speed.0[k] * STEP;
            }
        }
    }
}

fn show(name: &str, count: usize, mut work: impl FnMut()) {
    let best = (0..REPEATS)
        .map(|_| {
            let from = Instant::now();
            work();
            from.elapsed().as_nanos()
        })
        .min()
        .expect("some repeats");
    println!("{name} {}", best as f64 / count as f64);
}

fn crowd_of(count: usize) -> (World, Vec<Entity>) {
    let mut world = World::new();
    let all = (0..count)
        .map(|i| {
            let place = Place([i as f32, 0.0, 0.0]);
            if i % 2 == 0 {
                world.spawn((place, Speed([0.5, 1.0, -0.5]))).id()
            } else {
                world.spawn(place).id()
            }
        })
        .collect();
    (world, all)
}

fn main() {
    let count: usize = std::env::args()
        .nth(1)
        .expect("count")
        .parse()
        .expect("count");
    let (mut world, all) = crowd_of(count);
    let rounds = 100_000_000 / count;
    let half = count / 2;
    let mut by_loop = Schedule::default();
    by_loop.add_systems(move_by_loop);
    let mut in_bulk = Schedule::default();
    in_bulk.add_systems(move_in_bulk);
    by_loop.run(&mut world);
    in_bulk.run(&mut world);
    show("loop", rounds * half, || {
        (0..rounds).for_each(|_| by_loop.run(&mut world))
    });
    show("bulk", rounds * half, || {
        (0..rounds).for_each(|_| in_bulk.run(&mut world))
    });
    show("spawn", count, || drop(black_box(crowd_of(count))));
    let mut places = world.query::<&Place>();
    show("find", count, || {
        let places = places.query(&world);
        let sum: f32 = (0..count)
            .filter_map(|i| places.get(all[i * 7919 % count]).ok())
            .map(|place| place.0[1])
            .sum();
        black_box(sum);
    });
    show("change", half, || {
        for i in 0..half {
            world.entity_mut(all[i * 2]).remove::<Speed>();
        }
        for i in 0..half {
            world.entity_mut(all[i * 2]).insert(Speed([0.5, 1.0, -0.5]));
        }
    });
}
