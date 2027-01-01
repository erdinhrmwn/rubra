# When something is wrong

Look up here what Blood says, or what you see. Everybody makes these mistakes, and each of them was made on purpose for this page.

## It does not begin

`rubra play` shows a message with a file, a line and a column, as in `games/first/main.blood:9:23`. **Read the first message, mend it, and play again.** Those below it often come from the first. The word after `rejected` is the one to look for:

| It says | It means |
|---|---|
| `untyped_literal` | Blood wants to know what kind of number it is: `let points: u64 = 0`, `let speed: f32 = 3.0` |
| `type_mismatch: expected f32, found u64` | The number needs a point: `1.0`, not `1` |
| `type_mismatch: expected f32, found ()` | An `if` that gives a value needs an `else` as well |
| `type_mismatch: expected u8, found ()` | In `main` it has to be [`return 1`](../../docs/wrong/index.md#return-in-main) |
| `type_mismatch: expected ..., found std.Option<...>` | There may be nothing. Take it out first: `if x is .Some(value) { ... }` |
| `invalid_operator: found math.Vec3` | Places have no `+`. Write `a.add(b)`: see [vectors](../../docs/vectors/index.md) |
| `unhandled_failure` | This can go wrong, as reading a file can. Say what happens then, with `catch` |
| `unknown_field`, `dot_call` | There is nothing with that name. Look for a slip of the keys. For `.push` on `[...; 1]` write `let all: Vec<math.Vec3> = []`, as a list without a type cannot grow |
| `argument_arity_mismatch` | Too few or too many values between the brackets. A ball also needs its colour |
| `use_after_move` | It was given away with `move`. Keep what came back, and use that |
| `cannot_mutate_immutable_borrow` | A function of yours changes what it was given. Write `mut` before it: `priv fn draw(mut picture: rubra.draw.Picture)` |
| `ambiguous_provider` | `rubra.macos.Host` has all of `std.sys.Host` in it. Take the second one away |
| `unbound_name` | No package has it. It may be spelled in another way, or not be there yet |
| `undeclared_dep` | It says which line to add to `package.blood` |

**When it names another game than yours**, that one has a slip in it. All games in `games/` are read together, and none begins while one of them cannot be read.

A function that nobody calls yet may have mistakes that only show when it is called.

### Return in main

The pieces of code in this guide say `return` where something is missing. In `main` write `return 1` there, as `main` tells the system with a number how it went. And say why, or the window closes without a word:

```text
let bytes = rubra.core.Files.read("sounds/welcome.mp3") catch { bad => {
    std.sys.Stdio.eprintln("${bad.file}: ${bad.why}")
    return 1
} }
```

## It stops

| It says | It means |
|---|---|
| `requires_violation in ... World.step` | The step was 0 seconds long, see [below](../../docs/wrong/index.md#the-first-frame) |
| `requires_violation` in something else | That function was given what it cannot use. Its line that begins with `requires` says what it wants |
| `bounds_check: index 5 out of bounds for len 1` | The list has fewer things. The first one has the number 0 |
| `integer_overflow` | A `u64` went below 0. Ask `if points > 0` first, or take `i64` |
| `there is no such file in ...` | A name begins in the folder of the game: `models/tree.glb`, and not `games/first/models/tree.glb` |
| `this is no picture` | The file, or a picture in the model, is damaged or of a kind that Rubra [does not load](../../docs/assets/index.md#what-rubra-loads). Save it again as PNG |
| ``WGSL keeps `from` for itself`` | A name in a shader of yours is one that browsers do not allow, such as `from`, `filter` or `target`. Take another, also when the game is only for a Mac |
| `this is neither a GLB nor a glTF file` | It is something else, whatever its name says. Perhaps a page of the web was saved in its place |

### The first frame

In the first frame no time has passed, so `window.seconds` is 0, and a world cannot go on by nothing. A `rubra.scene.Stage` takes care of that by itself. Do not give a `World` of your own `window.seconds`. Steps of one length are better in any case, as things then fall the same way on every computer:


```blood
let steps = rubra.core.Steps.new(60)

// And in the loop:
for _ in 0..steps.advance(window.seconds) { world.step(steps.step) }
```

## It looks or sounds wrong

| What there is | Look at this first |
|---|---|
| Nothing but the sky | The eye looks the other way, or stands inside of the thing. Put it back to `look(math.Vec3.new(0.0, 4.0, 6.0), math.Vec3.ZERO)` |
| A thing is never seen | It was drawn once, before the loop. Each frame begins empty, so draw it in the loop |
| Everything falls for ever | There is no ground in the world. What is drawn with `plane` is only seen. Add a `Body.fixed` too |
| A grey crate, or checks in pink and black | They stand in for a file that is missing or damaged. Print `assets.problems`, as in [making assets](../../docs/assets/index.md#a-crate-from-nothing) |
| A model cannot be seen, or fills everything | Its size. Print `model.extent().size()`, which is in metres |
| A model is pale | Its [colours](../../docs/plants/index.md#the-colours-of-kenney) are those of a screen |
| Bricks shine like metal | `metal: 0.0` is missing in the [material](../../docs/surfaces/index.md) |
| A model floats, or is stuck in the ground | A body is held in its middle, and many models at their feet. Set `look.placing.position`, as in [making assets](../../docs/assets/index.md#a-crate-from-nothing) |
| A figure does not move | `find_movement` found nothing, as the name in the file is another. Or it was not given with `give_figure` |
| Something goes on while a menu is open | It moves with `window.seconds`. Take `play.seconds`, which is 0 then |
| It is faster on another computer | Something moves without `window.seconds` |
| It gets slower and slower | Something is kept or added anew in every frame. `stage.add`, `keep_model` and `mixer.add` belong before the loop |
| No sound | The file is there, but nobody calls `play`. Or it is a song that is [silent itself](../../docs/making-sounds/index.md#a-song-of-your-own): open it in another program |

## It is none of these

1. **Print it.** `std.sys.Stdio.eprintln("${place.x}")` writes a number to the terminal. A whole place cannot be printed, so take its `x`, `y` and `z`. `dbg` writes nothing here, as `rubra play` leaves it out.
2. **Take away half.** Put `//` before the lines until it works again. The fault is in what you took away last.
3. **Ask Blood** about a function: `blood show --docs rubra.physics.World.step`.
4. **Ask somebody**, with the whole message and the smallest game that shows it.

## Try this

Make three of these mistakes yourself in `games/first`, one after the other, and find each in the tables. It goes faster the second time.
