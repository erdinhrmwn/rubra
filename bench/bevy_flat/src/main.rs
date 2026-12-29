//! Draws the scene of `bench/flat.blood` in Bevy, without a window:
//! `bevy_flat-rival SCENE SPRITES WARM FRAMES PICTURE THREADS SAMPLES`.
//!
//! SCENE is what `text_of_flat` writes, and SPRITES the picture with all frames of them. THREADS is `one` or `all`.
//! SAMPLES is 4 for smooth edges as in Rubra, and 1 without. Every sprite and every label is an entity, as Bevy's own
//! tests of many sprites and many texts have them. Prints the milliseconds of a frame, and writes how the last one
//! looks to PICTURE.
use bevy::app::ScheduleRunnerPlugin;
use bevy::camera::RenderTarget;
use bevy::prelude::*;
use bevy::render::render_resource::{PollType, TextureFormat, TextureUsages};
use bevy::render::renderer::RenderDevice;
use bevy::render::view::screenshot::{Screenshot, save_to_disk};
use bevy::sprite::{Anchor, Text2d};
use bevy::text::FontSize;
use bevy::window::ExitCondition;
use std::time::{Duration, Instant};

/// Frames before the picture is taken, so that nothing is under way any more.
const FRAMES_FOR_PICTURE: usize = 3;
/// Where Bevy's own font is written, so that Rubra writes with the same one.
const FONT_FILE: &str = "dist/flat-font.ttf";

#[derive(Resource, Default)]
struct Scene {
    size: Vec<f32>,
    sheet: Vec<f32>,
    sprites: Vec<Vec<f32>>,
    labels: Vec<Vec<f32>>,
}

#[derive(Resource)]
struct Run {
    sprites: String,
    picture: String,
    warm: usize,
    frames: usize,
    samples: u32,
    frame: usize,
    begun: Option<Instant>,
    target: Handle<Image>,
}

#[derive(Component)]
struct Goes(usize);
#[derive(Component)]
struct Counts(usize);

fn read_scene(path: &str) -> Scene {
    let mut scene = Scene::default();
    for line in std::fs::read_to_string(path).expect("the scene").lines() {
        let mut words = line.split(' ');
        let word = words.next().expect("a word");
        let numbers = words.map(|w| w.parse().expect("a number")).collect();
        match word {
            "size" => scene.size = numbers,
            "sheet" => scene.sheet = numbers,
            "sprite" => scene.sprites.push(numbers),
            "label" => scene.labels.push(numbers),
            _ => panic!("{word} is not known"),
        }
    }
    scene
}

/// From places with y down and the beginning in the upper left corner to those of Bevy.
fn place(scene: &Scene, x: f32, y: f32, z: f32) -> Vec3 {
    Vec3::new(x - scene.size[0] / 2.0, scene.size[1] / 2.0 - y, z)
}

fn sprite_at(scene: &Scene, i: usize, seconds: f32) -> Transform {
    let s = &scene.sprites[i];
    let (sine, cosine) = (s[3] + s[4] * seconds).sin_cos();
    let at = place(
        scene,
        s[0] + cosine * s[2],
        s[1] + sine * s[2],
        i as f32 * 0.001,
    );
    Transform::from_translation(at).with_rotation(Quat::from_rotation_z(-s[5] * seconds))
}

fn text_at(scene: &Scene, i: usize, frame: usize) -> String {
    format!("Score {}", scene.labels[i][3] as usize + frame)
}

fn set_up(
    mut commands: Commands,
    mut images: ResMut<Assets<Image>>,
    mut layouts: ResMut<Assets<TextureAtlasLayout>>,
    mut run: ResMut<Run>,
    scene: Res<Scene>,
    fonts: Res<Assets<Font>>,
) {
    let font = fonts.get(&Handle::<Font>::default()).expect("the font");
    std::fs::write(FONT_FILE, font.data.as_ref()).expect("room for the font");
    let (wide, high) = (scene.size[0] as u32, scene.size[1] as u32);
    let mut image = Image::new_target_texture(wide, high, TextureFormat::Rgba8UnormSrgb, None);
    image.texture_descriptor.usage |= TextureUsages::COPY_SRC;
    run.target = images.add(image);
    commands.spawn((
        Camera2d,
        RenderTarget::Image(run.target.clone().into()),
        if run.samples == 4 {
            Msaa::Sample4
        } else {
            Msaa::Off
        },
    ));
    let bytes = std::fs::read(&run.sprites).expect("the sprites");
    let sheet = Image::from_buffer(
        &bytes,
        bevy::image::ImageType::Extension("png"),
        default(),
        true,
        default(),
        default(),
    )
    .expect("a picture");
    let sheet = images.add(sheet);
    let (count, dots) = (scene.sheet[0] as u32, scene.sheet[1] as u32);
    let layout = layouts.add(TextureAtlasLayout::from_grid(
        UVec2::splat(dots),
        count,
        count,
        None,
        None,
    ));
    for (i, s) in scene.sprites.iter().enumerate() {
        commands.spawn((
            Sprite {
                image: sheet.clone(),
                texture_atlas: Some(TextureAtlas {
                    layout: layout.clone(),
                    index: s[7] as usize,
                }),
                color: Color::srgba_u8(s[8] as u8, s[9] as u8, s[10] as u8, s[11] as u8),
                custom_size: Some(Vec2::splat(s[6])),
                ..default()
            },
            sprite_at(&scene, i, 0.0),
            Goes(i),
        ));
    }
    for (i, l) in scene.labels.iter().enumerate() {
        commands.spawn((
            Text2d::new(text_at(&scene, i, 0)),
            TextFont {
                font_size: FontSize::Px(l[2]),
                ..default()
            },
            TextColor(Color::WHITE),
            Anchor::TOP_LEFT,
            Transform::from_translation(place(&scene, l[0], l[1], 100.0)),
            Counts(i),
        ));
    }
}

fn move_on(
    scene: Res<Scene>,
    run: Res<Run>,
    mut sprites: Query<(&Goes, &mut Transform)>,
    mut labels: Query<(&Counts, &mut Text2d)>,
) {
    let frame = run.frame.min(run.warm + run.frames);
    let seconds = frame as f32 / 60.0;
    sprites
        .iter_mut()
        .for_each(|(one, mut to)| *to = sprite_at(&scene, one.0, seconds));
    if frame <= run.warm + run.frames {
        labels
            .iter_mut()
            .for_each(|(one, mut text)| text.0 = text_at(&scene, one.0, frame));
    }
}

fn wait(device: &RenderDevice) {
    device
        .poll(PollType::wait_indefinitely())
        .expect("the card");
}

fn keep_time(
    mut run: ResMut<Run>,
    mut commands: Commands,
    device: Res<RenderDevice>,
    mut exit: MessageWriter<AppExit>,
) {
    run.frame += 1;
    let last = run.warm + run.frames;
    if run.frame == run.warm {
        wait(&device);
        run.begun = Some(Instant::now());
    }
    if run.frame == last {
        wait(&device);
        let took = run.begun.expect("a beginning").elapsed().as_secs_f64() * 1000.0;
        println!("{}", took / run.frames as f64);
    }
    if run.frame == last + FRAMES_FOR_PICTURE {
        commands
            .spawn(Screenshot::image(run.target.clone()))
            .observe(save_to_disk(run.picture.clone()));
    }
    if run.frame > last + FRAMES_FOR_PICTURE && std::path::Path::new(&run.picture).exists() {
        exit.write(AppExit::Success);
    }
}

fn main() {
    let words: Vec<String> = std::env::args().collect();
    let scene = read_scene(&words[1]);
    let _ = std::fs::remove_file(&words[5]);
    let run = Run {
        sprites: words[2].clone(),
        warm: words[3].parse().expect("a number"),
        frames: words[4].parse().expect("a number"),
        picture: words[5].clone(),
        samples: words[7].parse().expect("a number"),
        frame: 0,
        begun: None,
        target: default(),
    };
    let mut plugins = DefaultPlugins.set(WindowPlugin {
        primary_window: None,
        exit_condition: ExitCondition::DontExit,
        ..default()
    });
    if words[6] == "one" {
        plugins = plugins
            .set(TaskPoolPlugin {
                task_pool_options: TaskPoolOptions::with_num_threads(1),
            })
            .disable::<bevy::render::pipelined_rendering::PipelinedRenderingPlugin>();
    }
    App::new()
        .add_plugins(plugins)
        .add_plugins(ScheduleRunnerPlugin::run_loop(Duration::ZERO))
        .insert_resource(ClearColor(Color::srgb_u8(28, 34, 46)))
        .insert_resource(scene)
        .insert_resource(run)
        .add_systems(Startup, set_up)
        .add_systems(Update, (move_on, keep_time).chain())
        .run();
}
