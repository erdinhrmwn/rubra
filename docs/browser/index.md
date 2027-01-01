# In a browser

At the end of this page the meadow of [a first game](../../docs/coins/index.md) lies on a page of the web, with its coins, its clock and the [best time](../../docs/saving/index.md) of yesterday. Not a line of it was changed for that.

```bash
rubra serve meadow
```

That builds the page, and opens it in your browser. The terminal says where it is, such as `http://localhost:8017/`, and shows it until you press Control and C there. **Nobody else can reach that address.** It works with the examples too: `rubra serve coins`.

The first time it may ask for `wasm-ld`, a program that puts pages together. `brew install lld` brings it. Whoever has Rust has it already.

When you change the game, stop the command, and start it again. `rubra play` is faster, so stay with that while you make the game, and look at the page now and then. With `--quiet` the command opens no further page, and you load the one that is open again.

## Which browsers

Chrome 137, Firefox 153, Safari 27, or a later one. An older one says so, and does not begin.

The page draws with WebGPU. Where a browser has none it takes WebGL 2, and nobody has to choose. Do look at both, as some of your players will have the other one: write `?webgl` behind the address.

```text
http://localhost:8017/?webgl
```

So far all of this was only tried in Chrome on a Mac. If you have Firefox or Safari, play a round there before you give the page to others.

## What your player notices

| | |
|---|---|
| It is silent until the first key or click | Every browser wants that. Begin with a menu, or with "Press a key", and music is there from the start |
| It stands still while another page is in front | The whole game waits, and so does the clock. Nothing has to be done for it |
| Escape gives the pointer back | The browser does that, and the game still learns of the key. Let it open the pause |
| V asks first | The browser wants to know whether the page may read the clipboard. With Command and V it does not ask |
| Command and W closes the page | The browser keeps such keys for itself, so give none with Command or Control to the game |

## Save at once

**Closing a page asks nobody.** The loop of your game does not end, and whatever stands below it never runs. So save when something happened, as the meadow does it when the last coin is picked up, and never "at the end".

What was saved lies in the browser, and not on your computer as a file:

- It belongs to this browser. In another one the best time is not there.
- It belongs to this address. When 8017 is taken the command goes to 8018, and there the game begins as if nothing had ever been.
- The player can delete it, and Safari does so by itself after a week in which nobody opened the page.

For something that must not get lost give the player a code to keep, such as [that of the meadow](../../docs/coins/index.md#4-a-code-for-a-friend).

## With a finger

Some will open your page on a tablet or a phone, and there is no W. Put this in the place of the line that begins with `let way`:


```blood
let wanted = window.input.arrows()
if window.input.fingers().len() > 0 {
    let finger = window.input.fingers()[0]
    let middle = math.Vec2.new(window.wide, window.high).scale(0.5)
    let there = finger.place.sub(middle)
    // On a screen `y` goes down, and here it goes ahead.
    wanted = math.Vec2.new(there.x, -there.y).normalize_or_zero()
}
let way = camera.along_ground(wanted)
```

The hero is in the middle of the picture, so it runs to where the finger is. Keys and gamepads work as before.

Nobody has tried it on a real phone yet, so do not promise that it works there. Chrome can play one: open the developer tools with Option, Command and I, and press the button with the phone and the tablet. The mouse is a finger then.

The menus of [`rubra.game`](../../packages/game/index.md) know fingers already. Their "Quit" cannot close a page: the game ends, and the page offers to play it again. A game from [Begin](../../docs/begin/index.md) can leave the button out there, and keep it on the Mac: write `game.play.can_quit = rubra.macos.CAN_QUIT` above the loop.

## Give it to others

```bash
rubra share meadow --web
```

That writes `dist/share/meadow-web.zip`, and the command lists what is in it. **It is what a host for games asks for** when it takes games for browsers: `index.html` lies at its very top. If you have a website, unpack it into a folder there. Nothing is uploaded by the command.

The meadow has 0.8 MB like that. Models, pictures and music come on top, and **the player waits for all of them before the game begins**. So take [JPG or WebP](../../docs/surfaces/index.md) for large pictures and [Ogg Vorbis](../../docs/making-sounds/index.md) for music.

Whoever opens the page can also take each file out of it. So look through that list first, as for [a friend](../../docs/share/index.md#what-is-in-it).

## When it does not work

What the game prints with `eprintln` is in the console of the browser: Option, Command and J in Chrome.

| It says | It means |
|---|---|
| ``a page needs `wasm-ld` `` | `brew install lld`, and once more |
| `This browser is too old for this game.` | Bring it up to date. There is no way around it |
| `there is no such file beside the game` | The name does not begin in the folder of the game: `models/tree.glb`, and not `games/meadow/models/tree.glb` |
| `every port from 8017 to 8036 is taken` | The command still runs in other windows of the terminal. Stop those |
| `This game has to come from a website.` | `index.html` was opened with a double click. Browsers do not let such a page load anything, so take `rubra serve` |

A game that uses `std.sys.Fs` or `rubra.macos.folders` cannot become a page, as a browser has no folders. The command then says so with the line. [`rubra.game.Assets`](../../packages/game/index.md#load-what-the-game-brings-along) works in both.

## Try this

Pick up all coins, close the page, and open the same address again. Then open it in another browser. You see that it is right when the best time is there in the first one and not in the second.
