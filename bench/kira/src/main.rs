//! The work of `bench/sounds.blood`, with Kira: 64 sounds that loop, mixed without a speaker. Prints the nanoseconds
//! for each sample of each sound, and how loud all of them are together, as the root of the mean square.
use kira::backend::{Backend, Renderer};
use kira::sound::static_sound::{StaticSoundData, StaticSoundSettings};
use kira::track::{MainTrackBuilder, SpatialTrackBuilder};
use kira::{AudioManager, AudioManagerSettings, Capacities, Frame, PlaybackRate};
use std::sync::Arc;
use std::time::Instant;

const RATE: u32 = 48_000;
const VOICES: usize = 64;
const BLOCK: usize = 512;
const BLOCKS: usize = 1000;
const REPEATS: usize = 5;

/// Mixes when it is told to, like the one that Kira has for this, but its samples can be looked at.
struct Quiet {
    renderer: Option<Renderer>,
    frames: Vec<f32>,
}

impl Backend for Quiet {
    type Settings = ();
    type Error = ();

    fn setup(_: (), block: usize) -> Result<(Self, u32), ()> {
        let frames = vec![0.0; block * 2];
        Ok((
            Self {
                renderer: None,
                frames,
            },
            RATE,
        ))
    }

    fn start(&mut self, renderer: Renderer) -> Result<(), ()> {
        self.renderer = Some(renderer);
        Ok(())
    }
}

impl Quiet {
    fn process(&mut self) {
        let renderer = self.renderer.as_mut().expect("a renderer");
        renderer.process(&mut self.frames, 2);
    }
}

fn clip(voice: usize) -> StaticSoundData {
    let long = RATE as usize / 2 + voice * 37;
    let frames: Arc<[Frame]> = (0..long)
        .map(|i| Frame::from_mono(((i * 7919 + voice) % 2001) as f32 / 100_000.0 - 0.01))
        .collect();
    StaticSoundData {
        sample_rate: RATE,
        frames,
        settings: StaticSoundSettings::new().loop_region(..),
        slice: None,
    }
}

fn main() {
    for name in ["plain", "pitched", "placed"] {
        let mut manager = AudioManager::<Quiet>::new(AudioManagerSettings {
            capacities: Capacities::default(),
            main_track_builder: MainTrackBuilder::new().sound_capacity(VOICES),
            internal_buffer_size: BLOCK,
            backend_settings: (),
        })
        .expect("manager");
        let ears = manager
            .add_listener(glam::Vec3::ZERO, glam::Quat::IDENTITY)
            .expect("listener");
        let mut tracks = Vec::new();
        for voice in 0..VOICES {
            let mut sound = clip(voice);
            if name != "plain" {
                sound = sound.playback_rate(PlaybackRate(0.8 + voice as f64 * 0.01));
            }
            if name == "placed" {
                let place = glam::Vec3::new(voice as f32 * 0.1 - 3.0, 0.0, 2.0);
                let mut track = manager
                    .add_spatial_sub_track(&ears, place, SpatialTrackBuilder::new())
                    .expect("track");
                track.play(sound).expect("sound");
                tracks.push(track);
            } else {
                manager.play(sound).expect("sound");
            }
        }
        let quiet = manager.backend_mut();
        quiet
            .renderer
            .as_mut()
            .expect("a renderer")
            .on_start_processing();
        let best = (0..REPEATS)
            .map(|_| {
                let from = Instant::now();
                (0..BLOCKS).for_each(|_| quiet.process());
                from.elapsed().as_nanos()
            })
            .min()
            .expect("some repeats");
        println!("{name} {}", best as f64 / (VOICES * BLOCK * BLOCKS) as f64);
        let mut sum = 0.0f64;
        for _ in 0..BLOCKS {
            quiet.process();
            sum += quiet
                .frames
                .iter()
                .map(|x| (*x as f64).powi(2))
                .sum::<f64>();
        }
        let loud = (sum / (BLOCKS * BLOCK * 2) as f64).sqrt();
        println!("{name}-loud {loud}");
    }
}
