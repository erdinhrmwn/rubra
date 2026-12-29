# rubra.macos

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

## What it can do

### Open a window and play in it

`next_frame` takes in what the player did and says whether the game goes on, and `show` draws. `window.input`, `window.picture` and `window.mixer` are those of `rubra.input`, `rubra.draw` and
`rubra.audio`. `window.seconds` is how long the last frame took, and never more than a tenth of a second.

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
window.set_title("Level 2")
window.set_full_screen(!window.is_full_screen())
let .Ok(shot) = try window.shoot() else { return }
```

### Ask before the window closes

<!-- at hand: mut window: rubra.macos.Window, is_saved: bool; needs: rubra.macos.Host -->
```blood
if window.wants_close() && !is_saved { window.stay() }
```

### Ask for files

The game goes on while the dialog is open, and looks in each frame whether there is an answer. It is empty when the player wanted nothing.

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
if window.input.shortcut(.O) {
    window.ask_for_files(rubra.macos.FileQuestion { text: "Which level?", endings: ["level"] })
}
if window.chosen() is .Some(paths) {
    for path in paths { std.sys.Stdio.eprintln(path) }
}
```

`ask_where_to_save` does the same for a new file.

### Copy and paste

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
let _ = rubra.macos.set_clipboard("seed 4711")
let seed = rubra.macos.clipboard() ?? ""
```

## Limits

One window for each game. Sound is mixed on a thread of macOS, 21 milliseconds ahead, whatever the game does meanwhile. It follows the player to other loudspeakers, and one that stopped is opened again within half a second. Without any the game goes on in silence, and looks for one every two seconds. A window that nobody sees draws nothing and rests. Gamepads are read, but shaking one was never tried on a real
one. It was tried on macOS 27 with an M5 alone.

## What it needs

[`rubra.metal`](../metal/README.md), [`rubra.input`](../input/README.md), [`rubra.audio`](../audio/README.md), and what those need. Of Blood's own packages: `math`.
