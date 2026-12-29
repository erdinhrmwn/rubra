# rubra.draw

Everything that a game can use. How to use it is on [its page](../../pkg/draw/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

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

## Eye.to_screen

```blood
pub fn Eye.to_screen(eye: Eye, aspect: f32) -> math.Mat4 requires aspect > 0.0
```

From the world to the screen, for a picture that is `aspect` times as wide as it is high. What is close
gets a depth of 1, and what is endlessly far away 0, as numbers are finest near 0 and that is where they
are needed.

## Eye.dot_of

```blood
pub fn Eye.dot_of(eye: Eye, place: math.Vec3, wide: u64, high: u64) -> Option<math.Vec2>
```

Where a place in the world is in a picture of this size, in dots from the upper left, or nothing when it
is behind the eye.

## Eye.ray_through

```blood
pub fn Eye.ray_through(eye: Eye, dot: math.Vec2, wide: u64, high: u64) -> (math.Vec3, math.Vec3)
```

The other way round: from which place and in which direction a dot of the picture is seen, for picking
what the mouse points at.

## Order

```blood
@derive(Copy)
pub struct Order {
    /// Their places in `Picture.kept` and in `Picture.kept_materials`.
    pub mesh: u64
    pub material: u64
    /// The first of them in the list of things, and how many there are.
    pub first: u64
    pub count: u64
}
```

Things that are drawn at once, as they have the same mesh and the same material.

## Batch

```blood
pub struct Batch { pub things: Vec<f32>, pub orders: Vec<Order> }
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
    pub shadows: [Batch; 2]
    /// The matrix of each layer of shadows.
    pub layers: [Vec<f32>; 2]
    /// Dots along each side of a layer, or 0 when there are no shadows.
    pub shadow_dots: u64
    /// Whether the sky has to be drawn, and is not only one colour.
    pub has_sky: bool
    /// The picture of the sky, if it is one.
    pub sky: Option<ImageId>
}
```

A picture that is laid out for the card. Keep it from frame to frame, so that its room is used again.

## Frame.new

```blood
pub fn Frame.new() -> Frame
```

Room for a picture.

## Picture.lay_out

```blood
pub fn Picture.lay_out(picture: Picture, mut frame: Frame, wide: u64, high: u64)
```

Lays a picture out that has so many dots.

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

## Picture.lamp

```blood
pub fn Picture.lamp(mut picture: Picture, lamp: Lamp) requires lamp.reach > 0.0 && lamp.strength >= 0.0
```

Lights a lamp in this frame.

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

## solid_shader

```blood
pub fn solid_shader(has_images: bool) -> str
```

The shader for things: `see` and `paint`.

## shadow_shader

```blood
pub fn shadow_shader() -> str
```

The shader for the shadows of the sun, which has only corners: `see_from_sun`.

## sky_shader

```blood
pub fn sky_shader() -> str
```

The shader for the sky: `see_sky` and `paint_sky`.

## PICTURES_OF_MATERIAL

```blood
pub const PICTURES_OF_MATERIAL: u64 = 5
```

The pictures that a material may have, in the order in which the card gets them: colour, metal and
roughness, bumps, shade, and glow.

## MaterialId

```blood
@derive(Copy, Eq)
pub struct MaterialId { index: u32 }
```

A material that was given to a picture with `keep_material`.

## PLAIN

```blood
pub const PLAIN: MaterialId = MaterialId { index: 0 }
```

What things are made of when a game does not say: something like paint, neither shiny nor dull.

## ImageId

```blood
@derive(Copy, Eq)
pub struct ImageId { index: u32 }
```

A picture for materials or for the sky, which was given to a `Picture` with `keep_dots` or `keep_file`.

## KeptImage

```blood
pub struct KeptImage {
    pub wide: u64
    pub high: u64
    /// Red, green, blue and how solid it is, for each dot from the upper left.
    pub dots: Vec<u8>
    /// Two with the same number look the same.
    pub mark: u64
}
```

A picture as it lies on the card.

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

## KeptMaterial

```blood
pub struct KeptMaterial {
    /// `NUMBERS_OF_MATERIAL`, in the order of `Material` in the shader.
    pub numbers: Vec<f32>
    pub images: [Option<ImageUse>; 5]
    pub is_two_sided: bool
    /// Whether it throws a shadow. What gives light by itself and has none on it does not.
    pub throws_shadow: bool
}
```

A material as it lies on the card.

## plain_material

```blood
pub fn plain_material() -> rubra.model.Material
```

What a material is when nothing is said about it.

## Picture.keep_material

```blood
pub fn Picture.keep_material(
    mut picture: Picture,
    material: rubra.model.Material,
    images: [ImageId] = [],
) -> MaterialId
```

Keeps a material, so that many things can be made of it.

```blood
let steel = picture.keep_material(rubra.model.Material { metal: 1.0, roughness: 0.3 })
picture.mesh(sword, placing, rubra.core.Colour.WHITE, steel)

```
`images` are the pictures that the material names by their numbers.

## Picture.keep_dots

```blood
pub fn Picture.keep_dots(
    mut picture: Picture,
    move dots: Vec<u8>,
    wide: u64,
    high: u64,
) -> ImageId requires wide > 0 && high > 0 && dots.len() == wide * high * 4
```

Keeps a picture of `wide` by `high` dots, with red, green, blue and how solid it is for each, from the
upper left.

## Picture.keep_file

```blood
pub fn Picture.keep_file(mut picture: Picture, file: [u8]) -> ImageId fails { Broken }
```

Keeps a picture from a PNG or JPEG file.

## Broken

```blood
pub struct Broken { pub why: str }
```

Why a file cannot be used.

## Picture.kept_materials

```blood
pub fn Picture.kept_materials(picture: Picture) -> [KeptMaterial] from { picture }
```

All materials that are kept, for the package that draws.

## Picture.kept_images

```blood
pub fn Picture.kept_images(picture: Picture) -> [KeptImage] from { picture }
```

All pictures that are kept, for the package that draws.

## ImageId.number

```blood
pub fn ImageId.number(id: ImageId) -> u64
```

The place of a picture among those that are kept.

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
    pub triangles: Vec<u32>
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
}
```

Everything that is seen in a frame.

## Picture.new

```blood
pub fn Picture.new() -> Picture
```

An empty picture. Keep it from frame to frame, as it holds the meshes.

## Picture.clear

```blood
pub fn Picture.clear(mut picture: Picture)
```

Takes everything out that was put in for the last frame. Meshes, the eye and the light stay.

## Picture.look

```blood
pub fn Picture.look(mut picture: Picture, place: math.Vec3, goal: math.Vec3)
```

Looks from `place` at `goal`.

## Picture.sun

```blood
pub fn Picture.sun(
    mut picture: Picture,
    way: math.Vec3,
    colour: rubra.core.Colour = rubra.core.Colour { r: 255, g: 246, b: 230 },
    strength: f32 = 1.0,
) requires strength >= 0.0
```

Lets the sun shine this way.

## Picture.keep

```blood
pub fn Picture.keep(mut picture: Picture, mesh: rubra.model.Mesh) -> MeshId
```

Keeps a mesh, so that it can be drawn in every frame without being handed over again.

```blood
let rock = picture.keep(model.meshes[0])
picture.mesh(rock, rubra.core.Placing.at(place))
```

## Picture.change

```blood
pub fn Picture.change(mut picture: Picture, id: MeshId, mesh: rubra.model.Mesh) -> bool
```

Puts another mesh in the place of one that is kept, such as water that moves. Returns whether it was
there.

## Picture.drop

```blood
pub fn Picture.drop(mut picture: Picture, id: MeshId) -> bool
```

Forgets a mesh. Its number is of no use from then on. Returns whether it was there.

## Picture.has

```blood
pub fn Picture.has(picture: Picture, id: MeshId) -> bool
```

Whether a mesh is still kept.

## Picture.mesh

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

## Picture.cube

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

## Picture.plane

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

## Picture.ball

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

## Picture.pillar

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

## Picture.kept

```blood
pub fn Picture.kept(picture: Picture) -> [KeptMesh] from { picture }
```

All meshes, for the package that draws.

## LAYERS_OF_SHADOWS

```blood
pub const LAYERS_OF_SHADOWS: u64 = 2
```

Layers of shadows, from the finest on.

## Shadows

```blood
@derive(Copy)
pub struct Shadows {
    pub is_on: bool = true
    /// How far from the eye there are shadows, in metres, and how far the finer layer goes.
    pub reach: f32 = 60.0
    pub fine: f32 = 20.0
    /// Dots along each side of a layer. More are sharper, and take longer.
    pub dots: u64 = 2048
    /// How dark a shadow is: 1 leaves nothing of the sun.
    pub strength: f32 = 1.0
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
