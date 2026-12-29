# rubra.scene2d

> **Not built yet.** Its first stage is 6. The page follows [the outline for packages](../../docs/package-page.md), and grows with the package.

Puts a flat game on one stage: bodies, looks, maps of tiles, somebody who runs, and time, by hand or from a level.

**When to leave it out:** A puzzle or a card game, where nothing falls. That needs only [`rubra.draw2d`](../draw2d/README.md). A game in 3D takes [`rubra.scene`](../scene/README.md).

## Smallest example

A ball falls onto the ground. It prints `The ball rests 0.5 metres above the ground`. It was compiled against a stand-in, and is marked as text until the package is there.

```text
namespace flat

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let stage = rubra.scene2d.Stage.new()
    let ground = rubra.physics2d.Shape.Box(math.Vec2.new(10.0, 0.5))
    stage.add(rubra.physics2d.Body.fixed(ground, math.Vec2.new(0.0, 0.5)))
    let falling = rubra.physics2d.Body.loose(.Ball(0.5), math.Vec2.new(0.0, -4.0), 300.0)
    let ball = stage.add(falling, rubra.scene2d.Look { colour: rubra.core.Colour.GOLD })

    for _ in 0..180 { stage.step() }

    let .Some(place) = stage.position(ball) else { return }
    let height = (place.y * -10.0).round() / 10.0
    std.sys.Stdio.write_out("The ball rests $height metres above the ground\n")?
}
```

## How it is meant

- **It is used like the stage in 3D.** `add`, `step`, `advance`, `position` and `draw` do the same, so whoever knows one knows the other. Places are a `Vec2` in place of a `Vec3`, and **`y` goes down**, as on the screen.
- **No package for 3D comes along.** That is why there are two stages. A flat game stays small, which counts most in a browser.
- **Metres and not dots.** The stage has a scale that says how many points of the window a metre has, and pictures are drawn by it. So a game looks the same in a window of any size.
- **A map of tiles is drawn and stood upon from one place.** `rubra.draw2d` and `rubra.physics2d` each have their own tiles, and the stage keeps both the same when one is changed.
- **A level becomes a stage**, as in 3D: [`rubra.core`](../core/README.md) reads the file, and this package builds what is in it. How flat levels are written is settled in [docs/levels.md](../../docs/levels.md#flat-levels).
- **Without a window it does the same**, so a test can play the game.

**Needs, once complete:** [`rubra.core`](../core/README.md), [`rubra.physics2d`](../physics2d/README.md), [`rubra.draw2d`](../draw2d/README.md).

## What is missing

Everything. Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 6 | `game.flat-stage` |
