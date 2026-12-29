# rubra.draw

> **Being built.** The page grows with the package.

Draws a world in 3D: lights, shadows, materials, sky, weather, particles and marks, and leaves out what nobody sees. A game fills a `Picture` in each frame, and the package for its system
puts that on the screen.

**When to leave it out:** A flat game needs only `rubra.draw2d`.

## Smallest example

A red crate on green ground, in the light of the sun. It prints how red the middle of the picture is, from 0 to 255.

```blood
namespace crate

pub fn main() -> u8 {
    provide { std.sys.Host, rubra.metal.Metal } {
        let picture = rubra.draw.Picture.new()
        picture.look(math.Vec3.new(3.0, 2.0, 5.0), math.Vec3.ZERO)
        picture.sun(math.Vec3.new(-1.0, -2.0, -1.5))
        picture.plane(math.Vec3.new(0.0, -0.5, 0.0), 20.0, rubra.core.Colour.GREEN)
        picture.cube(math.Vec3.ZERO, 1.0, rubra.core.Colour.RED)

        let .Ok(card) = try rubra.metal.open() else { return 1 }
        let .Ok(shot) = try card.shoot(picture, 320, 200) else { return 1 }
        std.sys.Stdio.eprintln("${shot.at(160, 100).r}")
    }
    0
}
```

## What it needs

[`rubra.core`](../core/README.md), [`rubra.shader`](../shader/README.md), and [`rubra.model`](../model/README.md) for meshes and materials. Of Blood's own packages: `math`.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md), and is ticked at the end of its stage.

| Stage | |
|---:|---|
| 2 | `draw.meshes`, `draw.mesh-making`, `draw.instances`, `draw.lights`, `draw.materials`, `draw.maps`, `draw.shadows`, `draw.sky`, `draw.surroundings`, `draw.fog`, `draw.states`, `draw.cameras`, `draw.billboards`, `draw.lines`, `draw.culling`, `draw.particles`, `draw.trails`, `draw.decals`, `draw.picking`, `draw.software` |
| 3 | `draw.figures` |
| 8 | `draw.terrain`, `draw.scatter` |
