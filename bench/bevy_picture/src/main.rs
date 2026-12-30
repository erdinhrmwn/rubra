//! Draws the hall of `bench/hall.blood` in Bevy, without a window:
//! `bevy_picture-rival HALL WARM FRAMES PICTURE THREADS WAIT SPARKS ORDERS FIGURES`.
//!
//! HALL is what `text_of_hall` writes. THREADS is `one` or `all`. WAIT is `wait` when the card is waited for in each
//! frame, and `on` when frames follow each other as fast as they can. SPARKS is `mesh` to rebuild one mesh of all
//! sparks in each frame, or `things` for an entity each. ORDERS is `usual` when the card finds out what is seen, as
//! Bevy comes, and `direct` when the processor does, which is faster here. A pass for depths first, and leaving out what
//! is hidden behind something, were tried as well and took longer. FIGURES is `parts` for twelve stiff parts each, and
//! `skins` for one mesh each that its bones bend on the card. `stiff-skins` is the same mesh with only one bone for each
//! corner, which has to look like `parts` and shows that the skins are right. Prints the milliseconds of a frame, and
//! writes how the last one looks to PICTURE.
//!
//! Light is set so that Bevy's units mean the same as those of the hall: a white wall that faces the sun is as bright
//! as its strength says, and a lamp of strength 1 lights one that is a metre away with 1.
use bevy::app::{TaskPoolOptions, TaskPoolPlugin};
#[cfg(not(target_arch = "wasm32"))]
use bevy::app::{AppExit, ScheduleRunnerPlugin};
use bevy::asset::RenderAssetUsages;
use bevy::camera::{Exposure, RenderTarget};
use bevy::core_pipeline::tonemapping::Tonemapping;
use bevy::light::{
    CascadeShadowConfigBuilder, DirectionalLightShadowMap, GlobalAmbientLight, NotShadowCaster,
    NotShadowReceiver,
};
use bevy::mesh::skinning::SkinnedMeshInverseBindposes;
use bevy::mesh::{Indices, PrimitiveTopology};
use bevy::prelude::*;
#[cfg(not(target_arch = "wasm32"))]
use bevy::render::render_resource::PollType;
use bevy::render::render_resource::{TextureFormat, TextureUsages};
#[cfg(not(target_arch = "wasm32"))]
use bevy::render::renderer::RenderDevice;
use bevy::render::view::screenshot::{Screenshot, save_to_disk};
#[cfg(not(target_arch = "wasm32"))]
use bevy::render::{Render, RenderApp, RenderSystems};
use bevy::window::ExitCondition;
use std::f32::consts::PI;
#[cfg(not(target_arch = "wasm32"))]
use std::time::{Duration, Instant};

mod skins;

/// Metres that the shadows of the sun reach, and how many of those the finer layer has.
const SHADOWS_REACH: f32 = 60.0;
const FINE_SHADOWS_REACH: f32 = 20.0;
const DOTS_OF_SHADOWS: usize = 2048;
/// Frames in which the last picture is written.
const FRAMES_FOR_PICTURE: usize = 20;

#[derive(Resource, Clone, Default)]
struct Hall {
    size: Vec<f32>,
    eye: Vec<f32>,
    sun: Vec<f32>,
    around: Vec<f32>,
    figure: Vec<f32>,
    sparks_look: Vec<f32>,
    paints: Vec<Vec<f32>>,
    crates: Vec<Vec<f32>>,
    limbs: Vec<Vec<f32>>,
    lamps: Vec<Vec<f32>>,
    sparks: Vec<Vec<f32>>,
    corners: Vec<Vec<f32>>,
    triangles: Vec<Vec<f32>>,
}

/// How figures are drawn.
#[derive(Clone, Copy, PartialEq)]
enum Figures {
    Parts,
    Skins,
    StiffSkins,
}

#[derive(Resource)]
struct Run {
    warm: usize,
    frames: usize,
    picture: String,
    sparks_are_mesh: bool,
    is_direct: bool,
    figures: Figures,
    frame: usize,
    #[cfg(not(target_arch = "wasm32"))]
    begun: Option<Instant>,
    target: Handle<Image>,
}

/// A part of a figure, or the bone that moves as that part does.
#[derive(Component)]
struct Limb(usize);
#[derive(Component)]
struct Lamp(usize);
#[derive(Component)]
struct Spark(usize);
#[derive(Component)]
struct AllSparks(Handle<Mesh>);

fn at(v: &[f32], i: usize) -> Vec3 {
    Vec3::new(v[i], v[i + 1], v[i + 2])
}

fn read_hall(text: &str) -> Hall {
    let mut hall = Hall::default();
    for line in text.lines() {
        let (word, rest) = line.split_once(' ').expect("a word and numbers");
        let numbers: Vec<f32> = rest
            .split(' ')
            .map(|n| n.parse().expect("a number"))
            .collect();
        match word {
            "size" => hall.size = numbers,
            "eye" => hall.eye = numbers,
            "sun" => hall.sun = numbers,
            "around" => hall.around = numbers,
            "figure" => hall.figure = numbers,
            "sparks" => hall.sparks_look = numbers,
            "paint" => hall.paints.push(numbers),
            "crate" => hall.crates.push(numbers),
            "limb" => hall.limbs.push(numbers),
            "lamp" => hall.lamps.push(numbers),
            "spark" => hall.sparks.push(numbers),
            "corner" => hall.corners.push(numbers),
            "triangle" => hall.triangles.push(numbers),
            _ => panic!("{word} is not known"),
        }
    }
    hall
}

/// Where a part of a figure is after so many seconds, as `limb_at` in `bench/hall.blood` says.
fn limb_at(hall: &Hall, limb: &[f32], seconds: f32) -> Transform {
    let (phase, joint, size) = (limb[3], at(limb, 4), at(limb, 7));
    let (swing, hang) = (limb[10], limb[11]);
    let (circle, pace, steps) = (hall.figure[0], hall.figure[1], hall.figure[2]);
    let (sine, cosine) = (phase + pace * seconds).sin_cos();
    let foot = at(limb, 0) + Vec3::new(cosine * circle, 0.0, sine * circle);
    let heading = (-sine).atan2(cosine);
    let swung = swing * (phase + steps * seconds).sin();
    Transform::from_translation(foot).with_rotation(Quat::from_rotation_y(heading))
        * Transform::from_translation(joint).with_rotation(Quat::from_rotation_x(swung))
        * Transform::from_xyz(0.0, -hang, 0.0).with_scale(size)
}

fn lamp_at(lamp: &[f32], seconds: f32) -> Vec3 {
    let (sine, cosine) = (lamp[5] + lamp[4] * seconds).sin_cos();
    at(lamp, 0) + Vec3::new(cosine * lamp[3], 0.0, sine * lamp[3])
}

fn spark_at(spark: &[f32], seconds: f32) -> (Vec3, f32) {
    let (phase, life, size) = (spark[6], spark[7], spark[8]);
    let part = (phase + seconds / life).fract();
    (
        at(spark, 0) + at(spark, 3) * (part * life),
        size * (1.0 - part),
    )
}

#[allow(clippy::too_many_arguments)]
fn set_up(
    mut commands: Commands,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
    mut images: ResMut<Assets<Image>>,
    mut rests: ResMut<Assets<SkinnedMeshInverseBindposes>>,
    mut run: ResMut<Run>,
    hall: Res<Hall>,
) {
    let (wide, high) = (hall.size[0] as u32, hall.size[1] as u32);
    let mut image = Image::new_target_texture(wide, high, TextureFormat::Rgba8UnormSrgb, None);
    image.texture_descriptor.usage |= TextureUsages::COPY_SRC;
    run.target = images.add(image);
    let mut camera = commands.spawn((
        Camera3d::default(),
        RenderTarget::Image(run.target.clone().into()),
        Tonemapping::None,
        Msaa::Sample4,
        // Exactly 1 for every light.
        Exposure {
            ev100: -(1.2f32.log2()),
        },
        Projection::Perspective(PerspectiveProjection {
            fov: hall.eye[6],
            ..default()
        }),
        Transform::from_translation(at(&hall.eye, 0)).looking_at(at(&hall.eye, 3), Vec3::Y),
    ));
    if run.is_direct {
        camera.insert(bevy::render::view::NoIndirectDrawing);
    }
    commands.spawn((
        DirectionalLight {
            illuminance: hall.sun[3] * PI,
            shadow_maps_enabled: true,
            ..default()
        },
        CascadeShadowConfigBuilder {
            num_cascades: 2,
            first_cascade_far_bound: FINE_SHADOWS_REACH,
            maximum_distance: SHADOWS_REACH,
            ..default()
        }
        .build(),
        Transform::default().looking_to(at(&hall.sun, 0), Vec3::Y),
    ));
    let paints: Vec<_> = hall
        .paints
        .iter()
        .map(|p| {
            materials.add(StandardMaterial {
                base_color: Color::srgb_u8(p[0] as u8, p[1] as u8, p[2] as u8),
                perceptual_roughness: p[3],
                metallic: p[4],
                ..default()
            })
        })
        .collect();
    let cube = meshes.add(Cuboid::new(1.0, 1.0, 1.0));
    for c in &hall.crates {
        commands.spawn((
            Mesh3d(cube.clone()),
            MeshMaterial3d(paints[c[7] as usize].clone()),
            Transform::from_translation(at(c, 0))
                .with_rotation(Quat::from_rotation_y(c[6]))
                .with_scale(at(c, 3)),
        ));
    }
    if run.figures == Figures::Parts {
        let ball = meshes.add(Sphere::new(0.5).mesh().uv(32, 16));
        for (i, l) in hall.limbs.iter().enumerate() {
            commands.spawn((
                Mesh3d(ball.clone()),
                MeshMaterial3d(paints[l[12] as usize].clone()),
                limb_at(&hall, l, 0.0),
                Limb(i),
            ));
        }
    } else {
        skins::add_figures(
            &mut commands,
            &mut meshes,
            &mut materials,
            &mut images,
            &mut rests,
            &hall,
            run.figures == Figures::StiffSkins,
        );
    }
    for (i, l) in hall.lamps.iter().enumerate() {
        commands.spawn((
            PointLight {
                color: Color::linear_rgb(l[6], l[7], l[8]),
                intensity: l[9] * 4.0 * PI * PI,
                range: l[10],
                ..default()
            },
            Transform::from_translation(lamp_at(l, 0.0)),
            Lamp(i),
        ));
    }
    let look = &hall.sparks_look;
    let glow = materials.add(StandardMaterial {
        base_color: Color::srgb_u8(look[0] as u8, look[1] as u8, look[2] as u8).with_alpha(look[3]),
        unlit: true,
        alpha_mode: AlphaMode::Blend,
        ..default()
    });
    if run.sparks_are_mesh {
        let count = hall.sparks.len() as u32;
        let corners = (0..count)
            .flat_map(|i| [0, 1, 2, 0, 2, 3].map(|k| i * 4 + k))
            .collect();
        let mut mesh = Mesh::new(
            PrimitiveTopology::TriangleList,
            RenderAssetUsages::default(),
        );
        mesh.insert_indices(Indices::U32(corners));
        mesh.insert_attribute(
            Mesh::ATTRIBUTE_NORMAL,
            vec![[0.0, 1.0, 0.0]; hall.sparks.len() * 4],
        );
        mesh.insert_attribute(
            Mesh::ATTRIBUTE_POSITION,
            vec![[0.0; 3]; hall.sparks.len() * 4],
        );
        let mesh = meshes.add(mesh);
        commands.spawn((
            Mesh3d(mesh.clone()),
            MeshMaterial3d(glow),
            // Its corners change in each frame, so nobody knows where it is seen.
            bevy::camera::visibility::NoFrustumCulling,
            NotShadowCaster,
            NotShadowReceiver,
            AllSparks(mesh),
        ));
        return;
    }
    let square = meshes.add(Rectangle::new(1.0, 1.0));
    for i in 0..hall.sparks.len() {
        commands.spawn((
            Mesh3d(square.clone()),
            MeshMaterial3d(glow.clone()),
            Transform::default(),
            NotShadowCaster,
            NotShadowReceiver,
            Spark(i),
        ));
    }
}

/// Moves everything on to the time of this frame. After the last one the picture stands still until it is written.
#[allow(clippy::type_complexity)]
fn move_on(
    hall: Res<Hall>,
    run: Res<Run>,
    eye: Single<&Transform, With<Camera3d>>,
    mut meshes: ResMut<Assets<Mesh>>,
    all_sparks: Query<&AllSparks>,
    mut limbs: Query<(&Limb, &mut Transform), (Without<Camera3d>, Without<Lamp>, Without<Spark>)>,
    mut lamps: Query<(&Lamp, &mut Transform), (Without<Camera3d>, Without<Spark>)>,
    mut sparks: Query<(&Spark, &mut Transform), Without<Camera3d>>,
) {
    let seconds = run.frame.min(run.warm + run.frames) as f32 / 60.0;
    limbs
        .iter_mut()
        .for_each(|(limb, mut place)| *place = limb_at(&hall, &hall.limbs[limb.0], seconds));
    lamps
        .iter_mut()
        .for_each(|(lamp, mut place)| place.translation = lamp_at(&hall.lamps[lamp.0], seconds));
    sparks.iter_mut().for_each(|(spark, mut place)| {
        let (middle, size) = spark_at(&hall.sparks[spark.0], seconds);
        *place = Transform::from_translation(middle)
            .with_rotation(eye.rotation)
            .with_scale(Vec3::splat(size));
    });
    for one in &all_sparks {
        let Some(mut mesh) = meshes.get_mut(&one.0) else {
            continue;
        };
        let (right, up) = (eye.rotation * Vec3::X * 0.5, eye.rotation * Vec3::Y * 0.5);
        let corners: Vec<[f32; 3]> = hall
            .sparks
            .iter()
            .flat_map(|spark| {
                let (middle, size) = spark_at(spark, seconds);
                [-right - up, right - up, right + up, up - right]
                    .map(|c| (middle + c * size).into())
            })
            .collect();
        mesh.insert_attribute(Mesh::ATTRIBUTE_POSITION, corners);
    }
}

#[cfg(not(target_arch = "wasm32"))]
fn wait_for_card(device: Res<RenderDevice>) {
    device
        .poll(PollType::wait_indefinitely())
        .expect("the card");
}

/// In a browser the page keeps the time, in the same way for every engine.
#[cfg(target_arch = "wasm32")]
fn keep_time(mut run: ResMut<Run>, mut commands: Commands) {
    run.frame += 1;
    if run.frame == run.warm + run.frames + FRAMES_FOR_PICTURE {
        commands
            .spawn(Screenshot::image(run.target.clone()))
            .observe(save_to_disk(run.picture.clone()));
    }
}

#[cfg(not(target_arch = "wasm32"))]
fn keep_time(
    mut run: ResMut<Run>,
    mut commands: Commands,
    device: Res<RenderDevice>,
    mut exit: MessageWriter<AppExit>,
) {
    run.frame += 1;
    let last = run.warm + run.frames;
    if run.frame == run.warm {
        device
            .poll(PollType::wait_indefinitely())
            .expect("the card");
        run.begun = Some(Instant::now());
    }
    if run.frame == last {
        device
            .poll(PollType::wait_indefinitely())
            .expect("the card");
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

/// What is drawn, and how: the words after HALL, as they stand above.
fn app_of(hall: Hall, words: &[String]) -> App {
    let count = |i: usize| -> usize { words[i].parse().expect("a number") };
    let around = hall.around[0];
    let run = Run {
        warm: count(0),
        frames: count(1),
        picture: words[2].clone(),
        sparks_are_mesh: words[5] == "mesh",
        is_direct: words[6] == "direct",
        figures: match words[7].as_str() {
            "parts" => Figures::Parts,
            "skins" => Figures::Skins,
            "stiff-skins" => Figures::StiffSkins,
            other => panic!("{other} is not a way to draw figures"),
        },
        frame: 0,
        #[cfg(not(target_arch = "wasm32"))]
        begun: None,
        target: default(),
    };
    let mut plugins = DefaultPlugins.set(WindowPlugin {
        primary_window: None,
        exit_condition: ExitCondition::DontExit,
        ..default()
    });
    if words[3] == "one" {
        plugins = plugins.set(TaskPoolPlugin {
            task_pool_options: TaskPoolOptions::with_num_threads(1),
        });
        #[cfg(not(target_arch = "wasm32"))]
        {
            plugins = plugins
                .disable::<bevy::render::pipelined_rendering::PipelinedRenderingPlugin>();
        }
    }
    let mut app = App::new();
    app.add_plugins(plugins)
        // The sky of the picture.
        .insert_resource(ClearColor(Color::srgb_u8(112, 192, 250)))
        .insert_resource(GlobalAmbientLight {
            color: Color::WHITE,
            brightness: around,
            ..default()
        })
        .insert_resource(DirectionalLightShadowMap {
            size: DOTS_OF_SHADOWS,
        })
        .insert_resource(hall)
        .insert_resource(run)
        .add_systems(Startup, set_up)
        .add_systems(Update, (move_on, keep_time).chain());
    app
}

#[cfg(not(target_arch = "wasm32"))]
fn main() {
    let words: Vec<String> = std::env::args().skip(1).collect();
    let hall = read_hall(&std::fs::read_to_string(&words[0]).expect("the hall"));
    let _ = std::fs::remove_file(&words[3]);
    let mut app = app_of(hall, &words[1..]);
    app.add_plugins(ScheduleRunnerPlugin::run_loop(Duration::ZERO));
    if words[5] == "wait" {
        app.sub_app_mut(RenderApp)
            .add_systems(Render, wait_for_card.after(RenderSystems::Render));
    }
    app.run();
}

/// The page gives the text of the hall in `hall` and the words after it in `words`. Each frame is asked for with
/// `requestAnimationFrame`, by which the page keeps the time.
#[cfg(target_arch = "wasm32")]
fn main() {
    use bevy::app::PluginsState;
    use std::{cell::RefCell, rc::Rc};
    use wasm_bindgen::{JsCast, JsValue, prelude::Closure};

    std::panic::set_hook(Box::new(|why| {
        web_sys::console::error_1(&why.to_string().into());
    }));
    let given = |name: &str| -> String {
        js_sys::Reflect::get(&js_sys::global(), &JsValue::from_str(name))
            .ok()
            .and_then(|value| value.as_string())
            .expect("a text from the page")
    };
    let words: Vec<String> = given("words").split(' ').map(String::from).collect();
    let mut app = app_of(read_hall(&given("hall")), &words);
    let mut is_ready = false;
    let next: Rc<RefCell<Option<Closure<dyn FnMut()>>>> = Rc::default();
    let first = next.clone();
    let ask = |frame: &Closure<dyn FnMut()>| {
        web_sys::window()
            .expect("a page")
            .request_animation_frame(frame.as_ref().unchecked_ref())
            .expect("a frame");
    };
    *first.borrow_mut() = Some(Closure::new(move || {
        if is_ready {
            app.update();
        } else if app.plugins_state() == PluginsState::Ready {
            // The card is asked for in the background, and there is no frame before it is there.
            app.finish();
            app.cleanup();
            is_ready = true;
        }
        ask(next.borrow().as_ref().expect("the next frame"));
    }));
    ask(first.borrow().as_ref().expect("the first frame"));
}
