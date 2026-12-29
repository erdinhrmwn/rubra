# rubra.macos

> **Being built.** The page grows with the package.

Runs a game on a Mac: window, loudspeaker, gamepads, files and clipboard.

**When to leave it out:** On other systems, which have a package of their own.

## Smallest example

A window with a crate that turns, until it is closed. The arrow keys push it around.

<!-- opens a window -->
```blood
namespace turning

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("Turning") else { return 1 }
        let place = math.Vec3.ZERO
        while window.next_frame() {
            let way = window.input.arrows()
            place = place.add(math.Vec3.new(way.x, 0.0, -way.y).scale(3.0 * window.seconds))

            window.picture.look(math.Vec3.new(0.0, 4.0, 6.0), math.Vec3.ZERO)
            window.picture.plane(math.Vec3.new(0.0, -0.5, 0.0), 20.0, rubra.core.Colour.GREEN)
            window.picture.cube(place, 1.0, rubra.core.Colour.RED)
            window.show()
        }
        window.close()
    }
    0
}
```

## What it needs

[`rubra.metal`](../metal/README.md), [`rubra.input`](../input/README.md), [`rubra.audio`](../audio/README.md), and what those need. Of Blood's own packages: `math`.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md), and is ticked at the end of its stage.

| Stage | |
|---:|---|
| 2 | `sys.macos` |
