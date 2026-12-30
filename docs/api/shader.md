# rubra.shader

Everything that a game can use. How to use it is on [its page](../../pkg/shader/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Wanted

```blood
@derive(Copy, Eq, Show)
pub enum Wanted {
    /// `var<uniform>`
    Numbers
    /// `var<storage, read>`
    List
    Picture
    PicturesInLayers
    PictureAround
    Depths
    DepthsInLayers
    Sampler
    /// A sampler that compares depths.
    ComparingSampler
}
```

What belongs to an `@binding`.

## Binding

```blood
@derive(Copy, Eq, Show)
pub struct Binding { pub number: u64, pub wants: Wanted }
```

The number in `@binding`, and what has to be there.

## Shader.bindings

```blood
pub fn Shader.bindings(shader: Shader) -> Vec<Binding>
```

Everything that the shader declares, in the order of the numbers, whether or not each stage uses it.

## read

```blood
pub fn read(source: str) -> Shader fails { Mistake }
```

Reads a shader and looks for mistakes, which are told with their line.

```blood
let water = rubra.shader.read(SOURCE)?

```
It knows the part of WGSL that pictures need: functions for corners and for dots, structs, lists, vectors,
matrices, textures and samplers. What it does not know, such as pointers or shaders that only compute, it
says so.

## Glsl

```blood
pub struct Glsl {
    /// The text for corners and the one for dots.
    pub corners: str
    pub dots: str
    /// What has to be handed over, for both.
    pub places: Vec<GlslPlace>
}
```

A shader for WebGL 2.

## GlslPlace

```blood
@derive(Eq)
pub struct GlslPlace {
    /// What it is called there: a block of numbers, a list, or a texture.
    pub name: str
    pub wants: Wanted
    /// The number in `@binding`, and for a texture that of its sampler, if it is looked into with one.
    pub number: u64
    pub sampler: Option<u64>
}
```

Something that is handed to a shader of WebGL 2.

## LIST_WIDE

```blood
pub const LIST_WIDE: u64 = 2048
```

How wide the picture of a list is, in dots of four numbers.

## Shader.to_glsl

```blood
pub fn Shader.to_glsl(shader: Shader, corners: str, dots: str) -> Glsl fails { Mistake }
```

The shader for WebGL 2, of its function for corners and the one for dots, which may be empty. It fails for
the few things that WebGL 2 cannot do.

## Shader.to_metal

```blood
pub fn Shader.to_metal(shader: Shader) -> str
```

The whole shader for Metal. Its functions for corners and dots have the names that `metal_name` gives.

## metal_name

```blood
pub fn metal_name(name: str) -> str
```

The name that a function of a shader has in Metal.

## Shader.size_of

```blood
pub fn Shader.size_of(shader: Shader, name: str) -> Option<u64>
```

How many bytes the struct `name` of a shader takes, so that a game can see whether it hands over as many.

## Carries

```blood
@derive(Copy, Eq)
pub enum Carries {
    /// `@location` with its number.
    Place(u64)
    /// The place on the screen: of a corner before it is divided by its fourth number, and of a dot in dots
    /// from the upper left, with its depth.
    Position
    /// The number of the corner, and that of the thing.
    CornerNumber
    ThingNumber
    /// Whether the front of a triangle is seen.
    IsFront
    Depth
}
```

What a number is that goes into a function of a shader or comes out of it.

## Carried

```blood
@derive(Copy)
pub struct Carried {
    pub what: Carries
    pub first: u64
    pub parts: u64
    /// Whether it is the same all over a triangle, as its first corner has it.
    pub is_flat: bool
}
```

A value on its way into or out of a program: `parts` numbers from `first` on.

## Program

```blood
pub struct Program {
    /// What it takes, and what it gives.
    pub takes: Vec<Carried>
    pub gives: Vec<Carried>
}
```

A function of a shader that is ready to run, with the memory that it needs. Keep it, as it takes a while
to make.

## Shader.to_program

```blood
pub fn Shader.to_program(shader: Shader, name: str) -> Program fails { Mistake }
```

Makes one of the functions of a shader ready to run, which has `@vertex` or `@fragment` before it.

```blood
let paint = rubra.shader.read(SOURCE)?.to_program("paint")?
paint.begin(given)
let _ = paint.run(given)

```
It does what the card would do, but for what every card does in its own way: the last digits of numbers,
and what comes of a division by 0. It fails for a shader that is far too long.

## Program.begin

```blood
pub fn Program.begin(mut program: Program, given: Given)
```

Takes in the lists of numbers. Call it before the first dot, and again whenever numbers were given anew.
What is the same for all dots is worked out here.

## Program.put

```blood
pub fn Program.put(mut program: Program, place: u64, four: simd<f32, 4>)
```

Puts four numbers into a place of `takes`, one for each dot: the upper left one, the one to its right,
and the two below.

## Program.put_whole

```blood
pub fn Program.put_whole(mut program: Program, place: u64, four: [u32; 4])
```

The same for whole numbers.

## Program.put_whether

```blood
pub fn Program.put_whether(mut program: Program, place: u64, is_so: bool)
```

The same for something that is so or not.

## Program.get

```blood
pub fn Program.get(program: Program, place: u64) -> simd<f32, 4>
```

Four numbers from a place of `gives`.

## Program.run

```blood
pub fn Program.run(mut program: Program, given: Given, wanted: simd<bool, 4>) -> simd<bool, 4>
```

Runs the function for what was put in. `wanted` says which of the four anybody will see: the others are
only there to tell how fast something changes. Those come back that were wanted and not left out with
`discard`. It asks for no memory.

## Beyond

```blood
@derive(Copy, Eq)
pub enum Beyond {
    /// The same picture once more.
    Again
    /// The picture as a mirror shows it.
    Mirrored
    /// The colour of its edge.
    Edge
}
```

What there is beside a picture when a shader looks past its edge.

## Sampler

```blood
@derive(Copy, Eq)
pub struct Sampler {
    /// To the right and to the left, and below and above.
    pub right: Beyond = .Again
    pub below: Beyond = .Again
    /// Whether dots are mixed where the picture is seen larger than it is, and where it is seen smaller.
    pub is_smooth_when_larger: bool = true
    pub is_smooth_when_smaller: bool = true
    /// How often it looks at most where a picture is seen from the side, so that it stays sharp.
    pub looks: u64 = 1
}
```

How a shader looks into a picture.

## Image

```blood
pub struct Image {
    /// How far away something is, for each dot from the upper left, layer after layer. A picture of colours
    /// has none.
    pub depths: Vec<f32>
    /// Red, green, blue and how solid it is for each dot, as amounts of light that may go beyond 1. Only a
    /// picture from `with_light` has these.
    pub lights: Vec<f32>
}
```

A picture with all its smaller sizes, or depths, as a shader looks into them. It may have several layers
that lie behind each other. A cube has six of them.

## Image.from_dots

```blood
pub fn Image.from_dots(
    dots: [u8],
    wide: u64,
    high: u64,
    is_for_eyes: bool,
    layers: u64 = 1,
) -> Image requires wide > 0 && high > 0 && layers > 0 && dots.len() == wide * high * layers * PARTS_OF_DOT
```

A picture of `wide` by `high` dots with red, green, blue and how solid it is for each, layer after layer.
When it `is_for_eyes`, its numbers are decoded into amounts of light, as those of colours have to be.

## Image.from_sizes

```blood
pub fn Image.from_sizes(
    sizes: Vec<Vec<u8>>,
    wide: u64,
    high: u64,
    is_for_eyes: bool,
) -> Image requires wide > 0 && high > 0 && !sizes.is_empty()
```

A picture whose smaller sizes are made already: the dots of `wide` by `high`, and then those of half the
size each, rounded down. There may be fewer than down to a single dot.

## Image.with_depths

```blood
pub fn Image.with_depths(
    wide: u64,
    high: u64,
    layers: u64 = 1,
    depth: f32 = 0.0,
) -> Image requires wide > 0 && high > 0 && layers > 0
```

Room for depths, which are all the same at first.

## Image.with_light

```blood
pub fn Image.with_light(
    move lights: Vec<f32>,
    wide: u64,
    high: u64,
    has_sizes: bool = false,
) -> Image requires wide > 0 && high > 0 && lights.len() == wide * high * PARTS_OF_DOT
```

A picture of light in the place of colours, with four numbers for each dot. With `has_sizes` smaller ones
are made of it.

## Given

```blood
pub struct Given {
    /// All pictures and depths that there are.
    pub images: Vec<Image>
    /// Which of `images` lies at the number of a texture.
    pub image_at: [u64; 32]
    /// How they are looked into, by the number of the sampler.
    pub samplers: [Sampler; 16]
}
```

Everything that a shader is given, each by the number of its `@binding`. Pictures are kept apart from
their numbers, so that one can be used at several of them.

## Given.new

```blood
pub fn Given.new() -> Given
```

Nothing is given yet.

## Given.give

```blood
pub fn Given.give(mut given: Given, number: u64, numbers: [f32]) requires number < MOST_RESOURCES
```

Gives numbers for a `var<uniform>` or `var<storage>`, as they would lie on a card.

## Given.give_whole

```blood
pub fn Given.give_whole(mut given: Given, number: u64, numbers: [u32]) requires number < MOST_RESOURCES
```

The same with whole numbers.

## Mistake

```blood
pub struct Mistake { pub line: u64, pub why: str }
```

What is wrong in a shader, and where.

## Shader

```blood
pub struct Shader {
}
```

A shader that was read and has no mistakes that could be found.
