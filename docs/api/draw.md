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

## SOLID

```blood
pub const SOLID: str = """
```

The shader for everything that is solid. `see` takes corners to the screen and `paint` colours the dots.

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
    /// What is to be drawn with it in this frame, `NUMBERS_OF_THING` for each.
    pub things: Vec<f32>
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
    /// What is seen where nothing is.
    pub background: rubra.core.Colour
    /// The light that comes from everywhere: from above, and thrown back by the ground.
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
) -> bool
```

Draws a kept mesh in this frame, as often as it is called. Those with the same mesh are drawn at once by
themselves. Returns whether the mesh is there.

## Picture.cube

```blood
pub fn Picture.cube(mut picture: Picture, at: math.Vec3, size: f32, colour: rubra.core.Colour)
```

A cube with sides of `size` metres.

## Picture.plane

```blood
pub fn Picture.plane(mut picture: Picture, at: math.Vec3, size: f32, colour: rubra.core.Colour)
```

Level ground with sides of `size` metres.

## Picture.ball

```blood
pub fn Picture.ball(mut picture: Picture, at: math.Vec3, radius: f32, colour: rubra.core.Colour)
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
)
```

An upright pillar.

## Picture.kept

```blood
pub fn Picture.kept(picture: Picture) -> [KeptMesh] from { picture }
```

All meshes, with what is to be drawn of each, for the package that does it.

## Picture.globals

```blood
pub fn Picture.globals(picture: Picture, wide: u64, high: u64) -> Vec<f32>
```

The numbers for `Globals` in the shader, for the package that draws.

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
