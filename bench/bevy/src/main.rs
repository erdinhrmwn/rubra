//! The work of `bench/entities.blood`, with Bevy's entities and systems, as its guides show them. The fastest ways that
//! it offers are in `bin/fastest.rs`, a program of its own, as more code in one changes how fast the other is.
use bevy_ecs::prelude::*;
use std::hint::black_box;
use work::{Place, STEP, Speed, count_told, show};

mod work;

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
    let count = count_told();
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
