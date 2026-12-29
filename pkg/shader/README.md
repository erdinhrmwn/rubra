# rubra.shader

> **Being built.** The page grows with the package.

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

## What it needs

No other package of Rubra. Of Blood's own packages: `shader`, which splits the text into words.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md), and is ticked at the end of its stage.

| Stage | |
|---:|---|
| 2 | `draw.shaders`, `draw.ready-shaders` |
| 4 | `draw2d.shaders` |
