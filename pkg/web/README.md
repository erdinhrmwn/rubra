# rubra.web

> **Not built yet.** Its first stage is 7. The page follows [the outline for packages](../../docs/package-page.md), and grows with the package.

Runs the same game in a browser, with two functions of its own.

**When to leave it out:** When a game stays on the desktop.

## Smallest example

A ball that hops, on the Mac and in a browser. It was compiled for both against a stand-in, and is marked as text until the package is there. The game is in `hop.blood`:

```text
namespace hop

pub struct Hop { place: math.Vec3, speed: f32 }

pub fn Hop.new() -> Hop { Hop { place: math.Vec3.ZERO, speed: 0.0 } }

/// One frame, wherever the game runs.
pub fn Hop.frame(mut hop: Hop, input: rubra.input.Input, mut picture: rubra.draw.Picture, seconds: f32) {
    if input.was_pressed(.Space) && hop.place.y == 0.0 { hop.speed = 6.0 }
    hop.speed -= 15.0 * seconds
    hop.place.y = std.f32.max(hop.place.y + hop.speed * seconds, 0.0)
    picture.look(math.Vec3.new(0.0, 2.0, 6.0), math.Vec3.ZERO)
    picture.plane(math.Vec3.new(0.0, -0.5, 0.0), 20.0, rubra.core.Colour.GREEN)
    picture.ball(hop.place, 0.5, rubra.core.Colour.GOLD)
}
```

In `main.blood` the loop of the Mac calls `game.frame(window.input, mut window.picture, window.seconds)`. The browser gets `web.blood`:

```text
namespace hop.web

pub fn open(mut page: rubra.web.Page) -> Option<hop.Hop> { .Some(hop.Hop.new()) }

pub fn frame(mut page: rubra.web.Page, mut game: hop.Hop) {
    game.frame(page.input, mut page.picture, page.seconds)
}
```

`rubra serve hop` builds the page and shows it on this computer. `rubra pack hop web` makes the zip for a host of games.

## How it is meant

- **A page has no loop of its own.** On the Mac a game asks for the next frame. A browser calls the game, and nothing on the page moves before the game has returned. So all that a game remembers is in one
  struct, and all that happens in a frame in one function. Whoever keeps to that from the first day has nothing to change here.
- **A `Page` has the names of a `Window`**: `input`, `picture`, `sheet`, `mixer` and `seconds`.
- **WebGPU comes first, and WebGL 2 after it.** Shaders are written in WGSL, which is the language of WebGPU, so nothing has to be translated. WebGL 2 has another language and no lists for its shaders. It needs
  a second writer in `rubra.shader`, and figures and lamps have to read their numbers out of pictures.
- **Files are there before `open`.** The page fetches everything beside the game and shows how far it is. So `game.assets` is the same as on the Mac. Loading beside the game comes with stage 8.
- **What is saved** is kept in memory and written into the storage of the browser (IndexedDB) after the frame, so that a game does not wait for it.
- **Sound is mixed on the page**, 70 milliseconds ahead, and played by the thread that browsers have for it. Memory shared between threads would be faster, but asks for settings that many hosts do not give.
- **JavaScript only hands things on**: the card, keys, fingers, gamepads, sound, files, storage and links. No game writes any.
- **The entry of each page is made by the command** and taken away afterwards. Functions for JavaScript have to be in the package that is built, and a game that another package needs cannot be built for
  the Mac.

## What is different there

| | |
|---|---|
| Sound, full screen and holding the pointer | They begin with a click or a key, and not before |
| Leaving | A page cannot end itself, so the menu has no "Quit" there |
| A page that nobody sees | It gets no frames. The game rests, as a hidden window does |
| Threads | One. What Rubra does on several threads elsewhere is done one after the other |
| Memory | What a game lets go of is used again, but not given back to the browser |
| Saved games | Whoever clears the storage of the browser loses them |

## What was tried before the code

On 30 December 2026, on an M5 with Blood 0.0.26. These are trials by hand. Numbers that anybody can repeat come with the stage.

| | |
|---|---|
| `core`, `input`, `camera`, `physics`, `model`, `audio`, `draw`, `shader` and `headless` | All can be built for WebAssembly, and ask nothing of JavaScript |
| 210 boxes that fall for 300 steps | Every place is the same as on the Mac, to the last bit |
| The same | 0.3 ms for a step in Chrome 159, about 8 times as long as on the Mac |
| The example above, after 31 frames | Every dot is the same as on the Mac, drawn by `rubra.headless` in both |
| The 31 shaders that are built in | Chrome takes 29 as they are. Two use the word `from`, which WGSL keeps for itself |
| Size, compressed | 83 KB with physics alone, 241 KB with everything that draws on the CPU |

A replay from the Mac should therefore end the same way in a browser. That was tried with boxes alone.

## What it needs

[`rubra.shader`](../shader/README.md), [`rubra.draw`](../draw/README.md), [`rubra.draw2d`](../draw2d/README.md), [`rubra.input`](../input/README.md), [`rubra.audio`](../audio/README.md). To build a page also `wasm-ld`, which `brew install lld` brings, and Rust as well.

## What is missing

Everything. Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 7 | `sys.web` |
