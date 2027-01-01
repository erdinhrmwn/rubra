# rubra.draw

Everything that a game can use. How to use it is on [its page](../../packages/draw/index.md).


## Lens

```blood
@derive(Copy, Eq)
pub enum Lens {
    /// As with an eye: `fov` radians from the lower to the upper edge.
    Wide { fov: f32 }
    /// Without perspective, as in a plan: so many metres from the lower to the upper edge.
    Flat { high: f32 }
}
```

How the world is spread over the screen.

## Eye

```blood
@derive(Copy)
pub struct Eye {
    pub place: math.Vec3 = math.Vec3 { x: 0.0, y: 2.0, z: 5.0 }
    /// What it looks at.
    pub goal: math.Vec3 = math.Vec3.ZERO
    pub up: math.Vec3 = math.Vec3.Y
    /// 60 degrees, as in most games.
    pub lens: Lens = .Wide { fov: 1.047_197_6 }
    pub near: f32 = NEAR
}
```

An eye in the world.

### Eye.to_screen

```blood
pub fn Eye.to_screen(eye: Eye, aspect: f32) -> math.Mat4 requires aspect > 0.0
```

From the world to the screen, for a picture that is `aspect` times as wide as it is high. What is close
gets a depth of 1, and what is endlessly far away 0, as numbers are finest near 0 and that is where they
are needed.

### Eye.dot_of

```blood
pub fn Eye.dot_of(eye: Eye, place: math.Vec3, wide: u64, high: u64) -> Option<math.Vec2>
```

Where a place in the world is in a picture of this size, in dots from the upper left, or nothing when it
is behind the eye, or the picture has no size.

### Eye.ray_through

```blood
pub fn Eye.ray_through(eye: Eye, dot: math.Vec2, wide: u64, high: u64) -> (math.Vec3, math.Vec3)
```

The other way round: from which place and in which direction a dot of the picture is seen, for picking
what the mouse points at.

## FarThing

```blood
@derive(Copy)
pub struct FarThing {
    pub mesh: u64
    pub placing: rubra.core.Placing
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
}
```

A thing of a far group: which of the meshes, where, and its tint.

## FarGroup

```blood
pub struct FarGroup {
    /// How far the surface has moved at most, in metres.
    pub error: f32
    /// How many triangles the things had, and how many the group has.
    pub triangles_of_things: u64
    pub triangles: u64
    /// Whether some material is seen from both sides, so that the group is.
    pub is_two_sided: bool
    /// A ball around all of it.
    pub middle: math.Vec3
    pub radius: f32
}
```

A group that only has to be handed to a `Picture`.

### FarGroup.is_enough

```blood
pub fn FarGroup.is_enough(group: FarGroup, look: rubra.model.Look, is_shown: bool = false) -> bool
```

Whether the group looks the same as its things from here: its error is smaller than a dot. Give as
`is_shown` whether it was shown last, so that nothing flickers at the limit.

## far_mesh

```blood
pub fn far_mesh(
    mesh: rubra.model.Mesh,
    material: rubra.model.Material,
    pictures: [rubra.model.Picture] = [],
) -> rubra.model.Mesh fails { Broken }
```

A mesh with the colour of its material and of the picture on it written into its corners, as a far group
wants it. `pictures` are those that the material names by their numbers.

## far_meshes

```blood
pub fn far_meshes(
    model: rubra.model.Model,
    files: [(str, Vec<u8>)] = [],
) -> Vec<rubra.model.Mesh> fails { Broken }
```

The meshes of all parts of a model at rest, as `far_mesh` makes them, in the space of the model.

## far_group

```blood
pub fn far_group(
    meshes: [rubra.model.Mesh],
    things: [FarThing],
    error: f32,
    is_two_sided: bool = false,
) -> FarGroup requires error >= 0.0
```

Puts many things into one mesh, simpler than all of them by `error` metres at most. It is a plain
function, which takes a while for thousands of things.

`meshes` are what the things are made of, with their colours in the corners, see `far_mesh`.

## FarGroupId

```blood
@derive(Copy, Eq)
pub struct FarGroupId { index: u32, generation: u32 }
```

A far group that was given to a picture with `keep_far_group`, and stays there until `drop_far_group`.

## Picture

```blood
pub struct Picture {
    pub eye: Eye
    pub sunlight: Sun
    pub sky: Sky
    pub fog: Fog
    pub shadows: Shadows
    /// Seconds since the game began, by which stars twinkle and northern lights move.
    pub seconds: f32
    /// The light from everywhere while the sky is plain: from above, and thrown back by the ground.
    pub light_above: rubra.core.Colour
    pub light_below: rubra.core.Colour
    /// How wet and how white what looks up is, from 0 to 1: darker and shinier, or covered with snow.
    /// Materials with `keeps_dry` stay as they are, such as what stands indoors.
    pub wet: f32
    pub white: f32
    /// How closely a mirror shows what stands around it: so many dots from the zenith to the ground. When it
    /// changes, all surroundings have to be caught again.
    pub mirror_dots: u64
}
```

Everything that is seen in a frame.

### Picture.keep_far_group

```blood
pub fn Picture.keep_far_group(mut picture: Picture, move group: FarGroup) -> FarGroupId
```

Keeps a far group, so that it can be drawn in every frame.

```blood
let wood = picture.keep_far_group(rubra.draw.far_group([tree], places, 0.3))
if picture.is_far_enough(wood, rubra.core.Placing {}, was_shown) {
    picture.group(wood, rubra.core.Placing {})
}
```

### Picture.has_far_group

```blood
pub fn Picture.has_far_group(picture: Picture, id: FarGroupId) -> bool
```

Whether a far group is still kept.

### Picture.drop_far_group

```blood
pub fn Picture.drop_far_group(mut picture: Picture, id: FarGroupId) -> bool
```

Forgets a far group with its meshes. Returns whether it was there.

### Picture.group

```blood
pub fn Picture.group(mut picture: Picture, id: FarGroupId, placing: rubra.core.Placing)
```

Draws a far group in this frame.

### Picture.is_far_enough

```blood
pub fn Picture.is_far_enough(
    picture: Picture,
    id: FarGroupId,
    placing: rubra.core.Placing,
    is_shown: bool = false,
    dots_high: f32 = 1080.0,
) -> bool
```

Whether a far group looks the same as its things from where the eye is now, see `FarGroup.is_enough`.
Until then draw the things, and after it the group. Give as `is_shown` what was drawn last.
`dots_high` is how high the picture is in dots.

### Picture.lay_out

```blood
pub fn Picture.lay_out(picture: Picture, mut frame: Frame, wide: u64, high: u64)
```

Lays a picture out that has so many dots.

### Picture.keep_grass

```blood
pub fn Picture.keep_grass(
    mut picture: Picture,
    kind: GrassKind = GrassKind {},
) -> Grass requires kind.height > 0.0 && kind.width > 0.0 && kind.reach > 0.0
```

Keeps grass of a kind. Each frame, draw it with `Grass.draw`.

```blood
let meadow = picture.keep_grass(rubra.draw.GrassKind {})
meadow.draw(mut picture, { x, z => land.height_at(x, z) ?? 0.0 }, { x, z => 1.0 })
```

### Picture.press_grass

```blood
pub fn Picture.press_grass(mut picture: Picture, place: math.Vec3, radius: f32) requires radius > 0.0
```

Presses the grass down around a place, for this frame and about a second after it, such as where somebody
walks or stands. Call it each frame for each of them. It rises again by `Picture.seconds`.

### Picture.begin_hand

```blood
pub fn Picture.begin_hand(
    mut picture: Picture,
    fov: f32 = HAND_FOV,
) requires fov > 0.0 && fov < 3.0 && picture.eye.lens is .Wide { .. }
```

From now on until `end_hand`, everything that is drawn with a mesh or a model is held before the eye. Its
place counts from there: `x` to the right, `y` up, and `-z` ahead, in metres. `fov` is the lens for it
from the lower to the upper edge, in radians, and stays the same when the lens of the world zooms in.

Say first where the eye is. All that is held in a frame has the same lens, that of the last call.

```blood
picture.begin_hand()
picture.model(gun, rubra.core.Placing.at(math.Vec3.new(0.2, -0.2, -0.5)))
picture.end_hand()
```

### Picture.end_hand

```blood
pub fn Picture.end_hand(mut picture: Picture)
```

What comes now lies in the world again.

### Picture.hides_box

```blood
pub fn Picture.hides_box(
    mut picture: Picture,
    box: rubra.model.Extent,
    placing: rubra.core.Placing = rubra.core.Placing {},
)
```

Names a box that nothing is seen through, in this frame, such as the walls of a house. It has to lie
within what is drawn there.

### Picture.hides_terrain

```blood
pub fn Picture.hides_terrain(mut picture: Picture, terrain: Terrain)
```

Names land that hides what is behind its hills, in this frame. Call it once the eye looks from where the
picture is taken: from below the land, or after the eye has moved, it hides nothing.

### Picture.keep_ready

```blood
pub fn Picture.keep_ready(mut picture: Picture, move ready: ReadyImage) -> ImageId
```

Keeps a picture that was made ready.

```blood
let bark = picture.keep_ready(rubra.draw.ready_file(file)?)
```

### Picture.drop_image

```blood
pub fn Picture.drop_image(mut picture: Picture, id: ImageId) -> bool
```

Forgets a picture, so that its memory is free again. Its number is of no use from then on. Materials that
had it go on without it, and a sky of it is plain. Returns whether it was there.

### Picture.has_image

```blood
pub fn Picture.has_image(picture: Picture, id: ImageId) -> bool
```

Whether a picture is still kept.

### Picture.keep_dots

```blood
pub fn Picture.keep_dots(
    mut picture: Picture,
    move dots: Vec<u8>,
    wide: u64,
    high: u64,
) -> ImageId requires wide > 0 && high > 0 && dots.len() == wide * high * 4
```

Keeps a picture of dots, see `ready_dots`.

### Picture.keep_file

```blood
pub fn Picture.keep_file(mut picture: Picture, file: [u8]) -> ImageId fails { Broken }
```

Keeps a picture from the bytes of a file, see `ready_file`.

```blood
let bark = picture.keep_file(std.sys.Fs.read("bark.ktx2")?)?
let trunk = picture.keep_material(rubra.model.Material { colour_picture: .Some(use) }, [bark])
```

### Picture.keep_packed

```blood
pub fn Picture.keep_packed(
    mut picture: Picture,
    move packed: rubra.model.PackedPicture,
) -> ImageId fails { Broken }
```

Keeps a picture that is packed, see `ready_packed`.

### Picture.kept_images

```blood
pub fn Picture.kept_images(picture: Picture) -> [KeptImage] from { picture }
```

All pictures that are kept, for the package that draws.

### Picture.needs_image

```blood
pub fn Picture.needs_image(picture: Picture, mark: u64) -> bool
```

Whether any picture that is kept looks like this, for a card that wants to know what it may let go of.

### Picture.lamp

```blood
pub fn Picture.lamp(mut picture: Picture, lamp: Lamp) requires lamp.reach > 0.0 && lamp.strength >= 0.0
```

Lights a lamp in this frame. One whose place or strength is no number, or endless, is left out.

### Picture.line

```blood
pub fn Picture.line(
    mut picture: Picture,
    from: math.Vec3,
    to: math.Vec3,
    colour: rubra.core.Colour,
    pen: Pen = Pen {},
) requires pen.dots_high > 0.0
```

Draws a line from `from` to `to` in this frame. One without length, or which points right at the eye, is
not seen.

```blood
picture.line(gun, target, rubra.core.Colour.RED)
```

### Picture.ray

```blood
pub fn Picture.ray(
    mut picture: Picture,
    from: math.Vec3,
    way: math.Vec3,
    length: f32,
    colour: rubra.core.Colour,
    pen: Pen = Pen {},
) requires pen.dots_high > 0.0
```

Draws a line of `length` metres from a place along a way of any length.

### Picture.grid

```blood
pub fn Picture.grid(
    mut picture: Picture,
    at: math.Vec3,
    squares: u64,
    size: f32,
    colour: rubra.core.Colour,
    pen: Pen = Pen {},
) requires pen.dots_high > 0.0
```

Draws a level grid around `at`, with so many squares of `size` metres each way.

### Picture.lines

```blood
pub fn Picture.lines(
    mut picture: Picture,
    ends: [(math.Vec3, math.Vec3)],
    colour: rubra.core.Colour,
    placing: rubra.core.Placing = rubra.core.Placing.SAME,
    pen: Pen = Pen {},
) requires pen.dots_high > 0.0
```

Draws many lines at once, each from its first place to its second, as seen from `placing`. With `edges_of`
these are the edges of a mesh.

### Picture.outline_box

```blood
pub fn Picture.outline_box(
    mut picture: Picture,
    box: rubra.model.Extent,
    colour: rubra.core.Colour,
    placing: rubra.core.Placing = rubra.core.Placing.SAME,
    pen: Pen = Pen {},
) requires pen.dots_high > 0.0
```

Draws the twelve edges of a box along the axes, such as `mesh.extent()`, or of one that is turned and
moved by a placing.

### Picture.outline_ball

```blood
pub fn Picture.outline_ball(
    mut picture: Picture,
    at: math.Vec3,
    radius: f32,
    colour: rubra.core.Colour,
    pen: Pen = Pen {},
) requires pen.dots_high > 0.0
```

Draws three circles around a ball, one across each axis. For more of them, `edges_of` a `ball_mesh` with
as many sides as the game wants.

### Picture.square

```blood
pub fn Picture.square(
    mut picture: Picture,
    at: math.Vec3,
    right: math.Vec3,
    up: math.Vec3,
    colour: rubra.core.Colour,
    material: MaterialId = UNLIT,
) requires material.index.to_u64() < picture.materials.len()
```

Draws a square in this frame, or anything with two sides: around `at`, with `right` as its whole width and
`up` as its whole height. The picture of its material lies on it upright. It costs little, so there can be
ten thousands of them.

### Picture.lit_square

```blood
pub fn Picture.lit_square(
    mut picture: Picture,
    at: math.Vec3,
    right: math.Vec3,
    up: math.Vec3,
    light: math.Vec4,
    material: MaterialId = UNLIT,
) requires material.index.to_u64() < picture.materials.len()
```

The same with an amount of light in place of a colour, which may be brighter than white.

### Picture.sprite

```blood
pub fn Picture.sprite(
    mut picture: Picture,
    at: math.Vec3,
    size: f32,
    colour: rubra.core.Colour,
    material: MaterialId = UNLIT,
    turn: f32 = 0.0,
) requires material.index.to_u64() < picture.materials.len()
```

Draws a picture that faces the eye, with sides of `size` metres and turned by `turn` radians.

### Picture.sides_to_eye

```blood
pub fn Picture.sides_to_eye(picture: Picture) -> (math.Vec3, math.Vec3)
```

To the right and up as the eye sees it, each one metre long. Work it out once for many sprites.

### Picture.loose

```blood
pub fn Picture.loose(
    mut picture: Picture,
    corners: [LooseCorner],
    triangles: [u32],
    material: MaterialId = UNLIT,
) requires material.index.to_u64() < picture.materials.len() && triangles.len() % 3 == 0
```

Draws loose triangles in this frame. Each three numbers of `triangles` are corners, against the clock as
seen from outside. With a material that is seen through, a shape is sorted by its middle and not by its
triangles. A shape that names a corner which is not there is left out.

### Picture.kept_loose_corners

```blood
pub fn Picture.kept_loose_corners(picture: Picture) -> [f32] from { picture }
```

The corners of all loose shapes, `NUMBERS_OF_LOOSE_CORNER` for each, for the package that draws.

### Picture.kept_loose_triangles

```blood
pub fn Picture.kept_loose_triangles(picture: Picture) -> [u32] from { picture }
```

The triangles of all loose shapes, for the package that draws.

### Picture.keep_material

```blood
pub fn Picture.keep_material(
    mut picture: Picture,
    material: rubra.model.Material,
    images: [ImageId] = [],
    extras: Extras = Extras {},
) -> MaterialId
```

Keeps a material, so that many things can be made of it.

```blood
let steel = picture.keep_material(rubra.model.Material { metal: 1.0, roughness: 0.3 })
picture.mesh(sword, placing, rubra.core.Colour.WHITE, steel)

```
`images` are the pictures that the material names by their numbers, and `extras` how it is mixed with what
is behind it, or a shader of the game.

### Picture.drop_material

```blood
pub fn Picture.drop_material(mut picture: Picture, id: MaterialId) -> bool
```

Forgets a material. Its number is of no use from then on: what is still drawn with it looks as with
`UNLIT`. Its pictures and its shader stay, as others may have them too. Returns whether it was there, and
`PLAIN`, `UNLIT` and `SHINING` never go.

### Picture.has_material

```blood
pub fn Picture.has_material(picture: Picture, id: MaterialId) -> bool
```

Whether a material is still kept.

### Picture.kept_materials

```blood
pub fn Picture.kept_materials(picture: Picture) -> [KeptMaterial] from { picture }
```

All materials that are kept, for the package that draws.

### Picture.keep_ready_model

```blood
pub fn Picture.keep_ready_model(mut picture: Picture, move ready: ReadyModel) -> ModelId
```

Keeps a model that was made ready, so that any number of figures can be drawn with it.

### Picture.drop_model

```blood
pub fn Picture.drop_model(mut picture: Picture, id: ModelId) -> bool
```

Forgets a model with its meshes, materials and pictures. Its number is of no use from then on, and drawing
it shows nothing. Returns whether it was there.

### Picture.has_model

```blood
pub fn Picture.has_model(picture: Picture, id: ModelId) -> bool
```

Whether a model is still kept.

### Picture.keep_model

```blood
pub fn Picture.keep_model(
    mut picture: Picture,
    model: rubra.model.Model,
    simpler: [f32] = [],
    files: [(str, Vec<u8>)] = [],
) -> ModelId fails { Broken }
```

Keeps a model with all its materials and pictures. What it asks for is that of `ready_model`. It takes a
while, so do it while a game loads, or let a helper make the model ready.

```blood
let hero = picture.keep_model(model, [0.4, 0.1])?
// In every frame:
player.pose(model.figure, mut pose)
picture.figure(hero, pose, placing)
```

### Picture.model

```blood
pub fn Picture.model(
    mut picture: Picture,
    id: ModelId,
    placing: rubra.core.Placing,
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
    level: u64 = 0,
) requires id.index.to_u64() < picture.models.len()
```

Draws a model in this frame as it stands at rest. `colour` tints all of it.

### Picture.fits

```blood
pub fn Picture.fits(picture: Picture, id: ModelId, pose: rubra.model.Pose) -> bool
```

Whether a pose belongs to a model, as `Picture.figure` wants it. It does not when the file of the model
was missing or is another one by now, and the figure was read elsewhere. Then `Picture.model` still draws
it.

### Picture.figure

```blood
pub fn Picture.figure(
    mut picture: Picture,
    id: ModelId,
    pose: rubra.model.Pose,
    placing: rubra.core.Placing,
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
    level: u64 = 0,
) requires
    !picture.has_model(id)
    || pose.in_model.len() == picture.models[id.index.to_u64()].rest.len()
    && pose.shapes.len() == picture.models[id.index.to_u64()].shapes.len()

```

Draws a model in this frame in a pose. Each figure may have a pose of its own, and all of them are still
drawn at once. The pose has to be one of this model, see `rubra.model.Player.pose`.

`level` is the version that `level_for` chose, or 0 for the full one. Of a model that was dropped nothing
is seen.

### Picture.level_for

```blood
pub fn Picture.level_for(
    picture: Picture,
    id: ModelId,
    placing: rubra.core.Placing,
    before: u64 = 0,
    dots_high: f32 = 1080.0,
) -> u64 requires id.index.to_u64() < picture.models.len()
```

Which version of a model is good enough where it stands, for the eye as it is now: the simplest whose
mistakes are smaller than a dot. Give the one that was shown last as `before`, so that nothing flickers
between two of them.

```blood
guard.level = picture.level_for(hero, guard.placing, guard.level)

```
`dots_high` is how high the picture is in dots.

### Picture.levels_of

```blood
pub fn Picture.levels_of(
    picture: Picture,
    id: ModelId,
) -> u64 requires id.index.to_u64() < picture.models.len()
```

How many versions of a model there are. There may be fewer than were asked for, see
`rubra.model.make_levels`.

### Picture.particles

```blood
pub fn Picture.particles(
    mut picture: Picture,
    particles: Particles,
    material: MaterialId = UNLIT,
) requires material.index.to_u64() < picture.materials.len()
```

Draws particles in this frame, each as a square that faces the eye. `SHINING` suits sparks and flames, and
smoke wants a material with a soft picture.

### Picture.new

```blood
pub fn Picture.new() -> Picture
```

An empty picture. Keep it from frame to frame, as it holds the meshes.

### Picture.clear

```blood
pub fn Picture.clear(mut picture: Picture)
```

Takes everything out that was put in for the last frame. Meshes, the eye and the light stay.

### Picture.look

```blood
pub fn Picture.look(mut picture: Picture, place: math.Vec3, goal: math.Vec3)
```

Looks from `place` at `goal`.

### Picture.sun

```blood
pub fn Picture.sun(
    mut picture: Picture,
    way: math.Vec3,
    colour: rubra.core.Colour = rubra.core.Colour { r: 255, g: 246, b: 230 },
    strength: f32 = 1.0,
) requires strength >= 0.0
```

Lets the sun shine this way.

### Picture.keep

```blood
pub fn Picture.keep(mut picture: Picture, mesh: rubra.model.Mesh) -> MeshId
```

Keeps a mesh, so that it can be drawn in every frame without being handed over again.

```blood
let rock = picture.keep(model.meshes[0])
picture.mesh(rock, rubra.core.Placing.at(place))
```

### Picture.keep_versions

```blood
pub fn Picture.keep_versions(mut picture: Picture, mesh: rubra.model.Mesh, simpler: [Vec<u32>]) -> MeshId
```

The same with simpler versions of the mesh for far away, from `rubra.model.make_levels`: for each the
triangles that are left. `level` says which of them is drawn, and 0 is the mesh itself.

### Picture.change

```blood
pub fn Picture.change(mut picture: Picture, id: MeshId, mesh: rubra.model.Mesh) -> bool
```

Puts another mesh in the place of one that is kept, such as water that moves. Returns whether it was
there.

### Picture.drop

```blood
pub fn Picture.drop(mut picture: Picture, id: MeshId) -> bool
```

Forgets a mesh. Its number is of no use from then on. Returns whether it was there.

### Picture.has

```blood
pub fn Picture.has(picture: Picture, id: MeshId) -> bool
```

Whether a mesh is still kept.

### Picture.mark

```blood
pub fn Picture.mark(picture: Picture, id: MeshId) -> Option<u64>
```

A number that is the same for all meshes that look the same, or nothing when it is not kept. With it one
can tell that a picture is not another one with a mesh in the same place.

### Picture.mesh

```blood
pub fn Picture.mesh(
    mut picture: Picture,
    id: MeshId,
    placing: rubra.core.Placing,
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
    material: MaterialId = PLAIN,
) -> bool requires material.index.to_u64() < picture.materials.len()
```

Draws a kept mesh in this frame, as often as it is called. Those with the same mesh are drawn at once by
themselves. Returns whether the mesh is there.

### Picture.placed

```blood
pub fn Picture.placed(
    mut picture: Picture,
    id: MeshId,
    placing: math.Mat4,
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
    material: MaterialId = PLAIN,
    level: u64 = 0,
) -> bool requires material.index.to_u64() < picture.materials.len()
```

The same for something that is placed by a matrix, as the parts of a model are, or that is far away and
shown in a simpler version, see `keep_versions`.

### Picture.cube

```blood
pub fn Picture.cube(
    mut picture: Picture,
    at: math.Vec3,
    size: f32,
    colour: rubra.core.Colour,
    material: MaterialId = PLAIN,
) requires material.index.to_u64() < picture.materials.len()
```

A cube with sides of `size` metres.

### Picture.plane

```blood
pub fn Picture.plane(
    mut picture: Picture,
    at: math.Vec3,
    size: f32,
    colour: rubra.core.Colour,
    material: MaterialId = PLAIN,
) requires material.index.to_u64() < picture.materials.len()
```

Level ground with sides of `size` metres.

### Picture.ball

```blood
pub fn Picture.ball(
    mut picture: Picture,
    at: math.Vec3,
    radius: f32,
    colour: rubra.core.Colour,
    material: MaterialId = PLAIN,
) requires material.index.to_u64() < picture.materials.len()
```

A ball.

### Picture.pillar

```blood
pub fn Picture.pillar(
    mut picture: Picture,
    at: math.Vec3,
    radius: f32,
    height: f32,
    colour: rubra.core.Colour,
    material: MaterialId = PLAIN,
) requires material.index.to_u64() < picture.materials.len()
```

An upright pillar.

### Picture.kept

```blood
pub fn Picture.kept(picture: Picture) -> [KeptMesh] from { picture }
```

All meshes, for the package that draws.

### Picture.kept_change

```blood
pub fn Picture.kept_change(picture: Picture) -> u64
```

A number that grows whenever a mesh, a material or a shader is kept, so that the package that draws can
tell whether there is something new to make ready.

### Picture.keep_water

```blood
pub fn Picture.keep_water(
    mut picture: Picture,
    water: Water = Water {},
) -> MaterialId requires water.clear > 0.0 && water.length > 0.0 && water.height >= 0.0 && water.foam >= 0.0
```

Keeps water as a material.

### Picture.keep_leaves

```blood
pub fn Picture.keep_leaves(
    mut picture: Picture,
    material: rubra.model.Material,
    images: [ImageId] = [],
    wind: Wind = Wind {},
) -> MaterialId
```

Keeps a material for something that stands on the ground at the height 0 of its mesh and bends in the
wind, the more the higher it is. Its shadow moves with it.

### Picture.keep_rock

```blood
pub fn Picture.keep_rock(
    mut picture: Picture,
    rock: Rock = Rock {},
) -> MaterialId requires rock.thickness > 0.0
```

Keeps rock as a material. Its layers go through everything that is made of it, as they lie in the world
and not on a mesh, so parts of a cliff fit together.

### Picture.bones_of

```blood
pub fn Picture.bones_of(picture: Picture, id: MeshId) -> u64
```

How many bones a kept mesh follows: as many matrices belong into `bent`. 0 for a stiff one.

### Picture.bent

```blood
pub fn Picture.bent(
    mut picture: Picture,
    id: MeshId,
    placing: math.Mat4,
    bones: [math.Mat4],
    shapes: [f32] = [],
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
    material: MaterialId = PLAIN,
    level: u64 = 0,
) -> bool requires material.index.to_u64() < picture.materials.len()
```

Draws a kept mesh in this frame in a pose of its own. Many with the same mesh are still drawn at once.

`bones` takes the corners from where they are at rest to where the bones are now, one for each bone, see
`Figure.bone_matrices`. `shapes` says how strongly each shape of the mesh shows. What is missing in either
stays as it is at rest. Returns whether the mesh is there.

### Picture.kept_poses

```blood
pub fn Picture.kept_poses(picture: Picture) -> [f32] from { picture }
```

All poses of this frame one after the other, for the package that draws. `Batch.poses` says where that of
each thing begins, in fours.

### Picture.colour_behind

```blood
pub fn Picture.colour_behind(picture: Picture) -> rubra.core.Colour
```

The colour that is there before anything is drawn: that of a plain sky, and black below any other.

### Picture.light_behind

```blood
pub fn Picture.light_behind(picture: Picture, has_holes: bool) -> math.Vec4
```

The light that a picture is cleared with before anything is drawn. Only one with holes, which goes into a
target, can be seen through where nothing is.

### Picture.keep_shader

```blood
pub fn Picture.keep_shader(mut picture: Picture, source: str) -> ShaderId fails { rubra.shader.Mistake }
```

Keeps a shader in WGSL for materials. It has one of these functions, or both:

```blood
// Moves a corner in the world, for the eye and for shadows alike.
fn moved(corner: Moved) -> Moved { .. }
// Changes what a dot of the surface is like, before light falls on it.
fn painted(seen: Seen, own: Surface) -> Surface { .. }

```
The pictures of the material are there as `colour_image` with `colour_sampler`, and likewise `surface`,
`bumps`, `shade` and `glow`. The rare ones, `reflection_image`, `reflection_colour_image`, `coat_image`,
`coat_roughness_image` and `coat_bumps_image`, go with `colour_sampler` as well. `material.values` has
the numbers of the game, and `seconds()` the time. `cloudy(place)` is something between 0 and 1 that
changes slowly from place to place, `sky_in(way, rough)` what the sky looks like that way, and
`depth_behind(seen)` how many metres from the eye the solid things behind a dot are, for something that is
seen through. A mistake is told with its line in `source`.

### Picture.drop_shader

```blood
pub fn Picture.drop_shader(mut picture: Picture, id: ShaderId) -> bool
```

Forgets a shader of the game. Materials that had it go on without it. When the same text was kept several
times, it goes with the last of them. Returns whether it was there.

### Picture.has_shader

```blood
pub fn Picture.has_shader(picture: Picture, id: ShaderId) -> bool
```

Whether a shader is still kept.

### Picture.set_values

```blood
pub fn Picture.set_values(
    mut picture: Picture,
    material: MaterialId,
    values: [math.Vec4; 4],
) requires material.index.to_u64() < picture.materials.len()
```

Changes the numbers that a material has for the shader of the game.

### Picture.kept_shaders

```blood
pub fn Picture.kept_shaders(picture: Picture) -> [KeptShader] from { picture }
```

All shaders of the game, for the package that draws.

### Picture.needs_shader

```blood
pub fn Picture.needs_shader(picture: Picture, mark: u64) -> bool
```

Whether this shader is still kept, for a card that wants to know what it may let go of.

### Picture.keep_surroundings

```blood
pub fn Picture.keep_surroundings(mut picture: Picture, room: Surroundings) -> Option<SurroundingsId>
```

Keeps a room that shows what is around a place in it. Nothing is seen of that until the window or the card
has caught it. Where rooms lie in each other, the one that was kept first shows most. Nothing comes back
when there are `MOST_SURROUNDINGS` already, or the room has no size.

```blood
let hall = picture.keep_surroundings(Surroundings { at: middle, low: corner, high: ceiling })
// Once all things are in the picture, but for the mirrors themselves:
window.catch(hall)?
```

### Picture.drop_surroundings

```blood
pub fn Picture.drop_surroundings(mut picture: Picture, id: SurroundingsId) -> bool
```

Forgets a room. Things in it show the sky again. Returns whether it was there.

### Picture.has_surroundings

```blood
pub fn Picture.has_surroundings(picture: Picture, id: SurroundingsId) -> bool
```

Whether a room is still kept.

### Picture.look_around

```blood
pub fn Picture.look_around(mut picture: Picture, id: SurroundingsId, side: u64) requires side < 6
```

Lets a picture be seen from the middle of a room to one of its six sides, with nothing where the sky would
be. It is for the package that draws. `end_catching` puts back what `begin_catching` gave.

### Picture.begin_catching

```blood
pub fn Picture.begin_catching(mut picture: Picture) -> Eye
```

Begins to catch a room, and gives the eye as it was.

### Picture.end_catching

```blood
pub fn Picture.end_catching(
    mut picture: Picture,
    id: SurroundingsId,
    before: Eye,
    went_well: bool,
    is_new: bool = false,
)
```

Ends it. From now on things in the room show what was caught, if it `went_well`. `is_new` says that the
pictures of all other rooms are gone, as they were of another size or of another card.

### Picture.trail

```blood
pub fn Picture.trail(
    mut picture: Picture,
    mut trail: Trail,
    material: MaterialId = UNLIT,
) requires material.index.to_u64() < picture.materials.len()
```

Draws a trail in this frame, as a ribbon that turns its flat side to the eye. `uv.x` goes from 0 at the
thing to 1 at the end of its life, and `uv.y` from one edge to the other. The material has to be seen from
both sides, as `UNLIT` and `SHINING` are.

## Order

```blood
@derive(Copy)
pub struct Order {
    /// The place of the mesh in `Picture.kept`, or nothing for a loose shape.
    pub mesh: Option<u64>
    /// The place in `Picture.kept_materials`.
    pub material: u64
    /// Which version of the mesh, by its place in `KeptMesh.levels`.
    pub level: u64
    /// The first of them in the list of things, and how many there are. For a loose shape these are places in
    /// `Picture.kept_loose_triangles`.
    pub first: u64
    pub count: u64
}
```

Things that are drawn at once, as they have the same mesh and the same material, or a loose shape.

## Batch

```blood
pub struct Batch {
    pub things: Vec<f32>
    /// Where in `Picture.kept_poses` the pose of each thing begins, in fours. Things that do not bend have a
    /// 0.
    pub poses: Vec<u32>
    pub orders: Vec<Order>
}
```

Things as they lie on the card, and the orders for them.

## Frame

```blood
pub struct Frame {
    /// The numbers of `Globals`, `Lamp` and the cells in the shader.
    pub globals: Vec<f32>
    pub lamps: Vec<f32>
    pub cells: Vec<u32>
    /// What the eye sees, and what throws a shadow in each layer.
    pub solids: Batch
    /// What is seen through or shines, in the order in which it has to be drawn.
    pub see_through: Batch
    /// Whether a shader wants to know how far away the solid things are.
    pub needs_depth: bool
    /// What the sun and the lamps see of what throws shadows, layer after layer. Only the first
    /// `count_of_views` are of this picture.
    pub views: Vec<ShadowView>
    pub count_of_views: u64
    /// Dots along each side of a layer, or 0 when there are no shadows, and how many layers there are.
    pub shadow_dots: u64
    pub shadow_layers: u64
    /// Whether the sky has to be drawn, and is not only one colour.
    pub has_sky: bool
    /// No lamp throws a shadow, nothing is wet or white, and the sky is one colour. A shader without all of
    /// that gives the same picture, sooner.
    pub is_plain: bool
    /// The picture of the sky, if it is one.
    pub sky: Option<ImageId>
    /// How many things are not drawn for the eye, as they are behind what hides.
    pub left_out: u64
}
```

A picture that is laid out for the card. Keep it from frame to frame, so that its room is used again.

### Frame.new

```blood
pub fn Frame.new() -> Frame
```

Room for a picture.

## GrassKind

```blood
@derive(Copy)
pub struct GrassKind {
    /// How high its blades are on average, and how wide at the ground, in metres.
    pub height: f32 = 0.4
    pub width: f32 = 0.035
    /// How many blades stand on a square metre near the eye.
    pub blades: u64 = 24
    /// Its colour at the ground and at the tips.
    pub below: rubra.core.Colour = rubra.core.Colour { r: 46, g: 82, b: 30 }
    pub above: rubra.core.Colour = rubra.core.Colour { r: 138, g: 176, b: 66 }
    pub wind: Wind = Wind {}
    /// How far from the eye there is grass, in metres, and at most 1,000.
    pub reach: f32 = 40.0
}
```

What grass looks like.

## Grass

```blood
pub struct Grass {
}
```

Grass that was given to a picture with `keep_grass`.

### Grass.leave

```blood
pub fn Grass.leave(move grass: Grass, mut picture: Picture)
```

Lets go of what the picture keeps of the grass.

### Grass.forget

```blood
pub fn Grass.forget(mut grass: Grass)
```

Forgets what was asked about the land, such as after it has changed.

### Grass.draw

```blood
pub fn Grass.draw(
    mut grass: Grass,
    mut picture: Picture,
    height_at: (f32, f32) -> f32,
    where_it_grows: (f32, f32) -> f32,
)
```

Draws the grass around the eye in this frame.

`height_at` says how high the land is, and `where_it_grows` from 0 to 1 how thickly grass stands there.
Both are asked once when a patch comes near and then kept, see `forget`.

## hiding_box

```blood
pub fn hiding_box(mesh: rubra.model.Mesh) -> Option<rubra.model.Extent>
```

The largest box that hides as much as a mesh does: its own box, when the mesh is closed and fills it, such
as a wall or a crate. Others have none.

## ImageId

```blood
@derive(Copy, Eq)
pub struct ImageId { index: u32, generation: u32 }
```

A picture for materials or for the sky, which was given to a `Picture` with `keep_dots`, `keep_file` or
`keep_packed`, and stays there until `drop_image`.

### ImageId.number

```blood
pub fn ImageId.number(id: ImageId) -> u64
```

The place of a picture among those that are kept.

## KeptImage

```blood
pub struct KeptImage {
    pub wide: u64
    pub high: u64
    /// Its dots or blocks from the upper left, with all sizes that it came with. Whether its numbers are for
    /// the eye does not follow from it, but from what the picture is used for.
    pub packed: rubra.model.PackedPicture
    /// Two with the same number look the same.
    pub mark: u64
}
```

A picture as it lies on the card.

### KeptImage.needs_sizes

```blood
pub fn KeptImage.needs_sizes(kept: KeptImage) -> bool
```

Whether whoever draws a picture has to make its smaller sizes. That is so for plain dots that came in one
size.

### KeptImage.unpacked

```blood
pub fn KeptImage.unpacked(kept: KeptImage, is_for_eyes: bool) -> rubra.model.PackedPicture
```

The picture in plain dots with all sizes that it came with, for the CPU and for cards that do not take its
form. `is_for_eyes` says what it is used for, as blocks may be rounded in another way then.

## Broken

```blood
pub struct Broken { pub why: str }
```

Why a file cannot be used.

## ReadyImage

```blood
pub struct ReadyImage { priv kept: KeptImage }
```

A picture that only has to be handed to a `Picture`. All that takes long is done, so a helper can make it
beside the game, see `rubra.core.with_helper`.

## ready_dots

```blood
pub fn ready_dots(
    move dots: Vec<u8>,
    wide: u64,
    high: u64,
) -> ReadyImage requires wide > 0 && high > 0 && dots.len() == wide * high * 4
```

Makes a picture of `wide` by `high` dots ready, with red, green, blue and how solid it is for each, from
the upper left.

## ready_file

```blood
pub fn ready_file(file: [u8]) -> ReadyImage fails { Broken }
```

Makes a picture ready from a PNG, JPEG, WebP or KTX2 file, by how it begins. One in KTX2 stays packed on a
card that takes its form, which needs a quarter of the memory, and it brings its smaller sizes with it.

## ready_packed

```blood
pub fn ready_packed(move packed: rubra.model.PackedPicture) -> ReadyImage fails { Broken }
```

Makes a picture ready that was read with `rubra.model.read_packed_picture`, with all sizes that it has.
One of blocks with a single size is only seen in that one, so it flickers far away. When its first row is
the lowest one it is turned round, and unpacked where that cannot be done otherwise.

## ShadowView

```blood
pub struct ShadowView {
    /// Which layer it goes to, and which square of it.
    pub layer: u64
    pub left: u64
    pub top: u64
    pub dots: u64
    /// The matrix that takes a place to the whole layer.
    pub matrix: Vec<f32>
    pub things: Batch
}
```

One look at everything that throws a shadow: from the sun for one of its layers, or from a lamp into a
tile.

## MOST_LAMPS

```blood
pub const MOST_LAMPS: u64 = 128
```

So many lamps can shine in one picture. Of more, those closest to the eye do.

## Lamp

```blood
@derive(Copy)
pub struct Lamp {
    pub at: math.Vec3
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
    /// How brightly it lights something white that is one metre away.
    pub strength: f32 = 5.0
    pub reach: f32 = 10.0
    /// A lamp that shines everywhere, or only in a cone.
    pub cone: Option<Cone> = .None
    /// Whether things in its light throw shadows. `Picture.shadows` says how many lamps may at once.
    pub throws_shadow: bool = false
}
```

A light at a place. It gets weaker with the square of the distance, and ends at `reach`.

## Cone

```blood
@derive(Copy)
pub struct Cone { pub way: math.Vec3, pub inner: f32 = 0.3, pub outer: f32 = 0.45 }
```

The way in which a spot light shines. It is at full strength up to `inner` radians from the middle, and
ends at `outer`.

## GLOBALS_AT

```blood
pub const GLOBALS_AT: u64 = 0
```

Where the shaders expect the numbers of `Frame.globals`. Lists and samplers count apart from pictures.

## LAMPS_AT

```blood
pub const LAMPS_AT: u64 = 1
```

Where they expect `Frame.lamps`.

## CELLS_AT

```blood
pub const CELLS_AT: u64 = 2
```

Where they expect `Frame.cells`.

## MATERIAL_AT

```blood
pub const MATERIAL_AT: u64 = 3
```

Where they expect `KeptMaterial.numbers`.

## LAYER_AT

```blood
pub const LAYER_AT: u64 = 4
```

Where the shader for shadows expects one of `Frame.layers`.

## SHADOW_SAMPLER_AT

```blood
pub const SHADOW_SAMPLER_AT: u64 = 5
```

The sampler that compares depths of shadows.

## SAMPLERS_AT

```blood
pub const SAMPLERS_AT: u64 = 6
```

The samplers for the pictures of a material, one after the other.

## SKY_SAMPLER_AT

```blood
pub const SKY_SAMPLER_AT: u64 = 11
```

The sampler for the picture of the sky.

## RICH_CORNERS_AT

```blood
pub const RICH_CORNERS_AT: u64 = 12
```

What bends meshes: `RichCorners.corners` and `RichCorners.changes` of the mesh, all poses of the picture,
and where among them that of each thing is.

## CHANGES_AT

```blood
pub const CHANGES_AT: u64 = 13
```

Where the shaders expect `RichCorners.changes`.

## POSES_AT

```blood
pub const POSES_AT: u64 = 14
```

Where they expect `Picture.kept_poses`.

## POSE_OF_AT

```blood
pub const POSE_OF_AT: u64 = 15
```

Where they expect `Batch.poses`.

## SHADOWS_AT

```blood
pub const SHADOWS_AT: u64 = 16
```

The layers of shadows.

## IMAGES_AT

```blood
pub const IMAGES_AT: u64 = 17
```

The pictures of a material, one after the other.

## SKY_AT

```blood
pub const SKY_AT: u64 = 22
```

The picture of the sky.

## SOLID_DEPTH_AT

```blood
pub const SOLID_DEPTH_AT: u64 = 23
```

How far away the solid things are, for shaders that ask for it.

## MORE_IMAGES_AT

```blood
pub const MORE_IMAGES_AT: u64 = 24
```

The rare pictures of a material, one after the other: reflection, its colour, coat, its roughness and its
bumps.

## solid_shader

```blood
pub fn solid_shader(
    pictures_used: PicturesUsed,
    piece: str = "",
    is_rich: bool = false,
    is_solid: bool = false,
    is_plain: bool = false,
) -> str
```

The shader for things: `see` and `paint`. `piece` is the shader of a game, or nothing. A mesh with bones,
other shapes, a second place in pictures or colours at its corners is rich.

## shadow_shader

```blood
pub fn shadow_shader(piece: str = "", is_rich: bool = false) -> str
```

The shader for the shadows of the sun, which has only corners: `see_from_sun`.

## sky_shader

```blood
pub fn sky_shader() -> str
```

The shader for the sky: `see_sky` and `paint_sky`.

## Width

```blood
@derive(Copy)
pub enum Width {
    /// In dots of the screen, so that it looks the same from close by and from far away.
    Dots(f32)
    /// In metres in the world, so that it gets thinner the further away it is.
    Metres(f32)
}
```

How wide a line is.

## Pen

```blood
@derive(Copy)
pub struct Pen {
    pub width: Width = .Dots(2.0)
    /// How high the picture is, by which a width in dots is found.
    pub dots_high: f32 = 1080.0
    /// Its colour is mixed with that of the line. One that is not hidden by what is in front shines through
    /// walls.
    pub material: MaterialId = UNLIT
}
```

How lines are drawn.

## edges_of

```blood
pub fn edges_of(mesh: rubra.model.Mesh) -> Vec<(math.Vec3, math.Vec3)>
```

Every edge of a mesh once, for `Picture.lines`. Work it out once and keep it. Corners at exactly the same
place count as one, as a mesh has several of them wherever its normals or its pictures have a seam.
Triangles of a broken file that name corners which are not there are left out.

## NUMBERS_OF_LOOSE_CORNER

```blood
pub const NUMBERS_OF_LOOSE_CORNER: u64 = 12
```

How many numbers lie on the card for a loose corner: those of any corner, and a colour.

## LooseCorner

```blood
@derive(Copy)
pub struct LooseCorner {
    pub place: math.Vec3
    pub normal: math.Vec3 = math.Vec3.Y
    pub uv: math.Vec2 = math.Vec2.ZERO
    /// Amounts of light, and how solid it is, as `Colour.to_light` gives them.
    pub light: math.Vec4 = math.Vec4.ONE
}
```

A corner of a loose shape, in the world.

## Mark

```blood
@derive(Copy)
pub struct Mark {
    /// Its middle, on the surface.
    pub place: math.Vec3
    /// Which way the surface looks, of any length.
    pub normal: math.Vec3 = math.Vec3.Y
    /// How wide and how high it is, in metres.
    pub size: math.Vec2 = math.Vec2.ONE
    /// By how much it is turned against the clock, as seen from in front of it. Without that its upper side
    /// is towards the sky, or on the ground to the north, which is against `z`.
    pub turn: f32 = 0.0
    /// It tints the picture of the material. What was hit can say it.
    pub colour: rubra.core.Colour = rubra.core.Colour.BLACK
    /// After so many seconds it is gone. It may be endless.
    pub lifetime: f32 = 20.0
    /// So many seconds before its end it begins to fade.
    pub fading: f32 = 3.0
    /// How many seconds it has been there.
    pub age: f32 = 0.0
}
```

A mark on something.

```blood
holes.add(rubra.draw.Mark { place: hit.place, normal: hit.normal, size: math.Vec2.splat(0.1) })
```

### Mark.strength

```blood
pub fn Mark.strength(mark: Mark) -> f32
```

How much of a mark is still seen, from 1 down to 0 at its end.

## Marks

```blood
pub struct Marks {
}
```

Up to so many marks with the same material. A game has one of these for each kind of mark, and one for the
ground and one for walls.

### Marks.new

```blood
pub fn Marks.new(capacity: u64 = 256) -> Marks requires capacity > 0
```

Room for `capacity` marks.

### Marks.add

```blood
pub fn Marks.add(mut marks: Marks, mark: Mark) requires
    mark.size.x > 0.0 && mark.size.y > 0.0 && mark.lifetime > 0.0

```

Leaves a mark. When there is no room, the oldest one goes.

### Marks.update

```blood
pub fn Marks.update(mut marks: Marks, seconds: f32) requires seconds >= 0.0
```

Lets time pass for all marks, and takes away those whose time is over.

### Marks.clear

```blood
pub fn Marks.clear(mut marks: Marks)
```

Takes all marks away.

### Marks.each

```blood
pub fn Marks.each(marks: Marks) -> [Mark] from { marks }
```

All marks that are there, the oldest first.

### Marks.capacity

```blood
pub fn Marks.capacity(marks: Marks) -> u64
```

How many marks there is room for.

### Marks.draw

```blood
pub fn Marks.draw(mut marks: Marks, mut picture: Picture, material: MaterialId = UNLIT) requires
    material.index.to_u64() < picture.materials.len()
    && picture.materials[place_of(picture, material).to_u64()].states.mixing != .Solid

```

Draws the marks in this frame, each as a flat square on its surface. Newer ones lie on older ones. The
material has to be one that is seen through or adds its light, as others cannot fade.

### Marks.draw_on_ground

```blood
pub fn Marks.draw_on_ground(
    mut marks: Marks,
    mut picture: Picture,
    height: (f32, f32) -> f32,
    material: MaterialId = UNLIT,
) requires
    material.index.to_u64() < picture.materials.len()
    && picture.materials[place_of(picture, material).to_u64()].states.mixing != .Solid

```

Draws the marks in this frame so that they follow the shape of the ground, whatever their normals and
their heights are. `height` says how high the ground is at `x` and `z`. It has to be the ground that is
seen, as a mark lies only a centimetre above it.

```blood
tracks.draw_on_ground(mut picture, { x, z => land.height_at(x, z) }, tyre)
```

## PICTURES_OF_MATERIAL

```blood
pub const PICTURES_OF_MATERIAL: u64 = 10
```

The pictures that a material may have, in the order in which the card gets them: colour, metal and
roughness, bumps, shade, and glow, and then the rare ones: reflection and its colour, coat, its roughness,
and its bumps.

## USUAL_PICTURES

```blood
pub const USUAL_PICTURES: u64 = 5
```

So many of them are usual. Each of these has a sampler of its own, and the others share the first one, as
cards have few of them.

## MaterialId

```blood
@derive(Copy, Eq)
pub struct MaterialId { index: u32, generation: u32 }
```

A material that was given to a picture with `keep_material`, and stays there until `drop_material`.

## PLAIN

```blood
pub const PLAIN: MaterialId = MaterialId { index: 0, generation: 0 }
```

What things are made of when a game does not say: something like paint, neither shiny nor dull.

## UNLIT

```blood
pub const UNLIT: MaterialId = MaterialId { index: 1, generation: 0 }
```

Shows a colour as it is, without any light on it, and lets what is behind shine through where it is not
solid.

## SHINING

```blood
pub const SHINING: MaterialId = MaterialId { index: 2, generation: 0 }
```

Adds its colour to what is behind it, as sparks and flames do.

## ImageUse

```blood
@derive(Copy, Eq)
pub struct ImageUse {
    pub image: ImageId
    /// Whether it is repeated to the right and below, or mirrored, or ends at its edge.
    pub right: rubra.model.Beside
    pub below: rubra.model.Beside
    pub is_blocky: bool
}
```

How a picture lies on a thing, for the card.

### ImageUse.sampler

```blood
pub fn ImageUse.sampler(use: ImageUse) -> u64
```

The number of the sampler of a card that looks into a picture in this way: 3 ways to the right times 3
below, then the same once more with dots that stay squares.

## SAMPLERS_THAT_SMOOTH

```blood
pub const SAMPLERS_THAT_SMOOTH: u64 = 9
```

So many samplers of a card come before those that leave dots as squares.

## count_of_sizes

```blood
pub fn count_of_sizes(wide: u64, high: u64) -> u64
```

How often a picture can be halved until it is one dot, and the picture itself.

## PicturesUsed

```blood
@derive(Copy, Eq, Hash)
pub enum PicturesUsed {
    /// None at all.
    Nothing
    /// The first `USUAL_PICTURES`.
    Usual
    /// All of them. The shader of a game always gets this.
    All
}
```

Which pictures of a material its shader looks into. Each step costs more, so a material only has what it
needs.

## KeptMaterial

```blood
pub struct KeptMaterial {
    /// `NUMBERS_OF_MATERIAL`, in the order of `Material` in the shader.
    pub numbers: Vec<f32>
    pub images: [Option<ImageUse>; 10]
    pub pictures_used: PicturesUsed
    pub states: States
    pub shader: Option<ShaderId>
    /// Whether it throws a shadow while it is solid. What has no light on it does not.
    pub throws_shadow: bool
}
```

A material as it lies on the card.

### KeptMaterial.look

```blood
pub fn KeptMaterial.look(material: KeptMaterial, picture: u64) -> Option<ImageUse>
requires picture < USUAL_PICTURES
```

How the shader looks into a picture of a material, or nothing when any way will do. The rare pictures are
looked into as that of the colour is, or as the first of them says when there is none.

## plain_material

```blood
pub fn plain_material() -> rubra.model.Material
```

What a material is when nothing is said about it.

## image_place

```blood
pub fn image_place(picture: u64) -> u64 requires picture < PICTURES_OF_MATERIAL
```

Where the shaders expect a picture of a material.

## is_image_for_eyes

```blood
pub fn is_image_for_eyes(picture: u64) -> bool
```

Whether the numbers of a picture of a material are encoded for the eye, as those of colours are. The
others are amounts.

## ModelId

```blood
@derive(Copy, Eq)
pub struct ModelId { index: u32, generation: u32 }
```

A model that was given to a picture with `keep_model`, and stays there until `drop_model`.

## ReadyModel

```blood
pub struct ReadyModel {
}
```

A model that only has to be handed to a `Picture`. All that takes long is done, so a helper can make it
beside the game, see `rubra.core.with_helper`.

## ready_model

```blood
pub fn ready_model(
    model: rubra.model.Model,
    simpler: [f32] = [],
    files: [(str, Vec<u8>)] = [],
) -> ReadyModel fails { Broken }
```

Makes a model ready, with all its materials and pictures.

`simpler` are parts of its triangles for versions that are shown from further away, see
`rubra.model.make_levels`. `files` are pictures that lie beside the file of the model, by the names that
it has for them, see `rubra.model.Picture`.

## ParticleKind

```blood
@derive(Copy)
pub struct ParticleKind {
    /// Seconds until it is gone.
    pub life: [f32; 2] = [0.5, 1.0]
    /// The way that they fly at first, of any length.
    pub way: math.Vec3 = math.Vec3.Y
    /// How far they fly off that way, in radians. 0 is a jet, and `std.f32.PI` is every way there is.
    pub spread: f32 = 0.5
    /// Metres per second at the beginning.
    pub speed: [f32; 2] = [1.0, 3.0]
    /// Metres along each side at the beginning.
    pub size: [f32; 2] = [0.05, 0.1]
    /// How many times that large it is at its end: 0 for a spark that shrinks away, and 4 for smoke.
    pub grows_to: f32 = 1.0
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
    /// Its colour at the end, or nothing when it is to keep its colour and vanish slowly.
    pub fades_to: Option<rubra.core.Colour> = .None
    /// How much the air holds it back. With 1 a third of its speed is left after a second, and with 0 all.
    pub drag: f32 = 0.0
    /// What is added to its speed in each second. Smoke rises, so there it points up.
    pub gravity: math.Vec3 = math.Vec3 { x: 0.0, y: -9.81, z: 0.0 }
    /// How much of its speed is left when it hits something: with 0 it stays there, and with 1 it loses
    /// nothing.
    pub bounce: f32 = 0.4
    /// Seconds of its way that it is drawn along, as sparks are when a camera sees them. 0 leaves it square.
    pub stretch: f32 = 0.0
}
```

What particles are like. Of two numbers the first is the least and the second the most, and chance picks
one between them for each particle.

`drag`, `gravity`, `bounce` and `stretch` hold for all particles that fly. The rest is settled when one
begins, so a game may change it between two bursts: `sparks.kind.way = wall.normal`.

## Particle

```blood
@derive(Copy)
pub struct Particle {
    pub place: math.Vec3
    /// Metres per second along each axis.
    pub speed: math.Vec3
    /// Seconds since it began. Below 0 it begins within the next step, and is not seen yet.
    pub age: f32
    /// Seconds from its beginning to its end.
    pub life: f32
    pub size: f32
    pub end_size: f32
    /// Amounts of light at the beginning and at the end, and how solid it is.
    pub light: math.Vec4
    pub end_light: math.Vec4
}
```

One that flies. Whoever wants to hang a lamp or a sound on it finds here where it is.

## Obstacle

```blood
@derive(Copy)
pub struct Obstacle {
    /// Where the particle meets it.
    pub place: math.Vec3
    /// Straight away from it, of any length.
    pub normal: math.Vec3
}
```

What is in the way of a particle.

## Particles

```blood
pub struct Particles {
    pub kind: ParticleKind
}
```

Particles of one kind, with room for so many and never more.

```blood
let sparks = rubra.draw.Particles.new(500, rubra.draw.ParticleKind { stretch: 0.02 })
sparks.burst(place, 40)
// In every frame:
sparks.step(clock.seconds)
picture.particles(sparks, rubra.draw.SHINING)
```

### Particles.new

```blood
pub fn Particles.new(most: u64, kind: ParticleKind = ParticleKind {}, seed: u64 = 1) -> Particles
```

Room for `most` particles. The same seed gives the same particles again.

### Particles.burst

```blood
pub fn Particles.burst(mut particles: Particles, at: math.Vec3, count: u64)
```

Lets `count` particles begin at a place, all at once. Those that find no room are left out.

### Particles.stream

```blood
pub fn Particles.stream(
    mut particles: Particles,
    mut stream: Stream,
    at: math.Vec3,
    seconds: f32,
) requires stream.per_second >= 0.0 && stream.per_second < std.f32.INFINITY
```

Lets a stream flow for the seconds of a step, while it moves from where it was to `at`. Call it before
`step`, with the same seconds. The particles come evenly in time and along the way, at any frame rate.

```blood
smoke.stream(mut chimney, place, clock.seconds)

```
When its source is set somewhere else, begin with a new `Stream`, or there are particles all the way.

### Particles.step

```blood
pub fn Particles.step(
    mut particles: Particles,
    seconds: f32,
) requires particles.kind.drag >= 0.0 && particles.kind.bounce >= 0.0 && particles.kind.bounce <= 1.0
```

Moves all particles on by the seconds of a step, and takes out those that are at their end. They fly
through everything. Where they are depends on the time that passed, and not on how many steps it took.

### Particles.step_against

```blood
pub fn Particles.step_against(
    mut particles: Particles,
    seconds: f32,
    obstacle: (math.Vec3, math.Vec3) -> Option<Obstacle>,
) requires particles.kind.drag >= 0.0 && particles.kind.bounce >= 0.0 && particles.kind.bounce <= 1.0
```

The same in a world that they bounce off. `obstacle` is asked with where a particle is and where it wants
to be, and answers with what is in the way, or nothing.

```blood
sparks.step_against(clock.seconds) { from, to => floor_between(from, to) }
```

### Particles.all

```blood
pub fn Particles.all(particles: Particles) -> [Particle] from { particles }
```

All that fly, in no order that means anything.

### Particles.clear

```blood
pub fn Particles.clear(mut particles: Particles)
```

Takes them all out at once.

## Stream

```blood
@derive(Copy)
pub struct Stream {
    /// How many begin in a second. It may change at any time, and 0 turns it off.
    pub per_second: f32
}
```

Something that gives off particles all the time, such as a chimney. Each has one of its own, and they may
share their particles.

### Stream.new

```blood
pub fn Stream.new(per_second: f32) -> Stream requires per_second >= 0.0 && per_second < std.f32.INFINITY
```

A stream that lets so many particles begin in a second.

## Hit

```blood
@derive(Copy)
pub struct Hit {
    /// How many metres it is from where the ray began, no matter how long its direction was.
    pub distance: f32
    pub at: math.Vec3
    /// Which way the surface looks there, on the side that the ray came from. Its length is 1.
    pub normal: math.Vec3
    /// Whether the ray came from inside, or for a triangle from behind. It then hit the wall in front of it.
    pub is_inside: bool
    /// Which triangle of a mesh it was, counted from 0. A game finds its corners at three times that in
    /// `Mesh.triangles`. Always 0 for other shapes.
    pub triangle: u64 = 0
}
```

Where a ray met something first.

## ray_to_ball

```blood
pub fn ray_to_ball(
    ray: (math.Vec3, math.Vec3),
    middle: math.Vec3,
    radius: f32,
) -> Option<Hit> requires radius >= 0.0
```

Where a ray meets a ball, or nothing when it goes past.

## ray_to_box

```blood
pub fn ray_to_box(
    ray: (math.Vec3, math.Vec3),
    area: math.Aabb,
    placing: rubra.core.Placing = rubra.core.Placing.SAME,
) -> Option<Hit>
```

Where a ray meets a box, or nothing when it goes past. The box lies along the axes, and `placing` moves,
turns and stretches it from there. One that is stretched to nothing along an axis is never hit.

## ray_to_triangle

```blood
pub fn ray_to_triangle(
    ray: (math.Vec3, math.Vec3),
    a: math.Vec3,
    b: math.Vec3,
    c: math.Vec3,
) -> Option<Hit>
```

Where a ray meets a triangle, or nothing when it goes past. Both sides are hit, but not a triangle that is
seen exactly from its edge, or one without area.

## ray_to_mesh

```blood
pub fn ray_to_mesh(
    ray: (math.Vec3, math.Vec3),
    mesh: rubra.model.Mesh,
    placing: rubra.core.Placing = rubra.core.Placing.SAME,
) -> Option<Hit>
```

Where a ray meets a mesh first, or nothing when it goes past. It tries every triangle, which is right for
a mesh that changes or is asked once. For all others a `MeshTree` gives the same much sooner.

## balls_touch

```blood
pub fn balls_touch(
    middle: math.Vec3,
    radius: f32,
    other: math.Vec3,
    other_radius: f32,
) -> bool requires radius >= 0.0 && other_radius >= 0.0
```

Whether two balls overlap or touch.

## ball_touches_box

```blood
pub fn ball_touches_box(
    middle: math.Vec3,
    radius: f32,
    area: math.Aabb,
) -> bool requires radius >= 0.0
```

Whether a ball and a box along the axes overlap or touch. An empty box touches nothing.

## MeshTree

```blood
pub struct MeshTree {
}
```

Finds what a ray hits in a mesh, and what is within a box, without trying every triangle. A game makes it
once for each mesh and keeps it. It has the corners in it, so the mesh need not be kept, and it does not
follow when the mesh changes.

### MeshTree.new

```blood
pub fn MeshTree.new(mesh: rubra.model.Mesh) -> MeshTree
```

Sorts the triangles of a mesh into a tree. Those of a broken file whose corners do not exist are left out.

### MeshTree.bounds

```blood
pub fn MeshTree.bounds(tree: MeshTree) -> math.Aabb
```

The box around the mesh, as the mesh itself sees it. Empty when there is nothing in it.

### MeshTree.triangle_count

```blood
pub fn MeshTree.triangle_count(tree: MeshTree) -> u64
```

How many triangles can be hit, without those that were left out as broken.

### MeshTree.node_count

```blood
pub fn MeshTree.node_count(tree: MeshTree) -> u64
```

How many boxes the tree is made of, to see how much it holds.

### MeshTree.hit

```blood
pub fn MeshTree.hit(
    tree: MeshTree,
    ray: (math.Vec3, math.Vec3),
    placing: rubra.core.Placing = rubra.core.Placing.SAME,
) -> Option<Hit>
```

Where a ray meets the mesh first, or nothing when it goes past. `placing` is where the mesh stands in the
world. It may be turned, and stretched differently along each axis. It asks for no memory.

```blood
let hit = tree.hit(eye.ray_through(mouse, 1280, 720), placing)
```

### MeshTree.within

```blood
pub fn MeshTree.within(
    tree: MeshTree,
    mut found: Vec<u64>,
    area: math.Aabb,
    most: u64 = std.u64.MAX,
)
```

The numbers of all triangles that are within a box or touch it, into `found`, which is emptied before. The
box is as the mesh itself sees it. It stops after `most`, and 1 is enough to know whether there are any.

## NUMBERS_OF_CORNER

```blood
pub const NUMBERS_OF_CORNER: u64 = 8
```

How many numbers lie on the card for a corner: its place, its normal, and where in a picture it is.

## NUMBERS_OF_THING

```blood
pub const NUMBERS_OF_THING: u64 = 16
```

The same for a thing: three rows that take a corner to its place in the world, and its colour.

## MeshId

```blood
@derive(Copy, Eq)
pub struct MeshId { index: u32, generation: u32 }
```

A mesh that was given to a picture with `keep`, and stays there until `drop`.

## KeptMesh

```blood
pub struct KeptMesh {
    /// `NUMBERS_OF_CORNER` for each corner.
    pub corners: Vec<f32>
    /// Those of the fullest version first, and behind them those of simpler ones, see `levels`.
    pub triangles: Vec<u32>
    /// Which of `triangles` each version has: the first of them, and how many.
    pub levels: Vec<(u64, u64)>
    /// What bends it, if anything does.
    pub rich: RichCorners
    /// Two with the same number look the same, so a card needs only one of them.
    pub mark: u64
}
```

A mesh as it lies on the card.

## Sun

```blood
@derive(Copy)
pub struct Sun {
    /// The way that the light goes, of any length.
    pub way: math.Vec3 = math.Vec3 { x: -0.4, y: -1.0, z: -0.6 }
    pub colour: rubra.core.Colour = rubra.core.Colour { r: 255, g: 246, b: 230 }
    /// 0 is night.
    pub strength: f32 = 1.0
}
```

Light from very far away, such as that of the sun.

## Water

```blood
@derive(Copy)
pub struct Water {
    /// Its colour where the ground is close below it, and where it is not seen any more.
    pub shallow: rubra.core.Colour = rubra.core.Colour { r: 70, g: 170, b: 170 }
    pub deep: rubra.core.Colour = rubra.core.Colour { r: 8, g: 52, b: 88 }
    /// Through so many metres of water most of what is behind it is hidden.
    pub clear: f32 = 1.5
    /// How high the largest wave is above still water, and how far it is to the next one, in metres.
    pub height: f32 = 0.25
    pub length: f32 = 9.0
    /// The way that the waves go, in x and z.
    pub way: math.Vec2 = math.Vec2 { x: 1.0, y: 0.3 }
    /// So many metres of foam lie where the water meets something.
    pub foam: f32 = 0.35
}
```

Water with waves. Draw it with a level mesh that has enough parts for the waves, such as
`plane_mesh(100.0, 100.0, 200)`.

## Wind

```blood
@derive(Copy)
pub struct Wind {
    /// The way that it blows, in x and z.
    pub way: math.Vec2 = math.Vec2 { x: 1.0, y: 0.4 }
    /// How far something bends that is one metre high, in metres.
    pub strength: f32 = 0.08
    /// How often it comes and goes in a second.
    pub gusts: f32 = 0.35
    /// How far single leaves tremble, in metres.
    pub flutter: f32 = 0.015
}
```

Wind that moves leaves, grass and trees.

## Rock

```blood
@derive(Copy)
pub struct Rock {
    pub light: rubra.core.Colour = rubra.core.Colour { r: 205, g: 160, b: 115 }
    pub middle: rubra.core.Colour = rubra.core.Colour { r: 168, g: 104, b: 68 }
    pub dark: rubra.core.Colour = rubra.core.Colour { r: 110, g: 66, b: 50 }
    /// How thick a layer is on average, in metres, and how far it goes up and down.
    pub thickness: f32 = 0.6
    pub bends: f32 = 0.5
}
```

Rock or clay in layers of three colours.

## NUMBERS_OF_RICH_CORNER

```blood
pub const NUMBERS_OF_RICH_CORNER: u64 = 12
```

How many whole numbers lie on the card for what a corner has besides its place, its normal and its place
in pictures: a tint, how strongly four bones hold it, a second place in pictures, and which bones those
are.

## RichCorners

```blood
pub struct RichCorners {
    /// `NUMBERS_OF_RICH_CORNER` for each corner. Fractions lie there by their bits.
    pub corners: Vec<u32>
    /// For each shape and in it for each corner, how far its place and its normal go.
    pub changes: Vec<f32>
}
```

What bends a mesh, as it lies on the card. All of it is empty for a mesh that is plain.

## LEAST_LAYERS_OF_SHADOWS

```blood
pub const LEAST_LAYERS_OF_SHADOWS: u64 = 2
```

Layers of shadows of the sun at least and at most, from the finest on. Those of lamps come behind those
that are there.

## MOST_LAYERS_OF_SHADOWS

```blood
pub const MOST_LAYERS_OF_SHADOWS: u64 = 4
```

More than these would cost more than they give.

## Shadows

```blood
@derive(Copy)
pub struct Shadows {
    pub is_on: bool = true
    /// How far from the eye there are shadows, in metres, up to 1,000, and how far the finest layer goes.
    pub reach: f32 = 60.0
    pub fine: f32 = 20.0
    /// How many layers there are, from 2 to 4. Between `fine` and `reach` each goes further than the one
    /// before by the same factor, and each takes over from the last one softly. For shadows that are seen far
    /// off, take 4.
    pub layers: u64 = 2
    /// Dots along each side of a layer. More are sharper, and take longer.
    pub dots: u64 = 2048
    /// How dark a shadow is: 1 leaves nothing of the light.
    pub strength: f32 = 1.0
    /// So many lamps throw shadows at once at most, of those that are asked to, see `Lamp.throws_shadow`.
    /// When there are more, those that light most of what is seen do.
    pub lamps: u64 = 4
    /// Dots along each side of what one of them sees. A lamp that shines everywhere needs six of these.
    pub lamp_dots: u64 = 512
}
```

How shadows are drawn.

## cube_mesh

```blood
pub fn cube_mesh(size: math.Vec3 = math.Vec3.ONE) -> rubra.model.Mesh
```

A box with these lengths along its sides.

## plane_mesh

```blood
pub fn plane_mesh(
    wide: f32 = 1.0,
    long: f32 = 1.0,
    parts: u64 = 1,
) -> rubra.model.Mesh requires parts > 0
```

Level ground with these lengths along `x` and `z`, cut into so many parts each way.

## ball_mesh

```blood
pub fn ball_mesh(radius: f32 = 0.5, sides: u64 = SIDES) -> rubra.model.Mesh requires sides > 2
```

A ball.

## cylinder_mesh

```blood
pub fn cylinder_mesh(
    radius: f32 = 0.5,
    height: f32 = 1.0,
    sides: u64 = SIDES,
) -> rubra.model.Mesh requires sides > 2
```

A pillar with a lid on both ends.

## cone_mesh

```blood
pub fn cone_mesh(
    radius: f32 = 0.5,
    height: f32 = 1.0,
    sides: u64 = SIDES,
) -> rubra.model.Mesh requires sides > 2
```

A cone that stands on its flat end.

## ring_mesh

```blood
pub fn ring_mesh(
    radius: f32 = 0.5,
    thickness: f32 = 0.2,
    sides: u64 = SIDES,
    sides_of_tube: u64 = SIDES_OF_TUBE,
) -> rubra.model.Mesh requires sides > 2 && sides_of_tube > 2
```

A ring like a tyre that lies flat: `radius` to the middle of the tube, which is `thickness` thick.

## land_mesh

```blood
pub fn land_mesh(
    heights: [f32],
    across: u64,
    size: math.Vec3 = math.Vec3.ONE,
) -> rubra.model.Mesh requires across > 1 && heights.len() >= across * 2 && heights.len() % across == 0
```

Land from heights, such as the brightness of a picture: `heights` goes across along `x` first, with
`across` of them in each row, and `size` is how far apart two of them are and how high 1 is.

## dome_mesh

```blood
pub fn dome_mesh(radius: f32 = 1.0, sides: u64 = SIDES) -> rubra.model.Mesh requires sides > 2
```

The upper half of a ball, seen from inside, for a sky.

## Shot

```blood
pub struct Shot { pub wide: u64, pub high: u64, pub dots: Vec<u8> }
```

The dots of a picture, row after row from the top, with red, green, blue and how solid each is.
`rubra.metal` draws them on the graphics card, and `rubra.headless` on the CPU.

### Shot.at

```blood
pub fn Shot.at(shot: Shot, x: u64, y: u64) -> rubra.core.Colour requires x < shot.wide && y < shot.high
```

The colour of a dot, from 0 to 255 for each part.

### Shot.to_png

```blood
pub fn Shot.to_png(shot: Shot) -> Vec<u8> fails { Broken }
```

The picture as a PNG file.

### Shot.sum

```blood
pub fn Shot.sum(shot: Shot) -> u64
```

One number for the whole picture, which is another one when a single dot is. A test writes it down and
sees whether anything looks different later.

### Shot.compare

```blood
pub fn Shot.compare(
    shot: Shot,
    other: Shot,
    allowed: u64 = 0,
) -> Difference requires shot.wide == other.wide && shot.high == other.high
```

Compares two pictures dot by dot. A dot counts when one of its parts differs by more than `allowed`.

## Difference

```blood
@derive(Copy)
pub struct Difference {
    /// Dots of which some part differs by more than was allowed.
    pub dots: u64
    /// By how much the part differs that differs most, from 0 to 255.
    pub most: u64
}
```

How far two pictures of the same size are apart.

## Sky

```blood
pub enum Sky {
    /// One colour, and light from above and below as `Picture.light_above` and `light_below` say.
    Plain(rubra.core.Colour)
    /// Worked out from colours. Things are lit by it, and mirrors show it.
    Coloured(ColouredSky)
    /// A picture all around, twice as wide as it is high, with straight up at its top.
    Own(ImageId)
}
```

What is seen where nothing is.

## ColouredSky

```blood
@derive(Copy)
pub struct ColouredSky {
    pub zenith: rubra.core.Colour = rubra.core.Colour { r: 52, g: 104, b: 190 }
    pub horizon: rubra.core.Colour = rubra.core.Colour { r: 190, g: 214, b: 236 }
    pub ground: rubra.core.Colour = rubra.core.Colour { r: 104, g: 98, b: 90 }
    /// How brightly the sun shines through the air around it. The sun itself is always there while it shines.
    pub sun_glow: f32 = 0.4
    /// How many stars there are, from 0 for none to 1.
    pub stars: f32 = 0.0
    /// Northern lights: how strong they are, and their colours below and above.
    pub northern_lights: f32 = 0.0
    pub lights_below: rubra.core.Colour = rubra.core.Colour { r: 60, g: 230, b: 130 }
    pub lights_above: rubra.core.Colour = rubra.core.Colour { r: 150, g: 70, b: 220 }
    /// How brightly the whole sky shines on things.
    pub strength: f32 = 1.0
    /// How much of it clouds cover, from 0 to 1, how bright they are, and how far they have drifted.
    pub clouds: f32 = 0.0
    pub cloud_light: f32 = 0.7
    pub cloud_drift: math.Vec2 = math.Vec2.ZERO
}
```

A sky from colours, with the sun of the picture in it.

## Fog

```blood
@derive(Copy)
pub struct Fog {
    pub colour: rubra.core.Colour = rubra.core.Colour { r: 190, g: 205, b: 218 }
    pub by: FogBy = .Nothing
    /// Fog that lies on the ground: how thick it is there, up to which height, and within how many metres
    /// above that it thins out to a third.
    pub ground: f32 = 0.0
    pub ground_height: f32 = 0.0
    pub thins_within: f32 = 5.0
    /// How much of something the fog can hide at most.
    pub most: f32 = 1.0
    /// How much it takes the colour of the sky behind it, from 0 to 1.
    pub sky: f32 = 0.0
}
```

Fog between the eye and what is seen.

## FogBy

```blood
@derive(Copy, Eq)
pub enum FogBy {
    Nothing
    /// From nothing at `from` metres to everything at `to`.
    Distance { from: f32, to: f32 }
    /// By a part of what is left for each metre, as real fog does.
    Thickness(f32)
    /// The same, but clear near by and then thick at once.
    Wall(f32)
}
```

How fog grows with distance.

## Spread

```blood
pub struct Spread {
    /// How many there are at most. There are fewer when there is no room for them.
    pub count: u64 = 500
    /// The same number gives the same places again.
    pub seed: u64 = 1
    /// The lowest and the highest place, as heights in the world.
    pub lowest: f32 = std.f32.NEG_INFINITY
    pub highest: f32 = std.f32.INFINITY
    /// How steep it may be there at least and at most, in radians. Stones may lie where nothing grows.
    pub least_slope: f32 = 0.0
    pub most_slope: f32 = 0.6
    /// How many metres are between two of them at least, from middle to middle.
    pub apart: f32 = 0.0
    /// The part of the land, from its lowest `x` and `z` to its highest, or all of it.
    pub within: Option<(math.Vec2, math.Vec2)> = .None
    /// Places with so many metres around them that stay free, such as a village or a road.
    pub free: Vec<(math.Vec3, f32)> = []
    /// Each has a size by chance between these.
    pub smallest: f32 = 0.8
    pub largest: f32 = 1.25
    /// How far it stands in the ground, in metres of the model.
    pub sunk: f32 = 0.0
    /// How far it leans the way that the land looks: 0 for trees, which stand upright, and 1 for stones.
    pub leaning: f32 = 0.0
    /// Each is tinted by chance between these.
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
    pub other_colour: rubra.core.Colour = rubra.core.Colour.WHITE
}
```

What is spread over land, and where it may be.

## Spot

```blood
@derive(Copy)
pub struct Spot { pub placing: rubra.core.Placing, pub colour: rubra.core.Colour }
```

One of the things that were spread.

## Terrain

```blood
pub struct Terrain {
    /// Where the middle of the land is, at the height 0.
    pub middle: math.Vec3
}
```

Land from heights. `Terrain.of_heights`, `of_picture` and `flat` make one, and `draw` shows it.

### Terrain.spread

```blood
pub fn Terrain.spread(terrain: Terrain, how: Spread) -> Vec<Spot>
```

Finds places on the land for many things. The same land with the same `Spread` gives the same ones.

```blood
let trees = land.spread(rubra.draw.Spread { count: 800, apart: 3.0, most_slope: 0.4, sunk: 0.1 })
// In every frame:
for tree in trees { picture.model(oak, tree.placing, tree.colour) }
```

### Terrain.of_heights

```blood
pub fn Terrain.of_heights(
    heights: [f32],
    across: u64,
    size: math.Vec3 = math.Vec3.ONE,
    middle: math.Vec3 = math.Vec3.ZERO,
) -> Option<Terrain>
```

Land from heights, which go across along `x` first, with `across` of them in each row. `size` is how far
apart two of them are, and how high 1 is. There is none when there are too few or too many, or a size is
wrong.

All parts are made at once, which takes a while for large land. A helper can do it, see
`rubra.core.with_helper`.

### Terrain.flat

```blood
pub fn Terrain.flat(
    across: u64,
    down: u64,
    size: math.Vec3 = math.Vec3.ONE,
    middle: math.Vec3 = math.Vec3.ZERO,
) -> Option<Terrain>
```

Level land with so many points along both sides, to be changed afterwards.

### Terrain.nothing

```blood
pub fn Terrain.nothing() -> Terrain
```

Land that is nowhere, such as for the place of one that was taken out.

### Terrain.of_picture

```blood
pub fn Terrain.of_picture(
    file: [u8],
    size: math.Vec3,
    middle: math.Vec3 = math.Vec3.ZERO,
) -> Terrain fails { Broken }
```

Land from a picture, where white is as high as `size.y` and black is 0. A PNG with 16 bits gives smooth
land. One with 8 has steps of a 255th of the height, as have JPEG and WebP.

### Terrain.heights

```blood
pub fn Terrain.heights(terrain: Terrain) -> [f32] from { terrain }
```

Its heights in metres above `middle`, row after row along `x`, such as for `Ground.of_heights` of
`rubra.physics`.

### Terrain.across

```blood
pub fn Terrain.across(terrain: Terrain) -> u64
```

How many heights are in a row.

### Terrain.size

```blood
pub fn Terrain.size(terrain: Terrain) -> math.Vec3
```

How far apart two heights are along `x` and `z`, with 1 for how high 1 is.

### Terrain.extent

```blood
pub fn Terrain.extent(terrain: Terrain) -> rubra.model.Extent
```

A box around all of the land.

### Terrain.height_at

```blood
pub fn Terrain.height_at(terrain: Terrain, x: f32, z: f32) -> Option<f32>
```

How high the land is at `x` and `z`, or nothing beside it and in a hole.

```blood
let on_land = land.height_at(at.x, at.z) ?? 0.0
```

### Terrain.normal_at

```blood
pub fn Terrain.normal_at(terrain: Terrain, x: f32, z: f32) -> Option<math.Vec3>
```

Which way the land looks at `x` and `z`, or nothing beside it and in a hole.

### Terrain.slope_at

```blood
pub fn Terrain.slope_at(terrain: Terrain, x: f32, z: f32) -> Option<f32>
```

How steep the land is at `x` and `z`, in radians: 0 is level.

### Terrain.ray

```blood
pub fn Terrain.ray(terrain: Terrain, from: math.Vec3, along: math.Vec3, far: f32) -> Option<LandHit>
```

Where a ray comes down on the land first, within `far` metres. From below it goes through.

```blood
let (from, along) = picture.eye.ray_through(mouse, window.wide, window.high)
if land.ray(from, along, 500.0) is .Some(hit) { plant_at(hit.place) }
```

### Terrain.change

```blood
pub fn Terrain.change(
    mut terrain: Terrain,
    around: math.Vec3,
    radius: f32,
    height: (math.Vec3, f32) -> f32,
) requires radius > 0.0
```

Changes the land around a place, such as for a crater. `height` gets a point of the land in the world, and
how far out it is, from 0 in the middle to 1 at the rim, and says how high it is from now on. Only the
parts around it are made anew.

```blood
land.change(hit.place, 3.0, { at, out => at.y - 0.5 * (1.0 - out * out) })
```

### Terrain.draw

```blood
pub fn Terrain.draw(
    mut terrain: Terrain,
    mut picture: Picture,
    material: MaterialId = PLAIN,
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
    dots_high: f32 = 1080.0,
) requires material.index.to_u64() < picture.materials.len()
```

Draws the land in this frame. What is far away is shown with fewer triangles, and what nobody sees is left
out. Pictures of the material are as large as a metre, unless its `scale` says something else.

`dots_high` is how high the picture is in dots.

### Terrain.leave

```blood
pub fn Terrain.leave(mut terrain: Terrain, mut picture: Picture)
```

Lets go of what the picture keeps of the land. Drawing it makes that again.

## Mixing

```blood
@derive(Copy, Eq, Hash)
pub enum Mixing {
    Solid
    /// As much of it is seen as its colour is solid, such as glass or smoke. These are drawn after all solid
    /// things, and those furthest away first.
    SeeThrough
    /// Its light is added to what is there, such as sparks, flames and rays.
    Added
}
```

How the colour of a thing is mixed with what is behind it.

## Side

```blood
@derive(Copy, Eq, Hash)
pub enum Side {
    Outside
    Inside
    Both
}
```

Which side of a thing is seen.

## States

```blood
@derive(Copy, Eq, Hash)
pub struct States {
    pub mixing: Mixing = .Solid
    pub side: Side = .Outside
    /// Whether it hides what is behind it and is drawn later. What is seen through does not.
    pub hides: bool = true
    /// Whether things in front hide it. A mark over the head of a figure may shine through walls.
    pub is_hidden: bool = true
}
```

How a material is put into a picture. `states_of` says what fits a material, so a game only names what is
to be different.

## states_of

```blood
pub fn states_of(material: rubra.model.Material) -> States
```

What fits a material when a game says nothing else.

## ShaderId

```blood
@derive(Copy, Eq, Hash)
pub struct ShaderId { index: u32, generation: u32 }
```

A shader of the game's own, which was given to a picture with `keep_shader`.

### ShaderId.number

```blood
pub fn ShaderId.number(id: ShaderId) -> u64
```

The place of a shader among those that are kept.

## KeptShader

```blood
pub struct KeptShader {
    pub source: str
    /// Whether it asks how far away the things behind it are.
    pub needs_depth: bool
    /// Two with the same number are the same.
    pub mark: u64
}
```

A shader of the game's own, as text that is put into those of Rubra.

## VALUES_OF_SHADER

```blood
pub const VALUES_OF_SHADER: u64 = 4
```

How many times four numbers a material has for a shader of the game.

## Extras

```blood
@derive(Copy)
pub struct Extras {
    /// How it is put into the picture, or what fits it.
    pub states: Option<States> = .None
    pub shader: Option<ShaderId> = .None
    /// Whether rain and snow do not reach it, see `Picture.wet`.
    pub keeps_dry: bool = false
    /// `material.values` in the shader of the game. `set_values` changes them.
    pub values: [math.Vec4; 4] = [math.Vec4.ZERO, math.Vec4.ZERO, math.Vec4.ZERO, math.Vec4.ZERO]
}
```

What a material can have besides what it is made of.

## CAUGHT_AT

```blood
pub const CAUGHT_AT: u64 = 29
```

Where the shaders expect the pictures of all surroundings.

## MOST_SURROUNDINGS

```blood
pub const MOST_SURROUNDINGS: u64 = 8
```

So many places can be caught in one picture.

## Surroundings

```blood
@derive(Copy)
pub struct Surroundings {
    pub at: math.Vec3
    /// The lowest and the highest corner of the room, such as its floor with one corner and its ceiling with
    /// the other. What is caught is taken to stand along its walls. The closer it does, the better a mirror
    /// fits.
    pub low: math.Vec3
    pub high: math.Vec3
    /// So many metres outside of the room it is gone. In between it fades.
    pub fades: f32 = 0.5
}
```

A place from which everything around is caught, and the room that shows it.

## SurroundingsId

```blood
@derive(Copy, Eq)
pub struct SurroundingsId { index: u32, generation: u32 }
```

Surroundings that were given to a picture with `keep_surroundings`.

### SurroundingsId.number

```blood
pub fn SurroundingsId.number(id: SurroundingsId) -> u64
```

The place of a room among the pictures of all of them.

## ways_around

```blood
pub fn ways_around() -> [(math.Vec3, math.Vec3, math.Vec3); 6]
```

The six ways to look, each with what is to the right and above there.

## LandHit

```blood
@derive(Copy)
pub struct LandHit { pub place: math.Vec3, pub normal: math.Vec3, pub distance: f32 }
```

Where a ray meets the land.

## TrailKind

```blood
@derive(Copy)
pub struct TrailKind {
    /// Seconds until a place on it is gone.
    pub life: f32 = 0.5
    /// Metres from edge to edge where the thing is.
    pub width: f32 = 0.2
    /// How many times that wide it is at its end. 0 ends in a point.
    pub grows_to: f32 = 0.0
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
    /// Its colour at the end, or nothing when it is to keep its colour and vanish slowly.
    pub fades_to: Option<rubra.core.Colour> = .None
    /// Metres between two places that are kept. Fewer places cost less, and more make a rounder bend.
    pub apart: f32 = 0.05
}
```

What a trail is like. A game may change it while the trail grows: a place keeps the width and the colour
that were set when it was pushed.

## TrailSample

```blood
@derive(Copy)
pub struct TrailSample {
    pub place: math.Vec3
    /// Seconds since the thing was there.
    pub age: f32
    /// Metres from edge to edge, before the trail grows or shrinks towards its end.
    pub width: f32
    /// Amounts of light, and how solid it is, before it fades.
    pub light: math.Vec4
}
```

A place that a trail goes through.

## Trail

```blood
pub struct Trail {
    pub kind: TrailKind
}
```

The ribbon behind one thing, with room for so many places and never more.

```blood
let comet = rubra.draw.Trail.new(rubra.draw.TrailKind { width: 0.4 })
// In every frame:
comet.step(clock.seconds)
comet.push(place)
picture.trail(mut comet, rubra.draw.SHINING)
```

### Trail.new

```blood
pub fn Trail.new(kind: TrailKind = TrailKind {}, most: u64 = 128) -> Trail requires most >= 2
```

A trail with room for `most` places. When there are more, the oldest are gone early.

### Trail.push

```blood
pub fn Trail.push(mut trail: Trail, place: math.Vec3)
```

Says where the thing is now. Call it in every frame, also when the thing stands still. The trail always
reaches the thing, but a new place is only kept when it is far enough from the one before.

### Trail.step

```blood
pub fn Trail.step(mut trail: Trail, seconds: f32)
```

Lets the seconds of a step pass. The end of the trail follows evenly, at any frame rate.

### Trail.count

```blood
pub fn Trail.count(trail: Trail) -> u64
```

How many places it goes through.

### Trail.sample

```blood
pub fn Trail.sample(trail: Trail, i: u64) -> TrailSample requires i < trail.count
```

One of the places, the oldest first.

### Trail.clear

```blood
pub fn Trail.clear(mut trail: Trail)
```

Forgets where the thing was. Call it when the thing is set somewhere else, or the trail goes there too.

## Day

```blood
@derive(Copy)
pub struct Day {
    pub hour: f32 = 12.0
    pub latitude: f32 = 0.8
}
```

The time of day: `hour` from 0 to 24, and `latitude` in radians from the equator towards the north.

### Day.to_sun

```blood
pub fn Day.to_sun(day: Day) -> math.Vec3
```

The way to the sun at an hour, and how high it is there.

### Day.light

```blood
pub fn Day.light(day: Day, mut picture: Picture, weather: Weather)
```

Sets the sun or the moon, the sky with its clouds and stars, the fog, and how wet and white the ground is.

## Weather

```blood
@derive(Copy)
pub struct Weather {
    pub clouds: f32 = 0.0
    pub rain: f32 = 0.0
    pub snow: f32 = 0.0
    pub mist: f32 = 0.0
    /// How hard it blows.
    pub wind: f32 = 0.2
    /// How wet and how white the ground is, see `Weathering`.
    pub wet: f32 = 0.0
    pub white: f32 = 0.0
    /// How far the clouds have drifted.
    pub drift: math.Vec2 = math.Vec2.ZERO
}
```

The weather. All numbers go from 0 to 1.

### Weather.CLEAR

```blood
pub const Weather.CLEAR: Weather = Weather {}
```

A fine day with a light wind.

### Weather.CLOUDY

```blood
pub const Weather.CLOUDY: Weather = Weather { clouds: 0.65, wind: 0.4 }
```

Most of the sky covered.

### Weather.RAINING

```blood
pub const Weather.RAINING: Weather = Weather { clouds: 0.9, rain: 0.8, mist: 0.2, wind: 0.5 }
```

Rain under a full sky.

### Weather.SNOWING

```blood
pub const Weather.SNOWING: Weather = Weather { clouds: 0.85, snow: 0.8, mist: 0.3, wind: 0.2 }
```

Snow that falls quietly.

### Weather.MISTY

```blood
pub const Weather.MISTY: Weather = Weather { clouds: 0.3, mist: 0.9, wind: 0.05 }
```

Thick mist and hardly any wind.

### Weather.mix

```blood
pub fn Weather.mix(a: Weather, b: Weather, part: f32) -> Weather
```

The weather that lies `part` of the way from one to another.

### Weather.fall

```blood
pub fn Weather.fall(weather: Weather, mut picture: Picture, is_open: (math.Vec3) -> bool)
```

Draws the rain or the snow of this frame around the eye, thinner further off, on fixed places in the
world. `is_open` says whether a place is under the sky, so that nothing falls inside of a house.

## Weathering

```blood
@derive(Copy)
pub struct Weathering {
    pub now: Weather = Weather {}
    pub goal: Weather = Weather {}
}
```

The weather as it changes: `now` goes towards `goal`, and the ground gets wet and white by it.

```blood
let sky = rubra.draw.Weathering { goal: rubra.draw.Weather.RAINING }
// In every frame:
sky.advance(seconds)
day.light(mut picture, sky.now)
sky.now.fall(mut picture, { place => true })
```

### Weathering.advance

```blood
pub fn Weathering.advance(mut weathering: Weathering, seconds: f32) requires seconds >= 0.0
```

Goes on by so many seconds.
