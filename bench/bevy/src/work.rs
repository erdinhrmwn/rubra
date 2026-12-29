//! What both programs of this folder share.
use bevy_ecs::prelude::*;
use std::time::Instant;

#[derive(Component)]
pub struct Place(pub [f32; 3]);
#[derive(Component)]
pub struct Speed(pub [f32; 3]);

pub const STEP: f32 = 0.016;
const REPEATS: usize = 5;

pub fn show(name: &str, count: usize, mut work: impl FnMut()) {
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

/// The number of entities, which is the only word a program is given.
pub fn count_told() -> usize {
    std::env::args()
        .nth(1)
        .expect("count")
        .parse()
        .expect("count")
}
