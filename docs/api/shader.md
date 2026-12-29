# rubra.shader

Everything that a game can use. How to use it is on [its page](../../pkg/shader/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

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
