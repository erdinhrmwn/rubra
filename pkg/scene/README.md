# rubra.scene

> **Not built yet.** Its first stage is 6. The page follows [the outline for packages](../../docs/package-page.md), and grows with the package.

Puts a game in 3D on one stage: bodies, looks, figures and time, by hand or from a level.

**When to leave it out:** A game that keeps its own order, or uses a single package. A flat game takes [`rubra.scene2d`](../scene2d/README.md).

## Smallest example

A ball falls onto the ground. It prints `The ball rests 0.5 metres above the ground`. It was compiled against a stand-in, and is marked as text until the package is there.

```text
namespace dropped

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let stage = rubra.scene.Stage.new()
    let ground = rubra.physics.Shape.Box(math.Vec3.new(10.0, 0.5, 10.0))
    stage.add(rubra.physics.Body.fixed(ground, math.Vec3.new(0.0, -0.5, 0.0)))
    let falling = rubra.physics.Body.loose(.Ball(0.5), math.Vec3.new(0.0, 4.0, 0.0), 300.0)
    let ball = stage.add(falling, rubra.scene.Look { colour: rubra.core.Colour.GOLD })

    for _ in 0..180 { stage.step() }

    let .Some(place) = stage.position(ball) else { return }
    let height = (place.y * 10.0).round() / 10.0
    std.sys.Stdio.write_out("The ball rests $height metres above the ground\n")?
}
```

## How it is meant

- **A `Stage` holds what each game has**: who is there, the bodies, the looks, the figures that walk, and the fixed steps. `stage.world` and `stage.looks` are open, so a game is never locked in.
- **`step` goes on by one step, `advance` by the time of a frame.** Tests take the first, games the second. `advance(0.0)` stands still, which is all that a pause needs.
- **Without a window it does the same.** So a game can be tested by playing it.
- **`stage.draw(camera, mut window.picture)`** draws everything between the last two steps. A game can draw more before and after it.
- **The components of a game stay in stores of its own**, as Blood cannot tell types apart while a program runs. The stage knows only those of Rubra. When a thing is taken off the stage, the game is
  told, so that it can empty its stores.
- **A level becomes a stage.** [`rubra.core`](../core/README.md) reads the file, and this package builds what is in it, as often as wanted. It tells the reader which components it knows, such as `body` and
  `look`, in the same way as a game does with its own. Things are asked for by the id that they have in the file. How that file is written is settled in [docs/levels.md](../../docs/levels.md).

**Needs, once complete:** [`rubra.core`](../core/README.md), [`rubra.physics`](../physics/README.md), [`rubra.character`](../character/README.md), [`rubra.camera`](../camera/README.md), [`rubra.draw`](../draw/README.md), [`rubra.model`](../model/README.md).

## What is missing

Everything. Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 6 | `game.stage`, `game.hanging` |
| 18 | `game.streaming`, `game.far-people` |
