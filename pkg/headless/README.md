# rubra.headless

Plays a game without a window and draws its pictures on the CPU, so that a test can press keys, look at what is seen and compare it. It needs neither a screen nor a graphics card.

**When to leave it out:** In a finished game. It is for tests and servers.

## Smallest example

A test plays a game for a second and looks at the picture. It prints `Red is seen in the middle: true`.

```blood
namespace played

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, rubra.headless.Problem } {
    let window = rubra.headless.open("Crate", 160.0, 100.0)
    let place = math.Vec3.new(-3.0, 0.0, 0.0)
    window.input.press(.Right)
    while window.clock.frames < 60 && window.next_frame() {
        place.x = std.f32.min(place.x + window.input.arrows().x * 4.0 * window.seconds, 0.0)
        window.picture.look(math.Vec3.new(0.0, 1.0, 5.0), math.Vec3.ZERO)
        window.picture.cube(place, 1.0, rubra.core.Colour.RED, rubra.draw.UNLIT)
        window.show()
    }
    let shot = window.shoot()?
    std.sys.Stdio.write_out("Red is seen in the middle: ${shot.at(80, 50) == rubra.core.Colour.RED}\n")?
    window.close()
}
```

## What it can do

### Run the loop of a game

`Window` has the names and the rhythm of [`rubra.macos.Window`](../macos/README.md): `next_frame` begins a frame and empties the picture, `show` ends it, and `input`, `picture`, `mixer`,
`seconds` and `clock` lie in it. Both are types of their own, so a game that wants to run on either keeps a frame in a function of those parts:

<!-- at hand: mut window: rubra.headless.Window -->
```blood
fn play(input: rubra.input.Input, mut picture: rubra.draw.Picture, seconds: f32, mut place: math.Vec3) {
    place.x += input.arrows().x * 4.0 * seconds
    picture.cube(place, 1.0, rubra.core.Colour.RED)
}
```

Time is what the test says. Each frame comes `step` seconds after the last one, a sixtieth when nothing else is said, however long the computer took for it. As with a real window the first
frame has a `seconds` of 0, and none has more than a tenth of a second.

### Be the player

What is pressed before `next_frame` belongs to that frame, with everything that [`rubra.input`](../input/README.md) has for it: `press`, `release`, `move_mouse`, `type_text`, `hold_pad`
and `touch`.

```blood
window.input.press(.Space)
assert window.next_frame()
assert window.input.was_pressed(.Space)
window.show()
```

A game that keeps the loop to itself gets a `player`, which is asked at the beginning of each frame, by its number:

```blood
window.player = { mut input, frame =>
    if frame == 10 { input.press(.Space) }
    if frame == 300 {
        input.press(.LeftCommand)
        input.press(.Q)
    }
}
```

It cannot hold on to anything from outside, as Blood keeps no closures that do.

### Drop files, answer dialogs, and see which pages open

`drop_file` is the player who drops a file onto the window. The game takes it with `dropped` and `read`, as with a real window.

```blood
window.drop_file("first.level", [1, 2, 3])
assert window.next_frame()
for file in window.dropped() {
    let bytes = file.read() catch { _ => continue }
    assert file.name == "first.level" && bytes.len() == 3
}
```

A dialog stays open until the test answers it with `choose`. No path in it means that the player wanted nothing. `question` is what the game asked for.

```blood
let _ = window.ask_for_files(rubra.headless.FileQuestion { endings: ["level"] })
assert window.choose(["/somewhere/first.level"])
assert window.chosen() == .Some(["/somewhere/first.level"].to_vec())
```

`open_link` takes and refuses the same as in a real window, and opens nothing. What it took is in `links`:

```blood
window.input.press(.Enter)
assert window.next_frame()
assert window.open_link("https://example.org/coins") && window.links.len() == 1
```

`window.clipboard()` and `set_clipboard` are the calls of a real window, and `window.clipboard` is the field behind them, which a test fills and reads. Files by their name come from `rubra.core.Files.Memory`, see [`rubra.core`](../core/README.md).

### Look at a picture

`Window.shoot` draws what was put into the picture of this frame. Without a window, `Painter.shoot` does the same for any `Picture`. Make one painter and keep it, as it holds the shaders and
pictures that it has seen.

<!-- at hand: picture: rubra.draw.Picture -->
```blood
let painter = rubra.headless.Painter.new() catch { _ => return () }
let shot = painter.shoot(picture, 128, 128) catch { _ => return () }
assert shot.at(64, 64) == rubra.core.Colour.RED
```

`Shot.to_png` makes a file of it. Everything that `rubra.draw` has is drawn: lights, materials with their pictures, shadows, skies, fog, glass, sparks, loose shapes, and shaders of the
game. So is all of `rubra.draw2d`, with text, masks, targets and effects: `shoot_sheet` draws a sheet alone, and `shoot_both` one over a picture. They are the same shaders as on the card, and
not written a second time.

### See whether anything looks different

`Shot.sum` is one number for a whole picture. Write it down in a test, and it tells whether a single dot is another one later. `Shot.compare` says how many dots differ, and by how much:

<!-- at hand: shot: rubra.draw.Shot, before: rubra.draw.Shot -->
```blood
assert shot.compare(before, 2).dots < 5
```

### Listen to nothing

`show` lets the mixer play on for as long as the frame took, so sounds end and music goes on as they would.

## Limits

- **Beside a card.** Of 18 pictures with everything that can be drawn, 15 have at most one dot in 12,288 that is off by more than 2 of 255. The other three have pictures on things that are
  seen from the side. Each card looks into those in its own way, and up to 1 dot in 40 is off by more than 2, and none by more than 12.
- **One sum for one system.** The CPU rounds as it does on every computer of its kind. A sum that was written down on one kind was not tried on another.
- A picture has at most 4096 dots along a side.
- A painter forgets no picture and no shader, so it is for tests and not for days.
- Targets are drawn at once and in full, so large ones are slow.

## How fast it is

By hand, on 29 December 2026 on an Apple M5 in a release build: ground, a ball and a cube in 128 by 128 dots take 4 ms, and 11 ms with the usual shadows of 2048 by 2048 dots in
two layers. In a test, which is built for finding mistakes, it is ten times as much. Fewer dots for shadows make tests faster.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`painter.blood`](painter.blood): what draws on the processor, and what it keeps.
2. [`whole.blood`](whole.blood): the order in which a whole picture comes to be.
3. [`seen.blood`](seen.blood): shadows, things and the sky.
4. [`triangles.blood`](triangles.blood): which dots a triangle covers.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.input`](../input/README.md), [`rubra.draw`](../draw/README.md), [`rubra.audio`](../audio/README.md), and for the shaders
[`rubra.shader`](../shader/README.md) and [`rubra.model`](../model/README.md). Of Blood's own packages: `math`, and `image` for PNG files.
