# rubra.model

Everything that a game can use. How to use it is on [its page](../../packages/model/index.md).


## HIDDEN_ERROR

```blood
pub const HIDDEN_ERROR: f32 = 1.0
```

How large a mistake may look, in dots of the screen, before a fuller version is shown.

## CALM

```blood
pub const CALM: f32 = 0.15
```

How much of a step has to be left behind before it is taken back: 15 of 100.

## Levels

```blood
pub struct Levels {
    pub all: Vec<Simpler>
    /// How large a mistake may look, in dots of the screen.
    pub hidden_error: f32 = HIDDEN_ERROR
    /// How far beyond a limit it has to be before another version is shown, as a part of that limit.
    pub calm: f32 = CALM
}
```

Several versions of the same meshes, the fullest first.

### Levels.choose

```blood
pub fn Levels.choose(levels: Levels, look: Look, before: Option<u64> = .None) -> u64
```

Which version to show: the simplest whose mistakes are too small to be seen. `before` is the one that was
shown last, and it stays as long as it is nearly as good, so that nothing flickers at a limit.

## Look

```blood
@derive(Copy)
pub struct Look {
    /// Metres from the eye to the nearest point of the thing.
    pub distance: f32
    /// The angle that the picture spans from top to bottom, in radians: 60 degrees.
    pub fov: f32 = 1.047_197_6
    /// How many dots the picture has from top to bottom.
    pub height: f32 = 1080.0
}
```

From where something is looked at.

### Look.dots

```blood
pub fn Look.dots(look: Look, size: f32) -> f32
```

How many dots of the screen something is high that is `size` metres high.

### Look.part_of_screen

```blood
pub fn Look.part_of_screen(look: Look, radius: f32) -> f32
```

How much of the height of the picture a ball fills, from 0 for nothing to 1 for all of it and more.

## make_levels

```blood
pub fn make_levels(
    meshes: [Mesh],
    parts: [f32],
    most_error: f32 = std.f32.INFINITY,
) -> Levels
```

Makes a version for each of `parts`, such as 0.5 and 0.25 of the triangles, and puts the full one in
front. A version that could not be made at least a tenth smaller than the one before is left out.

## choose_by_size

```blood
pub fn choose_by_size(
    sizes: [f32],
    part_of_screen: f32,
    before: Option<u64> = .None,
    calm: f32 = CALM,
) -> u64 requires !sizes.is_empty()
```

The same for versions that somebody made by hand. `sizes` says for each how much of the picture the thing
has to fill for it, see `Look.part_of_screen`, the largest first. Below the last the last one is shown.

## Simpler

```blood
pub struct Simpler {
    /// The triangles of each mesh, between the corners that it has already. So all versions of a mesh can
    /// share one list of corners, and pictures, bones and shapes go on to fit.
    pub triangles: Vec<Vec<u32>>
    /// How far the surface has moved at most, in metres. It is worked out from the distances to the planes of
    /// the triangles that were there, in the mean, and what else changed counts as well.
    pub error: f32
}
```

Meshes with fewer triangles.

## Mesh

```blood
pub struct Mesh {
    /// Where each corner is, as seen from the part that the mesh belongs to.
    pub positions: Vec<math.Vec3>
    /// Which way the surface looks there.
    pub normals: Vec<math.Vec3> = []
    /// Which way the pictures run to the right there. `w` is 1 or -1, and says on which side up is.
    pub tangents: Vec<math.Vec4> = []
    /// Where in the pictures each corner is, from 0 to 1 from the left and from the top.
    pub uvs: Vec<math.Vec2> = []
    /// The same for pictures that are laid out in a second way.
    pub second_uvs: Vec<math.Vec2> = []
    /// A colour for each corner, as amounts of light, which tints the material.
    pub colours: Vec<math.Vec4> = []
    /// Which bones of the skin hold each corner.
    pub bones: Vec<[u16; 4]> = []
    /// How strongly each of those holds it. They add up to 1.
    pub weights: Vec<math.Vec4> = []
    /// Shapes that this one can change into.
    pub morphs: Vec<Morph> = []
    /// Three corners for each triangle, against the clock as seen from the front.
    pub triangles: Vec<u32>
    /// Its number in `Model.materials`.
    pub material: u64 = 0
}
```

One surface with one material. All lists that are not empty have one entry for each corner, but for
`triangles` and `morphs`.

### Mesh.simplify

```blood
pub fn Mesh.simplify(
    mesh: Mesh,
    most_triangles: u64,
    most_error: f32 = std.f32.INFINITY,
) -> Mesh
```

Makes a mesh simpler until only `most_triangles` are left or it would move further than `most_error`
metres. It may stay above that number: borders, sharp edges and seams in pictures are kept as long as they
can be. Corners that nothing uses any more are left out.

### Mesh.corner_count

```blood
pub fn Mesh.corner_count(mesh: Mesh) -> u64
```

How many corners there are.

### Mesh.triangle_count

```blood
pub fn Mesh.triangle_count(mesh: Mesh) -> u64
```

How many triangles there are.

### Mesh.extent

```blood
pub fn Mesh.extent(mesh: Mesh) -> Extent
```

The box around it.

### Mesh.edges

```blood
pub fn Mesh.edges(mesh: Mesh) -> Vec<(u32, u32)>
```

Every edge once, as two corners, for drawing only the lines.

### Mesh.compact

```blood
pub fn Mesh.compact(mesh: Mesh) -> Mesh
```

Leaves out the corners that no triangle uses.

### Mesh.with_flat_normals

```blood
pub fn Mesh.with_flat_normals(mesh: Mesh) -> Mesh
```

Gives every triangle corners of its own that look where the triangle does, so that edges are sharp. This
is how glTF wants a mesh without normals to be shown.

### Mesh.add_tangents

```blood
pub fn Mesh.add_tangents(mut mesh: Mesh, is_second: bool = false)
```

Works out the tangents that a picture of bumps needs, from how the pictures lie on the triangles, or how
they lie in the second way. A mesh without normals, or whose pictures lie nowhere, gets none.

### Mesh.bones_needed

```blood
pub fn Mesh.bones_needed(mesh: Mesh) -> u64
```

How many bones of its skin a mesh needs: the highest number that holds a corner, and one more.

### Mesh.pack_bones

```blood
pub fn Mesh.pack_bones(mesh: Mesh, mut out: std.bytes.Bytes, most: u64 = BONES_ON_CARD) fails { Refused }
```

Adds the bones of every corner to `out`, 20 bytes for each: the numbers of 4 bones as bytes, and then
their 4 weights as numbers of 4 bytes. Refuses a mesh that needs more than `most` bones.

## simplify

```blood
pub fn simplify(
    meshes: [Mesh],
    most_triangles: u64,
    most_error: f32 = std.f32.INFINITY,
) -> Simpler
```

Makes several meshes simpler that touch each other, such as the skin and the clothes of a figure. No gap
opens between them, as what lies at one place moves together. They count as one for `most_triangles`.

## Figure

```blood
pub struct Figure {
    /// Each comes after what it hangs on.
    pub nodes: Vec<Node>
    pub skins: Vec<Skin> = []
    pub movements: Vec<Movement> = []
    /// How strongly each shape shows at rest, for all nodes one after the other.
    pub shapes: Vec<f32> = []
}
```

The tree of a model. Bones are places in it like all others.

### Figure.rest

```blood
pub fn Figure.rest(figure: Figure) -> Pose
```

The figure as it stands without any movement.

### Figure.reset

```blood
pub fn Figure.reset(figure: Figure, mut pose: Pose) requires figure.fits(pose)
```

Puts a pose back to how the figure stands without any movement.

### Figure.fits

```blood
pub fn Figure.fits(figure: Figure, pose: Pose) -> bool
```

Whether `pose` was made for a figure like this one.

### Figure.settle

```blood
pub fn Figure.settle(figure: Figure, mut pose: Pose) requires figure.fits(pose)
```

Works out where everything is in the model. Call it once after the placings of a pose have changed.

### Figure.find

```blood
pub fn Figure.find(figure: Figure, name: str) -> Option<u64>
```

The number of the node with this name.

### Figure.find_movement

```blood
pub fn Figure.find_movement(figure: Figure, name: str) -> Option<u64>
```

The number of the movement with this name.

### Figure.hangs_on

```blood
pub fn Figure.hangs_on(figure: Figure, node: u64, other: u64) -> bool
```

Whether `node` is `other`, or hangs on it over any number of others.

### Figure.shapes_at

```blood
pub fn Figure.shapes_at(figure: Figure, pose: Pose, node: u64) -> [f32] from { pose }
```

How strongly the shapes of the mesh at `node` show in this pose.

### Figure.bone_matrices

```blood
pub fn Figure.bone_matrices(
    figure: Figure,
    pose: Pose,
    skin: u64,
    mut out: [math.Mat4],
) requires figure.fits(pose) && out.len() == figure.skins[skin].bones.len()
```

Where each bone of a skin takes the corners that follow it. `out` is filled anew, and has to be as long as
the skin has bones.

### Figure.sample

```blood
pub fn Figure.sample(figure: Figure, movement: u64, seconds: f32, mut pose: Pose) requires figure.fits(pose)
```

Puts everything that a movement moves to where it is after `seconds`. The rest of the pose stays. Before
the beginning that is the beginning, and after the end the end.

### Figure.mix

```blood
pub fn Figure.mix(
    figure: Figure,
    mut pose: Pose,
    other: Pose,
    part: f32,
    mask: [f32] = [],
) requires figure.fits(pose) && figure.fits(other)
```

Mixes some of another pose into `pose`: nothing with a part of 0, and all of it with 1. With a `mask`,
that counts for each node only as much as the mask says, such as for the upper body alone.

### Figure.mask_below

```blood
pub fn Figure.mask_below(figure: Figure, node: u64) -> Vec<f32>
```

A mask for everything that hangs on `node`, and for `node` itself, such as an arm.

### Figure.blend

```blood
pub fn Figure.blend(
    figure: Figure,
    moves: [Move],
    mut spare: Pose,
    mut pose: Pose,
) requires figure.fits(pose) && figure.fits(spare)
```

Stands a figure somewhere between several movements, such as walking and running for a speed between both.
Only how large the weights are beside each other matters. Those of 0 or less are left out, and without any
that is left the figure is at rest. `spare` is a second pose of the same figure, to work in.

### Figure.reach

```blood
pub fn Figure.reach(
    figure: Figure,
    mut pose: Pose,
    end: u64,
    goal: math.Vec3,
    towards: math.Vec3,
) -> bool requires figure.fits(pose)
```

Bends an arm or a leg so that its hand or foot is at `goal`, and returns whether it got there. `end` is
the node of the hand: what it hangs on is the lower half, and what that hangs on is the upper half. The
elbow points to the side of `towards`. All places are as seen from the model.

The pose has to be settled before, and is settled again afterwards, as in everything here. What a figure
hangs on must have the same size along all axes.

### Figure.reach_along

```blood
pub fn Figure.reach_along(
    figure: Figure,
    mut pose: Pose,
    end: u64,
    bones: u64,
    goal: math.Vec3,
) -> Reached requires figure.fits(pose) && bones >= 1 && bones < MOST_JOINTS
```

Bends a longer chain, such as a tail or a spine, so that `end` is at `goal`. `bones` says how many nodes
above `end` may turn.

### Figure.look_at

```blood
pub fn Figure.look_at(
    figure: Figure,
    mut pose: Pose,
    node: u64,
    goal: math.Vec3,
    forward: math.Vec3 = math.Vec3.Z,
    most: f32 = std.f32.PI,
) requires figure.fits(pose)
```

Turns a node, such as a head, so that it looks at `goal`. `forward` is where it looks when it is not
turned, as seen from itself. It turns no further than `most` radians away from where the movement has it.

### Figure.turn_to

```blood
pub fn Figure.turn_to(
    figure: Figure,
    mut pose: Pose,
    node: u64,
    rotation: math.Quat,
) requires figure.fits(pose) && node < figure.nodes.len()
```

Turns a node so that it is turned like this as seen from the model, such as a foot that lies on a slope.

### Figure.has_above

```blood
pub fn Figure.has_above(figure: Figure, node: u64, count: u64) -> bool
```

Whether there are that many nodes above this one.

### Figure.place_held

```blood
pub fn Figure.place_held(
    figure: Figure,
    pose: Pose,
    held: Held,
    standing: rubra.core.Placing = rubra.core.Placing.SAME,
) -> rubra.core.Placing requires figure.fits(pose) && held.node < figure.nodes.len()
```

Where a thing is that a figure holds, for drawing it. `standing` is where the figure itself is, and
without it the place is as seen from the model. The pose has to be settled.

```blood
picture.mesh(sword, hero.figure.place_held(pose, held, hero_placing))
```

### Figure.hold

```blood
pub fn Figure.hold(
    figure: Figure,
    pose: Pose,
    node: u64,
    thing: rubra.core.Placing,
    standing: rubra.core.Placing = rubra.core.Placing.SAME,
) -> Held requires figure.fits(pose) && node < figure.nodes.len()
```

Takes hold of something with a bone right where it is, so that nothing jumps when it is picked up. For a
softer way let `Held.placing` go from there to where it belongs, with a `rubra.core.Tween`.

```blood
let held = hero.figure.hold(pose, hand, sword_placing, hero_placing)
```

### Figure.grab

```blood
pub fn Figure.grab(
    figure: Figure,
    mut pose: Pose,
    held: Held,
    grip: Grip,
    part: f32 = 1.0,
) -> bool requires figure.fits(pose) && held.node < figure.nodes.len()
```

Bends an arm so that its hand is on something that another bone holds, and returns whether the arm is long
enough. Call it after the pose was made and before it is drawn. `part` says how much of it is seen, from 0
to 1, for a hand that lets go softly: with 0 the pose stays as it is.

```blood
let reload = rubra.model.Grip { hand: left_hand, at: math.Vec3.new(0.0, 0.0, 0.3) }
let _ = hero.figure.grab(mut pose, rifle, reload, 1.0 - actor.share(reloading))
```

## Node

```blood
pub struct Node {
    pub name: str = ""
    /// The number of what it hangs on.
    pub parent: Option<u64> = .None
    /// Where it is at rest, as seen from what it hangs on.
    pub rest: rubra.core.Placing = rubra.core.Placing {}
    /// Used in place of `rest` where the file slants something, which no `Placing` can say. Such a node
    /// cannot be moved.
    pub slanted: Option<math.Mat4> = .None
    /// Which of `Figure.shapes` are for the mesh here: the first of them, and how many.
    pub first_shape: u64 = 0
    pub shape_count: u64 = 0
}
```

A place in the tree of a model, such as an elbow.

## Skin

```blood
pub struct Skin {
    pub name: str = ""
    pub bones: Vec<Bone>
}
```

The bones that a mesh follows. `Mesh.bones` are numbers in here.

## Bone

```blood
@derive(Copy)
pub struct Bone { pub node: u64, pub to_bone: math.Mat4 = math.Mat4.IDENTITY }
```

A bone: which node it is, and the way from the mesh at rest to it.

## Pose

```blood
pub struct Pose {
    /// Where each node is, as seen from what it hangs on. Change them, and then call `Figure.settle`.
    pub placings: Vec<rubra.core.Placing>
    /// How strongly each shape shows, from 0 to 1, in the order of `Figure.shapes`.
    pub shapes: Vec<f32>
    /// Where each node is, as seen from the model as a whole. `Figure.settle` works it out.
    pub in_model: Vec<math.Mat4>
}
```

How a figure stands at one moment. Make one for each figure in the world with `Figure.rest`, and use it
again in every frame, which asks for no memory.

## files_beside

```blood
pub fn files_beside(bytes: [u8], limits: Limits = Limits {}) -> Vec<str> fails { Refused }
```

The names of the files that a glTF file wants beside it, each once: its numbers first, and then its
pictures. A GLB seldom wants any. They come from the file, so whoever reads them has to see that they stay
in the folder of the model.

```blood
for name in rubra.model.files_beside(bytes)? { files.push((name.clone(), read_beside(name)?)) }
```

## read

```blood
pub fn read(bytes: [u8], limits: Limits = Limits {}) -> Model fails { Refused }
```

Reads a model from the bytes of a GLB file, or of a glTF file that has everything written into it. A file
that is broken or asks for more than `limits` is refused as a whole, whatever is in it.

```blood
let hero = rubra.model.read(bytes)?
```

## read_with

```blood
pub fn read_with(
    bytes: [u8],
    files: [(str, Vec<u8>)],
    limits: Limits = Limits {},
) -> Model fails { Refused }
```

Reads a glTF file whose numbers or pictures lie in files beside it. `files_beside` says which ones, and
`files` has them under the same names. A picture that is not among them stays `.Elsewhere`.

```blood
let hut = rubra.model.read_with(bytes, [("hut.bin", numbers)])?
```

## Material

```blood
pub struct Material {
    pub name: str = ""
    /// Its colour, and how solid it is.
    pub colour: math.Vec4 = math.Vec4.ONE
    pub colour_picture: Option<PictureUse> = .None
    /// From 0 for wood or skin to 1 for bare metal. In the picture this is blue.
    pub metal: f32 = 1.0
    /// From 0 for a mirror to 1 for chalk. In the picture this is green.
    pub roughness: f32 = 1.0
    pub metal_and_roughness_picture: Option<PictureUse> = .None
    /// Small bumps, as directions.
    pub bumps_picture: Option<PictureUse> = .None
    /// How strong those bumps are.
    pub bumps: f32 = 1.0
    /// Where little light gets in, in red.
    pub shade_picture: Option<PictureUse> = .None
    /// How much of that shade there is, from 0 to 1.
    pub shade: f32 = 1.0
    /// The light that it gives by itself.
    pub glow: math.Vec3 = math.Vec3.ZERO
    pub glow_picture: Option<PictureUse> = .None
    /// How many times as strong the glow is as its colour says.
    pub glow_strength: f32 = 1.0
    /// How strongly it reflects where it is no metal, from 0 to 1. In the picture this is how solid it is.
    pub reflection: f32 = 1.0
    pub reflection_picture: Option<PictureUse> = .None
    /// The colour of those reflections.
    pub reflection_colour: math.Vec3 = math.Vec3.ONE
    pub reflection_colour_picture: Option<PictureUse> = .None
    /// How strongly light is bent on its way in: 1.5 for most things, 1.33 for water.
    pub bending: f32 = 1.5
    /// How much clear coat is on it, such as on a car, from 0 to 1. In the picture this is red.
    pub coat: f32 = 0.0
    pub coat_picture: Option<PictureUse> = .None
    /// How rough that coat is. In the picture this is green.
    pub coat_roughness: f32 = 0.0
    pub coat_roughness_picture: Option<PictureUse> = .None
    /// Bumps of the coat alone.
    pub coat_bumps_picture: Option<PictureUse> = .None
    pub coat_bumps: f32 = 1.0
    /// Light that goes in, and comes out again beside, as through skin, wax or leaves: how much of each
    /// colour, from 0 to 1.
    pub through: math.Vec3 = math.Vec3.ZERO
    /// What becomes of places that are not solid.
    pub see_through: SeeThrough = .Never
    /// Whether it is also seen from behind, such as a leaf.
    pub is_two_sided: bool = false
    /// Whether it is shown in its colour without any light on it.
    pub is_unlit: bool = false
}
```

What a surface is made of. All colours are amounts of light and not numbers of a display, see
`rubra.core.Colour.from_light`. A picture is multiplied with the number beside it.

## SeeThrough

```blood
@derive(Copy, Eq, Show)
pub enum SeeThrough {
    /// Everything is solid, whatever the colour says.
    Never
    /// Solid where the colour is at least this solid, and nothing elsewhere, such as a fence.
    CutOut(f32)
    /// What is behind it shines through, such as glass.
    Blended
}
```

What becomes of places that are not solid.

## PictureUse

```blood
@derive(Copy)
pub struct PictureUse {
    /// Its number in `Model.pictures`.
    pub picture: u64
    /// Whether it lies as `Mesh.second_uvs` says, and not as `Mesh.uvs`.
    pub is_second: bool = false
    /// Moves, turns and resizes the picture: first `scale`, then `turn`, then `shift`.
    pub shift: math.Vec2 = math.Vec2.ZERO
    pub turn: f32 = 0.0
    pub scale: math.Vec2 = math.Vec2.ONE
    /// What is beside the picture, to the right and below.
    pub beside: Beside = .Again
    pub below: Beside = .Again
    /// Whether single dots stay visible from near by, as in pixel art.
    pub is_blocky: bool = false
}
```

A picture on a material, and how it lies there.

### PictureUse.uv

```blood
pub fn PictureUse.uv(use_of: PictureUse, uv: math.Vec2) -> math.Vec2
```

Where in the picture a corner is, once the picture is moved, turned and resized.

## Beside

```blood
@derive(Copy, Eq, Show)
pub enum Beside {
    /// The same picture again.
    Again
    /// The picture as in a mirror.
    Mirrored
    /// The last dots at its edge.
    Edge
}
```

What is seen where a picture has ended.

## Picture

```blood
pub struct Picture {
    pub name: str
    pub kind: PictureKind
    pub bytes: Vec<u8>
}
```

A picture as it lies in the file. Reading PNG and JPEG is left to whoever draws it, and
`read_packed_picture` reads KTX2.

## PictureKind

```blood
@derive(Copy, Eq, Show)
pub enum PictureKind {
    Png
    Jpeg
    WebP
    Ktx2
    /// The picture is in a file of its own, which has the name `Picture.name`. `Picture.bytes` is empty.
    Elsewhere
}
```

What kind of file a picture is.

### PictureKind.of

```blood
pub fn PictureKind.of(bytes: [u8]) -> Option<PictureKind>
```

What kind of picture begins like this.

## BONES_PER_CORNER

```blood
pub const BONES_PER_CORNER: u64 = 4
```

How many bones can hold a corner.

## Morph

```blood
pub struct Morph {
    /// What the maker of the model called it. Empty when the file does not say.
    pub name: str = ""
    /// How far each corner moves.
    pub positions: Vec<math.Vec3> = []
    /// How much its normal changes.
    pub normals: Vec<math.Vec3> = []
    /// How much its tangent changes.
    pub tangents: Vec<math.Vec3> = []
}
```

Another shape of a mesh, such as a smile: how far each corner goes for it. Lists may be empty.

## Extent

```blood
@derive(Copy, Eq)
pub struct Extent { pub low: math.Vec3, pub high: math.Vec3 }
```

A box around something, along the axes.

### Extent.around

```blood
pub fn Extent.around(points: [math.Vec3]) -> Extent
```

The smallest one around all of `points`. Around nothing it is empty and in the middle of the world.

### Extent.with

```blood
pub fn Extent.with(extent: Extent, point: math.Vec3) -> Extent
```

The same, made larger where `point` is outside.

### Extent.size

```blood
pub fn Extent.size(extent: Extent) -> math.Vec3
```

How long it is along each axis.

### Extent.middle

```blood
pub fn Extent.middle(extent: Extent) -> math.Vec3
```

The point in the middle.

### Extent.radius

```blood
pub fn Extent.radius(extent: Extent) -> f32
```

How far its corners are from the middle, which is enough for a ball around everything.

## Model

```blood
pub struct Model {
    /// Surfaces, each with one material.
    pub meshes: Vec<Mesh>
    pub materials: Vec<Material> = []
    pub pictures: Vec<Picture> = []
    /// Where which mesh is.
    pub parts: Vec<Part>
    /// The tree of places, with bones and movements.
    pub figure: Figure = Figure { nodes: [] }
    /// What was in the file and is not in here, in words, such as cameras. Each kind of thing is named once.
    pub left_out: Vec<str> = []
}
```

Everything that a file had in it. It can be read by many figures at once, each with a `Pose` of its own.

### Model.place_of

```blood
pub fn Model.place_of(model: Model, pose: Pose, part: u64) -> math.Mat4
```

Where a part without a skin is in the model, in this pose.

### Model.extent

```blood
pub fn Model.extent(model: Model) -> Extent
```

The box around the whole model at rest.

### Model.extent_in

```blood
pub fn Model.extent_in(model: Model, pose: Pose) -> Extent
```

The box around the whole model in this pose. It goes through all corners, so ask once and not in each
frame.

### Model.shaped

```blood
pub fn Model.shaped(model: Model, pose: Pose, part: u64) -> Mesh
```

A new mesh in the shape that a part has in this pose, with its morphs and its bones worked in. For the
same again in each frame there is `Model.shape_into`.

### Model.shape_into

```blood
pub fn Model.shape_into(model: Model, pose: Pose, part: u64, mut shape: Shape)
```

Works out where the corners of a part are in this pose: first its morphs, and then its bones. What has a
skin is then placed in the model, and what has none is placed by `Model.place_of`.

## Part

```blood
@derive(Copy)
pub struct Part {
    /// Its number in `Model.meshes`.
    pub mesh: u64
    /// Its number in `Figure.nodes`. Without a skin the mesh goes along with that node.
    pub node: u64
    /// Its number in `Figure.skins`. With one, the mesh follows its bones and not its node.
    pub skin: Option<u64> = .None
}
```

A mesh at a place of the model. Several parts may show the same mesh.

## Moved

```blood
@derive(Copy, Eq, Show)
pub enum Moved {
    /// Where it is, with 3 numbers for each moment.
    Position
    /// Which way it is turned, with 4 numbers.
    Rotation
    /// How large it is, with 3 numbers.
    Scale
    /// How strongly the shapes of its mesh show, with one number for each of them.
    Shapes
}
```

What of a node a track changes.

## Between

```blood
@derive(Copy, Eq, Show)
pub enum Between {
    /// It stays, and jumps when the next moment has come.
    Steps
    /// Straight and at an even speed.
    Straight
    /// Along a smooth curve. Each moment has three values: how it comes in, what it is, and how it leaves.
    Curved
}
```

How something gets from one moment to the next.

## Track

```blood
pub struct Track {
    pub node: u64
    pub moved: Moved
    pub between: Between = .Straight
    /// Seconds from the beginning, each later than the one before.
    pub times: Vec<f32>
    /// The numbers for each of those moments, one moment after the other.
    pub values: Vec<f32>
}
```

How one node changes over time.

### Track.width

```blood
pub fn Track.width(track: Track) -> u64
```

How many numbers a track has for each moment.

## Movement

```blood
pub struct Movement {
    pub name: str = ""
    /// How long it takes.
    pub seconds: f32
    pub tracks: Vec<Track>
}
```

A movement of a whole figure.

## read_obj

```blood
pub fn read_obj(bytes: [u8], looks: [u8] = [], limits: Limits = Limits {}) -> Model fails { Refused }
```

Reads a model from the bytes of an OBJ file. Its materials are in a second file, whose bytes go into
`looks`; without that they are white. `Model.left_out` then says how the second file is called.

## pack_corners

```blood
pub fn pack_corners(
    content: [u8],
    size: u64,
) -> Vec<u8> requires size >= 4 && size <= 256 && size % 4 == 0 && content.len() % size == 0
```

Packs what belongs to corners: entries of `size` bytes, a multiple of 4 up to 256. It becomes smaller the
more alike neighbours are, so numbers with fewer digits help, see `pack_directions` and `pack_exponents`.
Only the first version of the format is written, which both extensions have.

## pack_directions

```blood
pub fn pack_directions(directions: [math.Vec4], bits: u32) -> Vec<u8> requires bits >= 2 && bits <= 16
```

Directions for `PackedFilter.Directions`, 8 bytes for each. `bits` says how exactly each is written, from
2 to 16: with 10 it is right to a tenth of a degree. What is in `w`, such as the side of a tangent, is
kept as -1, 0 or 1.

## pack_turns

```blood
pub fn pack_turns(turns: [math.Quat], bits: u32) -> Vec<u8> requires bits >= 4 && bits <= 16
```

Turns for `PackedFilter.Turns`, 8 bytes for each. `bits` says how exactly each is written, from 4 to 16.

## pack_exponents

```blood
pub fn pack_exponents(numbers: [f32], step: f32) -> Vec<u8> requires step > 0.0
```

Broken numbers for `PackedFilter.Exponents`, 4 bytes for each. They are rounded to a multiple of `step`,
or of the next smaller power of 2, such as 0.001 for places that are right to a millimetre.

## pack_triangles

```blood
pub fn pack_triangles(corners: [u32]) -> Vec<u8> requires corners.len() % 3 == 0
```

Packs the corners of triangles. It works best when neighbours in the list are neighbours in the mesh, and
corners are numbered in the order in which they are first used, which `Mesh.compact` does. A triangle may
begin with another one of its corners afterwards.

## pack_numbers

```blood
pub fn pack_numbers(numbers: [u32]) -> Vec<u8> fails { Refused }
```

Packs whole numbers in any order, such as the corners of lines or strips. Two rows of numbers that take
turns, each near the one before in its own row, take a byte each. Refuses numbers of 2^30 and more.

## PackedAs

```blood
@derive(Copy, Eq, Show)
pub enum PackedAs {
    /// Anything that belongs to corners, such as places and normals. Neighbours are expected to be alike.
    Corners
    /// The corners of triangles. Each triangle may begin with another one of its three corners afterwards.
    Triangles
    /// Any other whole numbers, such as the corners of lines.
    Numbers
}
```

What was packed.

## PackedFilter

```blood
@derive(Copy, Eq, Show)
pub enum PackedFilter {
    /// Nothing.
    Plain
    /// Directions as two numbers, for normals and tangents.
    Directions
    /// Turns as three numbers.
    Turns
    /// Broken numbers with as few digits as are needed.
    Exponents
    /// Colours as brightness and two differences. Only the newer of the two extensions has this.
    Colours
}
```

What was done to the content before it was packed, so that it became smaller.

## unpack

```blood
pub fn unpack(
    bytes: [u8],
    count: u64,
    size: u64,
    packed_as: PackedAs,
    filter: PackedFilter = .Plain,
) -> Vec<u8> fails { Refused }
```

Unpacks `count` entries of `size` bytes each. Ask only for as much as you want to give memory to: the
result is `count * size` bytes long, or the packed bytes are refused.

## BONES_ON_CARD

```blood
pub const BONES_ON_CARD: u64 = 64
```

How many bones a skin may have for a card, unless whoever draws says otherwise. Their matrices fill 4 KB.

## pack_matrices

```blood
pub fn pack_matrices(
    matrices: [math.Mat4],
    mut out: Vec<f32>,
    most: u64 = BONES_ON_CARD,
) fails { Refused }
```

Adds matrices to `out`, 16 numbers for each, column by column. Refuses more than `most`.

## read_packed_picture

```blood
pub fn read_packed_picture(bytes: [u8], limits: Limits = Limits {}) -> PackedPicture fails { Refused }
```

Reads a picture from the bytes of a KTX2 file, with all of its smaller versions. It can be made of plain
dots, BC3, BC7 or ASTC with blocks of 4 by 4, and be packed with Zstandard or zlib.

## PackedPicture

```blood
pub struct PackedPicture {
    pub form: PictureForm
    /// Whether its numbers are spaced for the eye, as in photographs, and not amounts, as in bumps.
    pub is_for_eyes: bool
    /// Whether its first row is the lowest one. Usually it is the highest.
    pub is_upside_down: bool = false
    /// The picture itself, and then versions of half the size each.
    pub levels: Vec<PictureLevel>
}
```

A picture as it is given to a card.

### PackedPicture.to_ktx2

```blood
pub fn PackedPicture.to_ktx2(picture: PackedPicture, is_smaller: bool = false) -> Vec<u8> fails { Refused }
```

The bytes of a KTX2 file with this picture. `is_smaller` packs it once more with Zstandard, which cards do
not read: it is unpacked while it is loaded.

### PackedPicture.check

```blood
pub fn PackedPicture.check(picture: PackedPicture) fails { Refused }
```

Refuses a picture whose versions do not follow from each other, or do not have as many bytes as they need.
One that was read from a file is always right, and one that a program made may not be.

### PackedPicture.flip

```blood
pub fn PackedPicture.flip(mut picture: PackedPicture) -> bool
```

Turns the picture upside down, as some cards and files begin with the lowest row. Returns false and
changes nothing when that cannot be done without unpacking it, which is so for BC7 and ASTC.

### PackedPicture.unpack

```blood
pub fn PackedPicture.unpack(
    picture: PackedPicture,
    level: u64 = 0,
) -> Vec<u8> requires level < picture.levels.len()
```

Unpacks one version into dots of 4 bytes: red, green, blue and how solid it is, row after row. This is for
cards that do not take the form, and for looking at single dots.

### PackedPicture.of_dots

```blood
pub fn PackedPicture.of_dots(
    dots: [u8],
    wide: u32,
    high: u32,
    meaning: PictureMeaning,
) -> PackedPicture requires wide > 0 && high > 0 && dots.len() == wide.to_u64() * high.to_u64() * 4
```

Packs dots of 4 bytes each, row after row from the upper left, as BC7 with every smaller size down to one
dot. Cards in desktop computers read that as it is.

## LARGEST_PICTURE

```blood
pub const LARGEST_PICTURE: u32 = 16_384
```

The largest side of a picture, which is as much as cards take. That has 15 versions, down to a single dot.

## PictureForm

```blood
@derive(Copy, Eq, Show)
pub enum PictureForm {
    /// Red, green, blue and how solid it is, a byte for each. Every card takes this.
    Plain
    /// Blocks of 4 by 4 dots in 16 bytes, for cards in desktop computers.
    Bc3
    /// The same size and closer to the original, for all but the oldest of those.
    Bc7
    /// The same size, for telephones and computers of Apple.
    Astc
}
```

How the dots of a picture are written.

### PictureForm.number

```blood
pub fn PictureForm.number(form: PictureForm, is_for_eyes: bool) -> u32
```

The number that Vulkan and KTX2 have for a form.

### PictureForm.of_number

```blood
pub fn PictureForm.of_number(number: u32) -> Option<(PictureForm, bool)>
```

The form with that number, and whether it is for eyes.

### PictureForm.is_blocks

```blood
pub fn PictureForm.is_blocks(form: PictureForm) -> bool
```

Whether it is made of blocks.

### PictureForm.row_bytes

```blood
pub fn PictureForm.row_bytes(form: PictureForm, width: u32) -> u64
```

How many bytes one row takes, of dots or of blocks. Cards ask for that.

### PictureForm.level_bytes

```blood
pub fn PictureForm.level_bytes(form: PictureForm, width: u32, height: u32) -> u64
```

How many bytes a version of this size takes.

## PictureLevel

```blood
pub struct PictureLevel {
    pub width: u32
    pub height: u32
    /// Row after row, of dots or of blocks.
    pub bytes: Vec<u8>
}
```

One version of a picture.

## PictureMeaning

```blood
@derive(Copy, Eq, Show)
pub enum PictureMeaning {
    /// A picture of a flat game or of the screen. Its colours are spaced for the eye.
    Flat
    /// The colour or glow of something in 3D, spaced for the eye as well.
    Surface
    /// Which way a surface faces in each dot, as red, green and blue.
    Bumps
    /// Amounts, such as how rough something is.
    Numbers
}
```

What the numbers of a picture mean, which says how they are made smaller.

### PictureMeaning.is_for_eyes

```blood
pub fn PictureMeaning.is_for_eyes(meaning: PictureMeaning) -> bool
```

Whether the numbers of a picture of this meaning are spaced for the eye.

### PictureMeaning.smaller

```blood
pub fn PictureMeaning.smaller(
    meaning: PictureMeaning,
    dots: [u8],
    w: u32,
    h: u32,
    next_w: u32,
    next_h: u32,
) -> Vec<u8> requires next_w > 0 && next_h > 0 && next_w <= w && next_h <= h
```

The same picture with fewer dots. Each is the mean of all that it covers, mixed as `meaning` says.

## Move

```blood
@derive(Copy)
pub struct Move {
    /// Its number in `Figure.movements`.
    pub movement: u64
    pub seconds: f32 = 0.0
    pub weight: f32 = 1.0
    /// Whether it begins again at its end, such as walking, or stays there, such as falling down.
    pub is_repeated: bool = true
}
```

One movement in a mixture: which one, how far into it, and how much of it.

## Player

```blood
pub struct Player {
    /// How fast time goes for it. 1 is as fast as the movements were made.
    pub speed: f32 = 1.0
}
```

Plays movements on a figure. Each figure in the world has one of its own.

### Player.new

```blood
pub fn Player.new(figure: Figure) -> Player
```

A player for `figure`, which stands still. Its first layer, number 0, is for the whole body.

### Player.add_layer

```blood
pub fn Player.add_layer(mut player: Player, move mask: Vec<f32>) -> u64
```

Adds a layer over all others and returns its number. It counts for each node as much as `mask` says, from
0 to 1, see `Figure.mask_below`. An empty one is for the whole body.

### Player.play

```blood
pub fn Player.play(
    mut player: Player,
    movement: u64,
    fade: f32 = 0.0,
    is_repeated: bool = true,
    layer: u64 = 0,
)
```

Goes over to another movement in `fade` seconds, from whatever is playing, also in the middle of a fade.
When it is the one that plays already, it goes on.

```blood
player.play(running, 0.2)
```

### Player.stop

```blood
pub fn Player.stop(mut player: Player, fade: f32 = 0.0, layer: u64 = 0)
```

Fades a layer out in `fade` seconds, so that what is below it shows, or the figure at rest.

### Player.playing

```blood
pub fn Player.playing(player: Player, layer: u64 = 0) -> Option<u64>
```

The movement that a layer plays or fades to.

### Player.is_fading

```blood
pub fn Player.is_fading(player: Player, layer: u64 = 0) -> bool
```

Whether a layer is between two movements, and has not come to the last one yet.

### Player.faded

```blood
pub fn Player.faded(player: Player, layer: u64 = 0) -> f32
```

How far the fade has come: 1 once only the last movement plays, and 0 when there is none.

### Player.seconds

```blood
pub fn Player.seconds(player: Player, layer: u64 = 0) -> f32
```

How many seconds into its movement a layer is.

### Player.is_over

```blood
pub fn Player.is_over(player: Player, figure: Figure, layer: u64 = 0) -> bool
```

Whether a movement that is not repeated has come to its end.

### Player.advance

```blood
pub fn Player.advance(mut player: Player, seconds: f32)
```

Lets `seconds` go by.

### Player.pose

```blood
pub fn Player.pose(mut player: Player, figure: Figure, mut pose: Pose) requires figure.fits(pose)
```

Stands `pose` the way that all layers want it now, ready to be drawn.

## MOST_JOINTS

```blood
pub const MOST_JOINTS: u64 = 128
```

How many joints a chain may have, such as a tail or a rope.

## Arm

```blood
@derive(Copy)
pub struct Arm {
    pub from: math.Vec3
    pub middle: math.Vec3
    pub end: math.Vec3
    /// The way that the hinge of the elbow points, across the arm.
    pub hinge: math.Vec3
    /// Whether the goal was near enough. If not, the arm points at it.
    pub has_reached: bool
}
```

An arm or a leg once it has reached: where its elbow or knee is, and where its hand or foot is.

### Arm.turns

```blood
pub fn Arm.turns(arm: Arm) -> (math.Quat, math.Quat)
```

How the two bones of an arm are turned, when a bone that is not turned points along Y and bends about X.

## FlatArm

```blood
@derive(Copy)
pub struct FlatArm {
    pub from: math.Vec2
    pub middle: math.Vec2
    pub end: math.Vec2
    pub has_reached: bool
}
```

The same in 2D.

## reach

```blood
pub fn reach(
    from: math.Vec3,
    goal: math.Vec3,
    upper: f32,
    lower: f32,
    towards: math.Vec3,
) -> Arm requires upper > 0.0 && lower > 0.0
```

Reaches from a shoulder to `goal` with two bones of a fixed length. The elbow points to the side on which
`towards` is, a place such as one in front of a knee.

## reach_flat

```blood
pub fn reach_flat(
    from: math.Vec2,
    goal: math.Vec2,
    upper: f32,
    lower: f32,
    is_left: bool = true,
) -> FlatArm requires upper > 0.0 && lower > 0.0
```

Reaches in 2D. The elbow is on the left as seen from the shoulder towards the goal, or on the right.

## turn_along

```blood
pub fn turn_along(way: math.Vec3, side: math.Vec3) -> math.Quat
```

The turn that brings Y to point along `way`, and X as near to `side` as it gets.

## between_points

```blood
pub fn between_points(
    from: math.Vec3,
    to: math.Vec3,
    side: math.Vec3 = math.Vec3.X,
    thickness: f32 = 1.0,
) -> rubra.core.Placing
```

Places something that is 1 metre long along Y, and begins at its own middle of the world, so that it goes
from one point to another. That is enough to show a bone.

## Reached

```blood
@derive(Copy)
pub struct Reached {
    /// How often it was gone through.
    pub tries: u64
    /// How far the end still is from the goal.
    pub gap: f32
    pub has_reached: bool
}
```

How well a chain reached.

## reach_along

```blood
pub fn reach_along(
    mut joints: [math.Vec3],
    goal: math.Vec3,
    near_enough: f32 = NEAR_ENOUGH,
    most_tries: u64 = MOST_TRIES,
) -> Reached requires joints.len() >= 2 && joints.len() <= MOST_JOINTS
```

Lets a chain of any number of joints reach for `goal`, such as a tail or a crane. The first joint stays,
and all distances between neighbours stay as they are. It begins where the chain is, so it moves little
from one frame to the next.

The method is known as FABRIK: from the end to the beginning each joint is pulled to its neighbour, and
then back the other way, until the end is near enough.

## turn_towards

```blood
pub fn turn_towards(
    forward: math.Vec3,
    way: math.Vec3,
    most: f32 = std.f32.PI,
    up: math.Vec3 = math.Vec3.Y,
) -> math.Quat
```

The turn that brings `forward` to point along `way`, or as far towards it as `most` allows, in radians.
When it has to turn right round, it does so about `up`.

## Held

```blood
@derive(Copy)
pub struct Held {
    /// The number of the bone, such as that of the right hand. See `Figure.find`.
    pub node: u64
    /// Where it is, how it is turned and how large it is, as seen from that bone. Lengths are those of the
    /// model, also when the bones of a file are a hundred times smaller.
    pub placing: rubra.core.Placing = rubra.core.Placing.SAME
}
```

Something that a figure carries, and where it hangs.

## Grip

```blood
@derive(Copy)
pub struct Grip {
    /// The number of the node of that hand. The two bones above it are its arm.
    pub hand: u64
    /// The place on the thing, as seen from the thing.
    pub at: math.Vec3 = math.Vec3.ZERO
    /// How the hand is turned, as seen from the thing. Without it the hand goes along with its arm.
    pub rotation: Option<math.Quat> = .None
    /// The side to which the elbow points, as a place seen from the model. Without it that is where the
    /// movement has it, which an arm that is held out straight does not say.
    pub elbow: Option<math.Vec3> = .None
}
```

Where a second hand takes hold of something.

## Refused

```blood
@derive(Eq, Show)
pub enum Refused {
    /// The file is broken, or is no such file at all.
    Damaged(str)
    /// The file may be whole, but needs something that this package cannot do.
    Unknown(str)
    /// The file asks for more than a game wants to give it.
    TooLarge(str)
}
```

Files are never trusted. One that is broken, asks for too much or needs what is not there is turned down
as a whole, with a reason that a person understands.

### Refused.why

```blood
pub fn Refused.why(refused: Refused) -> str
```

The reason, in words.

## Limits

```blood
@derive(Copy)
pub struct Limits {
    /// Bytes of the file itself: half a gigabyte.
    pub file: u64 = 536_870_912
    /// Bytes of everything that is unpacked from it: one gigabyte.
    pub unpacked: u64 = 1_073_741_824
    /// Places in the tree of a model, and also its parts.
    pub nodes: u64 = 65_536
    /// How many places hang on each other in a row, such as a finger on a hand on an arm.
    pub depth: u64 = 1_024
    /// Skins.
    pub skins: u64 = 4_096
    /// Bones of all skins.
    pub bones: u64 = 65_536
    /// Movements.
    pub movements: u64 = 4_096
    /// Tracks of all movements: 256 for each of them.
    pub tracks: u64 = 1_048_576
    /// Shapes that a mesh can change into, such as a smile, of all meshes.
    pub morphs: u64 = 4_096
    /// Materials, and also pictures.
    pub materials: u64 = 4_096
}
```

How much a file may ask for. Each number is for the whole file and not for one of its parts, so that a
small file cannot fill the memory by asking for the same thing many times.

## Shape

```blood
pub struct Shape {
    pub positions: Vec<math.Vec3>
    pub normals: Vec<math.Vec3>
    pub tangents: Vec<math.Vec4>
    /// Where each bone of the skin takes the corners that follow it.
    pub matrices: Vec<math.Mat4>
}
```

Room for the corners of a part as they are now, to be used again in every frame.

### Shape.of

```blood
pub fn Shape.of(model: Model, part: u64) -> Shape
```

Room that is large enough for `part` of `model`.

## Actor

```blood
pub struct Actor {
    /// How fast time goes for it. 1 is as fast as it is.
    pub speed: f32 = 1.0
}
```

Where one figure is in its states. Each figure in the world has one of its own, and all of a kind share
the same `States` and `Figure`.

### Actor.new

```blood
pub fn Actor.new(states: States, figure: Figure) -> Actor requires states.fits(figure)
```

Somebody in the first state of each layer. Everything has to be added to `states` before.

```blood
let actor = rubra.model.Actor.new(states, hero.figure)
let pose = hero.figure.rest()
// Once in every frame:
actor.set(speed, 3.2)
if input.is_clicked(.Left) { actor.tell(shot) }
actor.advance(states, seconds)
actor.pose(states, hero.figure, mut pose)
```

### Actor.set

```blood
pub fn Actor.set(mut actor: Actor, number: NumberId, value: f32)
```

Sets a number, and it stays that until it is set again. What is no number is left out. A number that jumps
makes a mixture jump, so give one that changes softly, such as `Gait.speed` or a `rubra.core.Spring`.

### Actor.number

```blood
pub fn Actor.number(actor: Actor, number: NumberId) -> f32
```

What a number was set to last, such as how fast somebody goes whose steps should sound louder then.

### Actor.flag

```blood
pub fn Actor.flag(actor: Actor, flag: FlagId) -> bool
```

What a yes or no was set to last.

### Actor.set_flag

```blood
pub fn Actor.set_flag(mut actor: Actor, flag: FlagId, is_so: bool)
```

Sets a yes or no, and it stays that until it is set again.

### Actor.tell

```blood
pub fn Actor.tell(mut actor: Actor, signal: SignalId)
```

Tells that something has happened. The next `advance` hears it, and one rule of each layer can use it.
When none does it is forgotten, so that no shot comes long after the trigger was pulled.

### Actor.enter

```blood
pub fn Actor.enter(mut actor: Actor, states: States, state: StateId, fade: f32 = 0.0)
```

Goes over to a state whatever the rules say, for somebody who gets up again or for a scene of a film. It
goes on from there by the rules.

### Actor.state

```blood
pub fn Actor.state(actor: Actor, layer: u64 = 0) -> Option<StateId>
```

The state that a layer is in or on its way to, and nothing for a layer without any.

### Actor.share

```blood
pub fn Actor.share(actor: Actor, state: StateId) -> f32
```

How much of a state is seen on its layer, from 0 to 1. This is for what goes along with a state, such as
a hand that lets go of a weapon while it is loaded.

### Actor.is_changing

```blood
pub fn Actor.is_changing(actor: Actor, layer: u64 = 0) -> bool
```

Whether a layer is still on its way from one state to another.

### Actor.seconds

```blood
pub fn Actor.seconds(actor: Actor, layer: u64 = 0) -> f32
```

Seconds since a layer went over to the state that it is in.

### Actor.phase

```blood
pub fn Actor.phase(actor: Actor, layer: u64 = 0) -> f32
```

How far through its movement or its stride a layer is, from 0 to 1.

### Actor.cues

```blood
pub fn Actor.cues(actor: Actor) -> [CueId] from { actor }
```

What the movements told in the last `advance`. Each cue is in here once for each time that it came.

```blood
for cue in actor.cues() {
    if cue == foot_down { mixer.play(step) }
}
```

### Actor.advance

```blood
pub fn Actor.advance(mut actor: Actor, states: States, seconds: f32) requires
    actor.layers.len() == states.layers.len()

```

Lets `seconds` go by, and changes states where a rule says so. A state that ends within a frame ends
right then and not with the frame, so it comes out the same at any frame rate.

### Actor.pose

```blood
pub fn Actor.pose(mut actor: Actor, states: States, figure: Figure, mut pose: Pose) requires
    states.fits(figure) && figure.fits(pose)

```

Stands `pose` the way that all layers want it now, ready to be drawn.

## States

```blood
pub struct States {
}
```

What a kind of figure can do: its states, and the rules between them.

### States.fits

```blood
pub fn States.fits(states: States, figure: Figure) -> bool
```

Whether these states were made for a figure like this one.

### States.new

```blood
pub fn States.new(figure: Figure) -> States
```

No states yet, for the movements of `figure`. There is one layer, number 0, for the whole body.

```blood
let states = rubra.model.States.new(hero.figure)
let speed = states.number()
let standing = states.add(rubra.model.State.of("standing", idle))
let going = states.add(rubra.model.State.of("going", walk))
states.rule(rubra.model.Rule { from: .Some(standing), to: going, when: [.Above(speed, 0.1)] })
states.rule(rubra.model.Rule { from: .Some(going), to: standing, when: [.Below(speed, 0.1)] })
```

### States.number

```blood
pub fn States.number(mut states: States, first: f32 = 0.0) -> NumberId
```

Adds a number for rules and for mixing, and what it is before the game sets it.

### States.flag

```blood
pub fn States.flag(mut states: States, first: bool = false) -> FlagId
```

Adds a yes or no, and what it is before the game sets it.

### States.signal

```blood
pub fn States.signal(mut states: States) -> SignalId requires states.signal_count < MOST_SIGNALS
```

Adds something that happens once. There can be 64 of them.

### States.cue

```blood
pub fn States.cue(mut states: States) -> CueId
```

Adds something that movements can tell the game. `mark` says when they do.

### States.mark

```blood
pub fn States.mark(mut states: States, movement: u64, seconds: f32, cue: CueId)
```

Lets a movement tell a cue so many seconds after its beginning, in every state that shows it. Cues can be
told by many movements, and by one several times, such as once for each foot.

### States.add_layer

```blood
pub fn States.add_layer(mut states: States, move mask: Vec<f32>) -> u64
```

Adds a layer over all others and returns its number. It counts for each node as much as `mask` says, from
0 to 1, see `Figure.mask_below`. It goes through states of its own at the same time.

### States.add

```blood
pub fn States.add(mut states: States, move state: State) -> StateId requires
    state.layer < states.layers.len() && state.speed >= 0.0 && state.shows.len() <= MOST_MIXED

```

Adds a state. The first one of each layer is what it begins with.

### States.rule

```blood
pub fn States.rule(mut states: States, move rule: Rule) requires rule.fade >= 0.0
```

Adds a rule. When several count at once, the one that was added first does.

### States.find

```blood
pub fn States.find(states: States, name: str) -> Option<StateId>
```

The state with this name.

### States.name

```blood
pub fn States.name(states: States, state: StateId) -> str
```

What a state was called when it was added, for a tool that shows it.

## MOST_MIXED

```blood
pub const MOST_MIXED: u64 = 16
```

How many movements one state may mix.

## NumberId

```blood
@derive(Copy, Eq, Show)
pub struct NumberId { priv index: u64 }
```

A number that the game sets, such as how fast somebody goes.

## FlagId

```blood
@derive(Copy, Eq, Show)
pub struct FlagId { priv index: u64 }
```

A yes or no that the game sets, such as whether somebody ducks.

## SignalId

```blood
@derive(Copy, Eq, Show)
pub struct SignalId { priv index: u64 }
```

Something that happens once, such as a shot.

## CueId

```blood
@derive(Copy, Eq, Show)
pub struct CueId { priv index: u64 }
```

Something that a movement tells the game, such as a foot that comes down.

## StateId

```blood
@derive(Copy, Eq, Show)
pub struct StateId { priv index: u64 }
```

A state of `States`.

## Showing

```blood
@derive(Copy)
pub struct Showing {
    /// Its number in `Figure.movements`.
    pub movement: u64
    /// The values of `State.x` and `State.y` at which this movement shows alone.
    pub at: math.Vec2 = math.Vec2.ZERO
    /// Whether it goes as far through its stride as the others, however long each takes. Leave that out for
    /// standing, which has no steps.
    pub is_in_step: bool = true
    /// How far through its stride it is when the others begin theirs, from 0 to 1, for a movement that begins
    /// with the other foot.
    pub shift: f32 = 0.0
}
```

A movement in a state, and for which values it is made.

## State

```blood
pub struct State {
    pub name: str = ""
    /// What it shows. With no movement at all the layers below are seen, or the figure at rest.
    pub shows: Vec<Showing> = []
    /// Which numbers choose between several movements: one for a row of them, or two for a field.
    pub x: Option<NumberId> = .None
    pub y: Option<NumberId> = .None
    /// Whether it goes on and on, such as walking, or is over at the end, such as a shot.
    pub is_repeated: bool = true
    /// How fast its movements go. 1 is as fast as they were made.
    pub speed: f32 = 1.0
    /// A number that says how far through the stride it is, from 0 to 1, in place of the time that goes by.
    /// `rubra.character.Gait.phase` is one, and with that no foot slides.
    pub phase: Option<NumberId> = .None
    /// The layer that it belongs to, see `States.add_layer`.
    pub layer: u64 = 0
}
```

Something that a figure can be in the middle of.

### State.of

```blood
pub fn State.of(name: str, movement: u64) -> State
```

One movement that goes on and on.

### State.once

```blood
pub fn State.once(name: str, movement: u64) -> State
```

One movement that is over at its end.

## When

```blood
@derive(Copy)
pub enum When {
    /// A number is larger than this.
    Above(NumberId, f32)
    /// A number is smaller than this.
    Below(NumberId, f32)
    Is(FlagId)
    IsNot(FlagId)
    /// The game told this since the last `Actor.advance`.
    Told(SignalId)
    /// The state has come to its end. One that is repeated never does.
    Over
    /// No more than so many seconds are left to its end.
    Ending(f32)
    /// It has been in this state for so many seconds.
    After(f32)
}
```

Something that has to be so for a rule.

## Rule

```blood
pub struct Rule {
    /// Only from this state, or without one from any other of the layer. A state gives way to itself only
    /// when it is named here, and one that is over begins again that way.
    pub from: Option<StateId> = .None
    pub to: StateId
    /// All of these have to be so. Without any the rule always counts.
    pub when: Vec<When> = []
    /// Seconds in which it goes over.
    pub fade: f32 = 0.2
    /// Whether the new state begins as far through its stride as the old one was, so that the same foot is
    /// in front.
    pub keeps_step: bool = false
}
```

When one state gives way to another.
