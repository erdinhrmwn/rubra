# rubra.shader

Turns one shader, written in WGSL, into what the graphics system of each computer wants, so that a game writes it once. What is wrong in it is told with its line, before any card sees it.

**When to leave it out:** Games that use the ready materials and effects never see it.

## Smallest example

A shader that paints everything red. It prints what Metal wants for it.

```blood
namespace painted

priv const RED: str = """
@vertex
fn see(@location(0) place: vec3f) -> @builtin(position) vec4f { return vec4f(place, 1.0); }

@fragment
fn paint() -> @location(0) vec4f { return vec4f(1.0, 0.0, 0.0, 1.0); }
"""

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, rubra.shader.Mistake } {
    let red = rubra.shader.read(RED)?
    std.sys.Stdio.write_out(red.to_metal())?
}
```

## What it can do

It reads the part of WGSL that pictures need:

- structs, constants, functions, `if`, `for`, `while`, `loop`, `break`, `continue`, `discard`
- numbers with and without a sign, truth values, vectors, matrices and arrays
- lists of numbers in `uniform` and `storage`, textures that are flat, in layers, around a place or of depths, and samplers
- the functions for calculating, and those that look into textures, also with chosen sizes and with comparison

### Find a mistake before the card sees it

<!-- at hand: source: str -->
```blood
let shader = rubra.shader.read(source) catch {
    wrong => {
        let told = "line ${wrong.line}: ${wrong.why}"
        return
    }
}
```

It knows the type of every value, so it finds names that do not exist, values that do not fit and things that may not change. A name that WGSL keeps for itself, such as `from` or `filter`, is refused as well: Metal takes most of them, and a browser none.

### Lay out numbers for it

`size_of` says how many bytes a struct has as the card sees it. Whoever fills a list can compare that with its own.

### Run it on the CPU

`to_program` makes a function of a shader ready to run without a card, for four dots at once. [`rubra.headless`](../headless/README.md) draws whole pictures with it, and compares them with those of
the card.

<!-- at hand: shader: rubra.shader.Shader -->
```blood
let paint = shader.to_program("paint") catch { wrong => return }
let given = rubra.shader.Given.new()
paint.begin(given)
let _ = paint.run(given, std.simd.boolx4.splat(true))
let red = std.simd.f32x4.to_array(paint.get(paint.gives[0].first))
```

### Write it for a browser without WebGPU

A browser with WebGPU takes WGSL as it is. `to_glsl` writes the same shader for WebGL 2, which has no lists of numbers and no samplers of their own. A list becomes a picture whose dots are its numbers, and a texture becomes one with its sampler. `places` says what has to be handed over, and
under which name.

<!-- at hand: shader: rubra.shader.Shader -->
```blood
let glsl = shader.to_glsl("see", "paint") catch { wrong => return }
for one in glsl.places {
    let what = "${one.name} is what the shader has at @binding(${one.number})"
}
```

It refuses what WebGL 2 cannot do: textures that are handed to a function, lists of lists, and a matrix with two rows in `uniform`.

## Limits

`switch`, pointers, `alias`, `arrayLength` and shaders that calculate without a picture are not known, and say so. Resources belong to `@group(0)`. Lists of numbers and samplers have
numbers below 16, and textures below 32.
So that no text of a game ends the program, more than 256 values within each other, more than 32 functions that call each other, more than 64 structs within each other and a value of more
than 1,048,576 numbers are refused; a list without a length in `var<storage>` may be longer. It writes for Metal and for WebGL 2. The other systems come with stage 10.

## What it needs

No other package of Rubra. Of Blood's own packages: `shader`, which splits the text into words.
