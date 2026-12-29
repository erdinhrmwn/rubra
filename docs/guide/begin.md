# Begin

At the end of this page there is a window with a crate in it that you push around, and a ball that you put there yourself.

You need a Mac with an Apple chip, [Blood](https://blood-lang.org) 0.0.26, and Apple's command line tools. For those run `xcode-select --install`.

## Begin a game

In the folder of Rubra, once:

```bash
blood build tools.main -o rubra && ./rubra install
```

That makes the command `rubra`. Now begin a game, and play it:

```bash
rubra new first
rubra play first
```

A window opens. The arrow keys push the red crate around.

When it says that `rubra` is not found, `~/.local/bin` is not among the folders where programs are looked for. Until it is, write `./rubra` in the folder of Rubra.

## What is in it

The game is `games/first/main.blood`, and it is yours. Git does not look at it. This is all of it:

<!-- opens a window -->
```blood
namespace first

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("first") else { return 1 }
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

- `provide` gives the game what it needs of the computer. Without it nothing here can open a window or make a sound.
- **The loop goes round once for each picture**, 120 times a second on a fast display. `next_frame` takes in what the player did, and says no when the window was closed.
- **`window.seconds` is the time since the last picture.** The crate goes 3 metres a second because of it, on every display. Without it the crate would be twice as fast on one that is twice as fast.
- **The picture is empty again in each frame.** What is not drawn in it is not there, so nothing has to be taken away.
- `look` says where the eye is, and what it looks at. The eye is 4 metres up and 6 metres back.

## Change it

Try these one after the other. Each time save the file, close the window, and run `rubra play first` again.

**A ball beside the crate.** Put this line below that of the cube. It is 2 metres to the left, and has a radius of half a metre:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
window.picture.ball(math.Vec3.new(-2.0, 0.0, 0.0), 0.5, rubra.core.Colour.GOLD)
```

**An end by key.** Put this at the beginning of the loop:

```blood
if window.input.was_pressed(.Escape) { window.quit() }
```

**An eye that goes along.** Take this in place of the line with `look`:

<!-- at hand: mut window: rubra.macos.Window, place: math.Vec3; needs: rubra.macos.Host -->
```blood
window.picture.look(place.add(math.Vec3.new(0.0, 4.0, 6.0)), place)
```

## When it does not work

| | |
|---|---|
| `there is no game games/first` | It has another name, or `rubra new first` was not run |
| The program stops with `untyped_literal` | Blood wants to know what kind of number it is: `let points: u64 = 0` |
| `invalid_operator`, for places | They have no `+`. Write `a.add(b)`: see [vectors](vectors.md) |
| Nothing but the sky | The eye looks somewhere else. Begin again with the line above |
| Anything else | Look it up in [When something is wrong](wrong.md) |

## Try this

Let the crate be twice as fast while a key is held. `window.input.is_down(.LeftShift)` says whether it is. You see that it is right when the crate leaves the green ground in half the time.

Next: [vectors and turns](vectors.md).
