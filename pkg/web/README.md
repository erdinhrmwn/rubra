# rubra.web

Runs the same game in a browser, from the same `main.blood`.

**When to leave it out:** When a game stays on the desktop. A game never names this package itself: `rubra serve` puts it in the place of [`rubra.macos`](../macos/README.md).

## Smallest example

A ball that hops. This is the whole `main.blood` of a game called `hop`, on the Mac and in a browser:

<!-- opens a window -->
```blood
namespace hop

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("Hop") else { return 1 }
        let (place, speed) = (math.Vec3.ZERO, 0.0f32)
        while window.next_frame() {
            if window.input.was_pressed(.Space) && place.y == 0.0 { speed = 6.0 }
            speed -= 15.0 * window.seconds
            place.y = std.f32.max(place.y + speed * window.seconds, 0.0)
            window.picture.look(math.Vec3.new(0.0, 2.0, 6.0), math.Vec3.ZERO)
            window.picture.plane(math.Vec3.new(0.0, -0.5, 0.0), 20.0, rubra.core.Colour.GREEN)
            window.picture.ball(place, 0.5, rubra.core.Colour.GOLD)
            window.show()
        }
        window.close()
    }
    0
}
```

`rubra serve hop` builds the page, and shows it on this computer at an address that nobody else can reach. What the game prints is in the console of the browser.

## What it can do

`Window` has the names of [`rubra.macos.Window`](../macos/README.md): `open`, `next_frame`, `show`, `picture`, `seconds`, `wide`, `high`, `sharpness`, `clock`, `sheet`, `shoot`, `quit`, `stay`, `set_title`, `set_full_screen`, `is_full_screen` and `close`, and for pictures that a game draws into `target`, `paint_into`,
`paint_sheet_into`, `paint_both_into`, `read_target`, `has_target` and `drop_target`. `Host` brings what a game asks of its system: the console, the clock, and the files beside the game.

What is seen is all there: 3D pictures with their materials and shaders of the game, the sheet with text, masks and effects, and targets. It looks as on the Mac.

## How it works

- **The loop of a game stays.** A browser wants to be asked for each frame, and nothing on a page moves while a program runs. So `next_frame` lets the browser put the whole program aside until the next
  frame is due, and go on in the middle of the loop. Browsers call this JSPI. Everything that a game remembers stays where it is, and no game has to be divided for it.
- **A page needs Chrome 137, Firefox 153 or Safari 27, or a later one**, as older ones cannot do that. Whoever has an older one is told to bring it up to date.
- **The command puts `rubra.web` in the place of `rubra.macos`** in a copy of the game, as both have the same names. What a browser cannot do has the same name too, and says so when it is asked.
- **WebGPU comes first, and WebGL 2 is to come after it.** Shaders are written in WGSL, which is the language of WebGPU, so nothing has to be translated. WebGL 2 has another language and no lists for its shaders. It needs
  a second writer in `rubra.shader`, and figures and lamps have to read their numbers out of pictures.
- **What WebGPU leaves out is drawn.** It makes no smaller sizes of a picture, and does not join the samples of depths. A small shader does each in a pass of its own.
- **Files are there before `main`.** The page fetches everything beside the game and shows how far it is. So `game.assets` is the same as on the Mac. Loading beside the game comes with stage 8.
- **What is saved** is to be kept in memory and written into the storage of the browser (IndexedDB) after the frame, so that a game does not wait for it.
- **Sound is to be mixed on the page**, 70 milliseconds ahead, and played by the thread that browsers have for it. Memory shared between threads would be faster, but asks for settings that many hosts do not give.
- **JavaScript only hands things on**: the card, keys, fingers, gamepads, sound, files, storage and links. No game writes any.

## What is different there

| | |
|---|---|
| Sound, full screen and holding the pointer | They begin with a click or a key, and not before |
| Leaving | A page cannot end itself, so the menu has no "Quit" there |
| A page that nobody sees | It gets no frames. The game rests, as a hidden window does |
| Threads | One. What Rubra does on several threads elsewhere is done one after the other |
| Memory | What a game lets go of is used again, but not given back to the browser |
| Saved games | Whoever clears the storage of the browser loses them |

## Limits

- A picture has at most 8192 dots along a side.
- It is one program on one thread, as in every browser.
- Older browsers than those above only see a message.

## How it is tested

`rubra web` runs the tests of [`rubra.metal`](../metal/README.md) in a Chrome without a window, with the card of the browser in the place of that of the Mac. They say what light, glass, letters, masks and effects have to
look like, and compare most of it dot by dot with the CPU. 137 of its 142 tests run there and pass, with the same limits as on the Mac. The five others ask for something that only a Mac has. `rubra check` does it as well. Without Chrome it says that nobody has looked.

Before that, on 30 December 2026 with Blood 0.0.26, 210 boxes that fall for 300 steps ended at the same places as on the Mac, to the last bit. So a replay from the Mac should end the same way in a browser.

## What it needs

[`rubra.shader`](../shader/README.md), [`rubra.draw`](../draw/README.md), [`rubra.draw2d`](../draw2d/README.md), [`rubra.model`](../model/README.md), [`rubra.input`](../input/README.md), [`rubra.audio`](../audio/README.md). To build a page also `wasm-ld`, which `brew install lld` brings, or Rust, which brings it along.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 7 | `sys.web` |

For now nothing is heard, no key arrives, and nothing is saved. "Collect the Balls" and "Breakout" can be built and seen as they are, but not played. A game that asks for the clipboard, for files that are dropped on it, or for a link
cannot be built yet. All of it was looked at in Chrome, and not in Firefox or Safari.
