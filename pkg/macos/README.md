# rubra.macos

Runs a game on a Mac: window, loudspeaker, gamepads, files, clipboard, and links to pages.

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
let _ = window.set_clipboard("seed 4711")
let seed = window.clipboard() ?? ""
```

A window of [`rubra.headless`](../headless/README.md) has the same two calls. `rubra.macos.clipboard` and `set_clipboard` do the same without a window.

### Read the files of the game, and keep something

`Host` brings the service [`rubra.core.Files`](../core/README.md). A game names its files, and says nowhere where they are:

<!-- at hand: score: u8; needs: rubra.macos.Host -->
```blood
let level = rubra.core.Files.read("levels/first.toml") catch { wrong => {
    std.sys.Stdio.eprintln("${wrong.file}: ${wrong.why}")
    return
} }
rubra.core.Files.keep("best", [score]) catch { wrong => std.sys.Stdio.eprintln("not saved: ${wrong.why}") }
let best = rubra.core.Files.recall("best") ?? .None
```

| | Where it is |
|---|---|
| What came with the game | the folder that the variable `RUBRA_GAME` names, which `rubra play` sets to `games/NAME`; else `Contents/Resources` of the `.app`; else the folder of the program |
| What it keeps | `~/Library/Application Support/NAME`, with the name of that folder, of the `.app`, or of the program |

- A name only goes down into folders. A link in the folder that leads out of it is refused as well.
- `list` goes through the folders below, and leaves out names that begin with a dot. It does not go into folders behind a link.
- `stamp` changes with every save, also when an editor puts a new file in the place of the old one.
- `keep` writes beside the old file, flushes that, and then puts it in its place in one step. When there is no room or no permission it fails with the reason, and what was there before stays.

`folders` says where both are, for a line that shows the player where the saves lie. `FilesIn` takes two folders of your own, such as for a program that keeps things elsewhere:

<!-- at hand: throw_away: str; needs: rubra.macos.Host -->
```blood
let own = rubra.macos.Folders { game: rubra.macos.folders().game, data: throw_away.clone() }
provide { rubra.macos.FilesIn(own) } {
    let _ = rubra.core.Files.recall("best") ?? .None
}
```

### Take files that are dropped onto the window

They are there in the frame after the player let go. They come once, and wait until the game asks.

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
for file in window.dropped() {
    if !file.name.ends_with(".level") { continue }
    let bytes = file.read() catch { wrong => {
        std.sys.Stdio.eprintln("${wrong.file}: ${wrong.why}")
        continue
    } }
    std.sys.Stdio.eprintln("${file.name} has ${bytes.len()} bytes")
}
```

What is in them comes from anywhere, so look at it with care. `file.path` says where it lies.

### Open a page in the browser

<!-- at hand: mut window: rubra.macos.Window, is_clicked: bool; needs: rubra.macos.Host -->
```blood
if is_clicked && !window.open_link("https://example.org/coins") {
    std.sys.Stdio.eprintln("the page did not open")
}
```

It takes `https://`, `http://` and `mailto:`, and nothing else: no files, no programs, no spaces and no signs outside of ASCII, and at most 2048 letters. It opens one page for each time that the player pressed a key or a button,
within a second after it. So a level cannot open pages by itself. `rubra.core.is_link` says beforehand whether an address would be taken.

## Limits

**Files:** 512 MB at most for each, read or kept. A Mac finds `Crate.glb` also as `crate.glb`, and other systems do not. Whoever has a link among the folders in `RUBRA_GAME` cannot list what is behind it. **Dropped files:** 1024 may wait. A drop that would be more is refused as a whole. Text and pictures out of other programs
cannot be dropped, only files and folders, and `read` refuses folders.

`wants_raw_mouse` of [`rubra.input`](../input/README.md) reads what macOS tells beside the usual way since 10.15. It was tested with events that a program made, and not with a mouse.

One window for each game. Sound is mixed on a thread of macOS, 21 milliseconds ahead, whatever the game does meanwhile. It follows the player to other loudspeakers, and one that stopped is opened again within half a second. Without any the game goes on in silence, and looks for one every two seconds. A window that nobody sees draws nothing and rests. Gamepads are read, but shaking one was never tried on a real
one. It was tried on macOS 27 with an M5 alone.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`window.blood`](window.blood): a window with a game in it, frame by frame.
2. [`view.blood`](view.blood): the inside of the window, which macOS calls back.
3. [`events.blood`](events.blood): what happens in it becomes what the player did.
4. [`speaker.blood`](speaker.blood): the loudspeaker.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.metal`](../metal/README.md), [`rubra.input`](../input/README.md), [`rubra.audio`](../audio/README.md), and what those need. Of Blood's own packages: `math`.
