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

`Window` has the names of [`rubra.macos.Window`](../macos/README.md), and does the same with them: what the player does in `input`, what is seen in `picture` and `sheet`, what is heard in `mixer`, targets to draw into, the clipboard, files that are dropped, and links.
`Host` brings what a game asks of its system: the console, the clock, the files beside the game, and what it keeps.

What is seen is all there: 3D pictures with their materials and shaders of the game, the sheet with text, masks and effects, and targets. It looks as on the Mac.

### Give it away

```bash
rubra share hop --web
```

That writes `dist/share/hop-web.zip`, with `index.html` at its very top, as hosts for games take it. It can also be unpacked into any folder of a website. Nothing is uploaded. By double click a page cannot play, as browsers let no page from a file fetch anything, and it says so.

"Collect the Balls" is 1.8 MB as such a file, with its models and levels.

### In a page with words of its own

A game can be a part of a page, as the tower on the website is. Its canvas says in `data-embed` which folder, as seen from the page, has `game.wasm` and the other files, and the
page loads `rubra.js` from there. The page then keeps what is its own:

| What the player does | Where it goes |
|---|---|
| Any key, the wheel, Tab, and a finger that scrolls | to the page. Give the canvas `touch-action: pan-y` |
| A tap or a click | to the game, as a short press of the left button at that place |
| Dropped files, pasting, and holding the pointer | nowhere. Such a game is also silent, and keeps nothing |

The two talk by events on the canvas. The page sends `rubra-key` with the code of a key, such as `KeyR`, and `rubra-stop` with `true` or `false`. The game sends
`rubra-title` with what it gave to `set_title`, `rubra-drawn` once its first picture is there, and `rubra-failed` when it cannot run, with why. A page that has a game
in a frame hears the last two on the canvas there, and finds `data-drawn` or `data-failed` on it when it came too late for them. A game rests while it is scrolled out of sight.

### Where a game is to begin

An address such as `index.html?start=Joints` gives the game a file `page/start` with the word behind `start=`, as long as it has no file of that name itself. A game that wants to be
asked reads it with `rubra.core.Files`. The tour does, and then shows that scene alone. On a Mac there is no such file.

## How it works

- **The loop of a game stays.** A browser wants to be asked for each frame, and nothing on a page moves while a program runs. So `next_frame` lets the browser put the whole program aside until the next
  frame is due, and go on in the middle of the loop. Browsers call this JSPI. Everything that a game remembers stays where it is, and no game has to be divided for it.
- **A page needs Chrome 137, Firefox 153 or Safari 27, or a later one**, as older ones cannot do that. Whoever has an older one is told to bring it up to date.
- **The command puts `rubra.web` in the place of `rubra.macos`** in a copy of the game, as both have the same names. What a browser cannot do has the same name too, and says so when it is asked.
- **WebGPU comes first, and WebGL 2 where there is none.** WGSL is the language of WebGPU, so there nothing has to be translated. For WebGL 2 [`rubra.shader`](../shader/README.md) writes it anew. The game gives the same orders to both, and does not know which one it is. An address with `?webgl` behind it asks for WebGL 2.
- **WebGL 2 is the other way round.** It has the lowest row of a picture first, draws at once and not when it is told to, and counts depths from -1. The page puts all three right.
- **What WebGPU leaves out is drawn.** It makes no smaller sizes of a picture, and does not join the samples of depths. A small shader does each in a pass of its own.
- **Files are there before `main`.** The page fetches everything beside the game and shows how far it is. So `game.assets` is the same as on the Mac. Loading beside the game comes with stage 8c.
- **What is saved** lies in the storage of the browser (IndexedDB). The page reads all of it before `main`. `keep` puts the program aside until it really is written, a few milliseconds, so that a game is told when there is no room.
- **Sound is mixed after each frame**, 40 milliseconds ahead, and played by the thread that browsers have for it. A page whose frames take long goes further ahead by itself, up to 160. Memory shared between threads would be faster, but asks for settings that many hosts do not give.
- **The page writes down what the player does**, and the game takes all of it at the beginning of the next frame, as on the Mac. What each thing means is decided in Blood.
- **JavaScript only hands things on**: the card, keys, fingers, gamepads, sound, files, storage and links. No game writes any.

## What is different there

| | |
|---|---|
| Sound, full screen and holding the pointer | They begin with a click or a key, and not before |
| Leaving | A page cannot end itself. With `play.can_quit = rubra.macos.CAN_QUIT` the menu has "Quit" on the Mac and not on the page. A game that leaves it in offers to play again after it |
| Closing the page | The game is not asked. So save when something happened, and not at the end |
| A page that nobody sees | It gets one more frame, with `is_seen` false, and then none until it is seen again |
| Holding the pointer | Escape always lets it go. The game is told of that key, so that it can pause |
| Shortcuts | Control or Command with C, V, X, R, T, N, W, L, Q, I or J belong to the browser, and so do F5, F11 and F12 |
| `clipboard` | After the keys for pasting it is there at once. Without them the browser asks the player, and the game waits |
| Files that the player chooses | `chosen` gives names that only `Dropped` can read: `Dropped { name: path, path }.read()` |
| Saving a file of the player | `ask_where_to_save` always returns false |
| `set_size`, `card_seconds` | They change nothing, and say 0 |
| Threads | One. What Rubra does on several threads elsewhere is done one after the other |
| Memory | What a game lets go of is used again, but not given back to the browser |
| Saved games | They belong to one browser and one address. Whoever clears its storage loses them, and Safari does so by itself when a page was not used for a week |

## Limits

- A picture has at most 8192 dots along a side.
- It is one program on one thread, as in every browser.
- Older browsers than those above only see a message.
- Only gamepads that the browser knows as usual ones are there.
- `rubra.macos.folders` and `FilesIn` are about folders of a Mac, and there is no `std.sys.Fs`. A game that uses them cannot become a page.

## How fast it is

The hall of [`bench`](../../bench/README.md) in Chrome 159, in 2560 by 1440 dots and without waiting for a display. The page keeps the time of both engines in the same way.

| Engine | figures of stiff parts | figures that bones bend |
|---|---:|---:|
| Rubra, WebGPU | 2.78 | 3.10 |
| Rubra, WebGL 2 | 5.74 | 7.85 |
| Bevy 0.20.1 at its fastest, WebGPU | 4.44 (+60%) | 4.37 (+41%) |

Milliseconds for each frame, the middle of three runs on 1 January 2027 on a MacBook with an M5, with Blood 0.0.30. On the Mac itself, without a browser, Rubra takes 2.09 and 2.38. Bevy with WebGL 2 was not built. `rubra bench web` measures it again.

## How it is tested

`rubra web` runs the tests of [`rubra.metal`](../metal/README.md) in a Chrome without a window, with the card of the browser in the place of that of the Mac. They say what light, glass, letters, masks and effects have to
look like, and compare most of it dot by dot with the CPU. 137 of its 142 tests run there and pass, with the same limits as on the Mac. The five others ask for something that only a Mac has. Ten more are about the page itself: keys, mouse,
fingers, letters, a gamepad, holding the pointer, leaving the page, the clipboard, dropped files, sound without a gap, and what is kept, also after the page was opened anew. All of them run three times: with WebGPU, with WebGL 2, and with WebGL 2 without anything
that only some browsers have besides. The last one keeps depths less exactly, so 8 dots of 12,288 may be off there and not 4. Then it plays "Collect the Balls" as it is, in both ways. `rubra check` does all of this as well. Without Chrome it says that nobody has looked.

Before that, on 30 December 2026 with Blood 0.0.26, 210 boxes that fall for 300 steps ended at the same places as on the Mac, to the last bit. So a replay from the Mac should end the same way in a browser.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`window.blood`](window.blood): a page with a game on it.
2. [`browser.blood`](browser.blood): what the browser is asked for.
3. [`card.blood`](card.blood): the graphics card of the browser.
4. [`whole.blood`](whole.blood): the order in which a whole picture comes to be.

Most other files have the names of those in `rubra.metal` that do the same on a Mac.

## What it needs

[`rubra.shader`](../shader/README.md), [`rubra.draw`](../draw/README.md), [`rubra.draw2d`](../draw2d/README.md), [`rubra.model`](../model/README.md), [`rubra.input`](../input/README.md), [`rubra.audio`](../audio/README.md). To build a page also `wasm-ld`, which `brew install lld` brings, or Rust, which brings it along.

## What is missing

Nothing of its lines in [PARITY.md](../../PARITY.md). These were not tried:

- Firefox and Safari. All of it was seen in Chrome without a window.
- Sound by ear, a real gamepad, a real finger, and holding the pointer, which a Chrome without a window refuses.
- A phone. That is stage 11.
