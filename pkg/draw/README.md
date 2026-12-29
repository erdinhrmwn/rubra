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

## Light

```blood
namespace evening

pub fn main() -> u8 {
    provide { std.sys.Host, rubra.metal.Metal } {
        let picture = rubra.draw.Picture.new()
        let gold = picture.keep_material(rubra.model.Material { metal: 1.0, roughness: 0.3 })
        picture.look(math.Vec3.new(0.0, 2.0, 6.0), math.Vec3.ZERO)
        picture.sun(math.Vec3.new(0.4, -0.3, -1.0), rubra.core.Colour.GOLD, 0.6)
        picture.sky = .Coloured(rubra.draw.ColouredSky { stars: 0.3 })
        picture.fog = rubra.draw.Fog { by: .Thickness(0.02), sky: 1.0 }
        picture.plane(math.Vec3.new(0.0, -1.0, 0.0), 100.0, rubra.core.Colour.GREEN)
        picture.ball(math.Vec3.ZERO, 1.0, rubra.core.Colour.GOLD, gold)
        picture.lamp(rubra.draw.Lamp { at: math.Vec3.new(2.0, 1.0, 2.0), colour: rubra.core.Colour.BLUE })

        let .Ok(card) = try rubra.metal.open() else { return 1 }
        let .Ok(shot) = try card.shoot(picture, 320, 200) else { return 1 }
        std.sys.Stdio.eprintln("${shot.at(160, 100).r}")
    }
    0
}
```

| What | How |
|---|---|
| The sun | `sun(way, colour, strength)`. A strength of 1 makes a white wall that faces it white |
| Lamps | `lamp(Lamp { .. })` in every frame. With a `cone` it is a spot light. Up to 128 shine at once, and each dot only looks at those that reach it. Of more, those closest to the eye shine |
| Materials | `keep_material` once, and then with every cube, ball or mesh that is made of it: rough or metal, clear coat, light through skin, glow, seen from both sides, with holes |
| Pictures on them | `keep_file` for PNG and JPEG or `keep_dots`, and their ids to `keep_material`: colour, bumps, roughness and metal, shade, and glow. A mesh needs no directions for the bumps |
| Shadows | The sun throws them by itself, in two layers by distance. `shadows` has how far they go, how fine and how dark they are |
| Sky | `sky`: one colour, colours from the ground to the zenith with sun, stars and northern lights, or a picture of the game's own. Things are lit by it, and mirrors show it, blurred on rough ones |
| Fog | `fog`: by distance in three ways, on the ground, and mixed with the sky |

Lamps throw no shadows. Mirrors show the sky, and not what stands around them. Glass and other things that are seen through come later in stage 2.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.shader`](../shader/README.md), and [`rubra.model`](../model/README.md) for meshes and materials. Of Blood's own packages: `image` and `math`.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md), and is ticked at the end of its stage.

| Stage | |
|---:|---|
| 2 | `draw.meshes`, `draw.mesh-making`, `draw.instances`, `draw.lights`, `draw.materials`, `draw.maps`, `draw.shadows`, `draw.sky`, `draw.surroundings`, `draw.fog`, `draw.states`, `draw.cameras`, `draw.billboards`, `draw.lines`, `draw.culling`, `draw.particles`, `draw.trails`, `draw.decals`, `draw.picking`, `draw.software` |
| 3 | `draw.figures` |
| 8 | `draw.terrain`, `draw.scatter` |
