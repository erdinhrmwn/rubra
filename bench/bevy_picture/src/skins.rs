//! Figures that are one mesh each, whose skin 12 bones bend on the card, with what Bevy comes with for that.
//!
//! The mesh holds all twelve parts and is drawn at once. Which paint a part has it finds in two small pictures with a
//! dot for each paint, one for the colour and one for how rough and how much metal it is. Three meshes for the three
//! colours would be three things to draw and three lists of the same bones, as Bevy sends the bones of each skinned
//! mesh by itself, and a colour in each corner would be 16 more bytes to read there. Corners are sent in the short
//! form that Bevy offers, with 32 bytes in place of 56.
use crate::{Hall, Limb, at, limb_at};
use bevy::asset::RenderAssetUsages;
use bevy::camera::visibility::DynamicSkinnedMeshBounds;
use bevy::image::ImageSampler;
use bevy::mesh::skinning::{SkinnedMesh, SkinnedMeshInverseBindposes};
use bevy::mesh::{Indices, MeshCompressionArgs, PrimitiveTopology, VertexAttributeValues};
use bevy::platform::collections::HashMap;
use bevy::prelude::*;
use bevy::render::render_resource::{Extent3d, TextureDimension, TextureFormat};

/// Parts of a figure, and so its bones.
const PARTS: usize = 12;

/// Adds all figures. Each bone is an entity that `move_on` moves just as it moves a stiff part, with the size of the
/// part as well, which the matrix of the bone at rest takes out again.
pub fn add_figures(
    commands: &mut Commands,
    meshes: &mut Assets<Mesh>,
    materials: &mut Assets<StandardMaterial>,
    images: &mut Assets<Image>,
    rests: &mut Assets<SkinnedMeshInverseBindposes>,
    hall: &Hall,
    is_stiff: bool,
) {
    let material = materials.add(material_of_all(images, hall));
    let from_rest: Vec<Mat4> = hall.limbs[..PARTS]
        .iter()
        .map(|part| at_rest(part).to_matrix().inverse())
        .collect();
    let from_rest = rests.add(from_rest);
    // One for each colour of the shirt.
    let mut made: HashMap<Vec<usize>, Handle<Mesh>> = HashMap::default();
    for (i, parts) in hall.limbs.chunks(PARTS).enumerate() {
        let joints = parts
            .iter()
            .enumerate()
            .map(|(k, part)| {
                commands
                    .spawn((limb_at(hall, part, 0.0), Limb(i * PARTS + k)))
                    .id()
            })
            .collect();
        let paints: Vec<usize> = parts.iter().map(|part| part[12] as usize).collect();
        let mesh = made
            .entry(paints)
            .or_insert_with_key(|paints| meshes.add(mesh_of_figure(hall, paints, is_stiff)));
        commands.spawn((
            Mesh3d(mesh.clone()),
            MeshMaterial3d(material.clone()),
            SkinnedMesh {
                inverse_bindposes: from_rest.clone(),
                joints,
            },
            // So that figures beside the picture are left out.
            DynamicSkinnedMeshBounds,
        ));
    }
}

/// A part where the mesh has it: hanging straight down from its joint.
fn at_rest(part: &[f32]) -> Transform {
    Transform::from_translation(at(part, 4) - Vec3::Y * part[11]).with_scale(at(part, 7))
}

/// With `is_stiff` only the bone of its own part, which comes first, holds a corner.
fn mesh_of_figure(hall: &Hall, paints: &[usize], is_stiff: bool) -> Mesh {
    let corners = &hall.corners;
    let bones: Vec<[u16; 4]> = corners
        .iter()
        .map(|c| [6, 7, 8, 9].map(|k| c[k] as u16))
        .collect();
    let weights: Vec<[f32; 4]> = corners
        .iter()
        .map(|c| match is_stiff {
            true => [1.0, 0.0, 0.0, 0.0],
            false => [c[10], c[11], c[12], c[13]],
        })
        .collect();
    let dots: Vec<[f32; 2]> = bones
        .iter()
        .map(|b| {
            let paint = paints[b[0] as usize] as f32;
            [(paint + 0.5) / hall.paints.len() as f32, 0.5]
        })
        .collect();
    let places: Vec<[f32; 3]> = corners.iter().map(|c| at(c, 0).into()).collect();
    let normals: Vec<[f32; 3]> = corners.iter().map(|c| at(c, 3).into()).collect();
    let triangles = hall.triangles.iter().flatten().map(|c| *c as u32).collect();
    Mesh::new(
        PrimitiveTopology::TriangleList,
        RenderAssetUsages::default(),
    )
    .with_inserted_indices(Indices::U32(triangles))
    .with_inserted_attribute(Mesh::ATTRIBUTE_POSITION, places)
    .with_inserted_attribute(Mesh::ATTRIBUTE_NORMAL, normals)
    .with_inserted_attribute(Mesh::ATTRIBUTE_UV_0, dots)
    .with_inserted_attribute(
        Mesh::ATTRIBUTE_JOINT_INDEX,
        VertexAttributeValues::Uint16x4(bones),
    )
    .with_inserted_attribute(Mesh::ATTRIBUTE_JOINT_WEIGHT, weights)
    .with_generated_skinned_mesh_bounds()
    .expect("a skin with bones")
    .compressed_mesh(&MeshCompressionArgs::regular())
    .expect("corners that can be made shorter")
}

/// The material of every figure: a dot for each paint of the hall, side by side.
fn material_of_all(images: &mut Assets<Image>, hall: &Hall) -> StandardMaterial {
    let part_of_255 = |x: f32| (x * 255.0).round() as u8;
    let colours = hall
        .paints
        .iter()
        .flat_map(|p| [p[0] as u8, p[1] as u8, p[2] as u8, 255])
        .collect();
    // Bevy looks for how rough it is in green, and for metal in blue.
    let surfaces = hall
        .paints
        .iter()
        .flat_map(|p| [0, part_of_255(p[3]), part_of_255(p[4]), 255])
        .collect();
    let count = hall.paints.len() as u32;
    StandardMaterial {
        base_color_texture: Some(images.add(row_of_dots(
            count,
            colours,
            TextureFormat::Rgba8UnormSrgb,
        ))),
        metallic_roughness_texture: Some(images.add(row_of_dots(
            count,
            surfaces,
            TextureFormat::Rgba8Unorm,
        ))),
        perceptual_roughness: 1.0,
        metallic: 1.0,
        ..default()
    }
}

fn row_of_dots(count: u32, dots: Vec<u8>, format: TextureFormat) -> Image {
    let size = Extent3d {
        width: count,
        height: 1,
        depth_or_array_layers: 1,
    };
    let mut image = Image::new(
        size,
        TextureDimension::D2,
        dots,
        format,
        RenderAssetUsages::default(),
    );
    image.sampler = ImageSampler::nearest();
    image
}
