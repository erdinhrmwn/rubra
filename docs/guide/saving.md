# Saving

At the end of this page your game knows the best time of yesterday, also when the computer stopped while it was saving.

This goes on from [a first game](coins.md).

## Keep the best time

Whatever has `@derive(std.Json)` can be saved. This goes below `main`:

```blood
@derive(std.Json)
priv struct Best { seconds: f32 }

/// The best time so far, or nothing.
priv fn load_best() -> Option<f32> needs { rubra.core.Files, std.sys.Stdio } {
    let found = rubra.saves.load<Best>("best", 1) catch {
        // The first time that the game runs.
        rubra.saves.Refused.NoSave => return .None
        why => {
            std.sys.Stdio.eprintln("the best time is lost: ${why.text()}")
            return .None
        }
    }
    .Some(found.value.seconds)
}

priv fn keep_best(seconds: f32) needs { rubra.core.Files, std.sys.Stdio } {
    rubra.saves.save("best", Best { seconds }, 1) catch {
        problem => std.sys.Stdio.eprintln("the time could not be kept: ${problem.why}")
    }
}
```

And in `main`:

<!-- at hand: mut window: rubra.macos.Window, coins: Vec<rubra.core.Entity>, time: f32, load_best: () -> Option<f32>, keep_best: f32 -> (); needs: rubra.macos.Host -->
```blood
// Above the loop.
let best = load_best()

// In the loop, behind where coins are picked up.
if coins.is_empty() && time < (best ?? 1_000_000.0) {
    best = .Some(time)
    keep_best(time)
}
if best is .Some(seconds) {
    let shown = (seconds * 10.0).floor() / 10.0
    // 44 points below the edge, as the time to beat stands above it.
    window.sheet.label("Best: $shown", .Upper, 26.0, rubra.core.Colour.GOLD, 44.0)
}
```

Pick up all coins, close the window, and play again: the time is still there.

- **`"best"` is a name, and the game does not say where that lies.** On a Mac it is `~/Library/Application Support/meadow/`.
- **Save when something has changed**, and not in every frame. Here that is once, as `time` is not below `best` any more afterwards.
- **It is saved in one step, and the one before is kept.** When the newest is damaged, `load` gives that one, and `found.lost` says why.

## Change what is saved

Your next version also wants to know the meadow. A new field with a usual value needs nothing else, as older saves get that value:

```blood
@derive(std.Json)
priv struct Best { seconds: f32, meadow: u64 = 1 }
```

Only when old saves would mean something else does the `1` in `save` and `load` go up. [`rubra.saves`](../../pkg/saves/README.md#change-what-is-saved-in-a-later-version-of-the-game) tells how to read the old ones then.

## What to save, and what not

| | |
|---|---|
| Points, times, open levels, what is in the bag | Yes, by the names that things have in the level: `"door"` |
| An `Entity` | No. It is a number that means somebody else the next time |
| Volume and keys | They are saved already when the game has the menus of `rubra.game` |
| Where each crate lies | Its place and its turn, if it matters. Usually it does not |

## Look at it as a player

Try the three times at which saving goes wrong before others do:

1. **The first time.** Take the folder above away. The game has to begin as if nothing had ever been.
2. **A damaged file.** Open `best` in an editor for text, change a letter in it, and save. The time before that one comes back, or it says that it is lost, and the game goes on.
3. **An older one.** Play your last version, save, and then play the new one.

## Try this

Keep the best three times, in a `Vec<f32>`, and show them below each other. You see that it is right when a fourth time that is worse than all of them is not in the list, and one in the middle pushes the third one out.
