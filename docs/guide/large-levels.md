# Large levels

At the end of this page the island has a street with lamps and benches. All lamps come from one prefab, one of them is different, and each part of the land has a file of its own. This goes on from [Levels](levels.md), where a prefab was one thing and the level one file. But a lamp is a post and a light, and nobody finds anything in a file of 3,000 lines.

## 1. A game that looks at all files

`rubra.game.Levels` takes the place of `Watch`: it knows which files a level is made of, and looks at all of them. In `main.blood` this takes the place of the struct and of `begin`:

```blood
priv struct Island { stage: rubra.scene.Stage, hero: rubra.core.Entity }

priv fn begin() -> (rubra.game.Levels, Island) needs { rubra.core.Files } fails { rubra.core.BadLevel } {
    let levels = rubra.game.Levels.new(rubra.scene.level_reader(), ["levels/island"])?
    let island = build(levels.at(0))?
    (levels, island)
}

priv fn build(level: rubra.core.Level) -> Island fails { rubra.core.BadLevel } {
    let stage = rubra.scene.Stage.new()
    let .Some(hero) = stage.build(level, { _ => .None })?.find(level, "hero") else {
        fail rubra.core.BadLevel.new([level.mistake("thing.hero", "nobody plays here")])
    }
    Island { stage, hero }
}

priv fn take_saved(mut levels: rubra.game.Levels, mut island: Island, seconds: f32) needs { rubra.core.Files } {
    if !levels.saved(seconds).contains(0) { return }
    if (try build(levels.at(0))) is .Ok(again) { island = again }
}
```

In `main` it says `let (levels, island) = begin()` now, and `FILE` and the lines with `watch` go. In the loop, `take_saved(mut levels, mut island, window.seconds)` takes the place of `for _ in watch.saved` with all that is in it. This goes above `window.show()`:

<!-- at hand: mut window: rubra.macos.Window, levels: rubra.game.Levels; needs: rubra.macos.Host -->
```blood
window.sheet.label(levels.problem, .Lower, 16.0, rubra.core.Colour.RED)
```

When a file has a mistake, the last good level goes on, and the window says what is wrong. The level is called `levels/island` now, without `.toml`. That makes the last step possible without touching the game again.

## 2. A prefab with parts

What several levels need lies in the folder `prefabs`. Write `games/island/prefabs/street.toml`:

```toml
rubra = 1

[prefab.lamp]
body = { box = [0.2, 4, 0.2], material = "metal" }
look = { colour = "dark_grey" }

[prefab.lamp.part.bulb]
at = [0, 2.2, 0]
look = { ball = 0.25, colour = "yellow", glow = 2 }
lamp = { reach = 9, colour = "yellow" }
```

A part is a thing that hangs on the first one, and its `at` counts from there. The middle of the post is two metres above the ground, so 2.2 puts the bulb on top of it. Put one into `levels/island.toml`, and it is there as soon as you save:

```toml
[thing.north]
is = "lamp"
at = [3, 2, -6]
```

## 3. A prefab made of prefabs

At each stop of the street there is a lamp and a bench. Put this at the end of `street.toml`. A `stop` is nothing itself, only a place on the ground with two parts:

```toml
[prefab.stop.part.light]
is = "lamp"
at = [0, 2, 0]

[prefab.stop.part.seat]
body = { box = [2, 0.5, 0.6], material = "wood" }
look = { colour = "orange" }
at = [1.8, 0.25, 0]
```

Now make `north` a stop, with `is = "stop"` and `at = [3, 0, -6]`, and add two that are different:

```toml
[thing.far]
is = "stop"
at = [3, 0, -14]
part.light.part.bulb.look.colour = "red"
part.light.part.bulb.lamp.colour = "red"

[thing.west]
is = "stop"
at = [-5, 0, -8]
part.seat.gone = true
```

**A thing says only what is different.** Make the post of `lamp` twice as thick, with `box = [0.4, 4, 0.4]`, and all three are, also the one with the red light. In the code the bulb is `built.find(level, "far/light/bulb")`.

## 4. A file for each part of the land

Make a folder `levels/island`, and move `levels/island.toml` into it as `level.toml`. Say in it how large a square is, in metres:

```toml
[land]
square = 32
```

Then cut `north` and `far` out of it and put them into `x0_z-1.toml` beside it, and `west` into `x-1_z-1.toml`. Each file begins with `rubra = 1`. The name says which square it is: `x` and `z` of a thing divided by 32, and rounded down. Play it, and nothing has changed. Yet two people can now work on two parts of the land without getting in each other's way. What else these files can say is in [the files of levels](../levels.md).

- **In `level.toml` stays what is always there**: the ground, the hero, and whatever goes from square to square.
- **All squares are read at once.** This makes a level easier to work on, and not faster. When it gets too large for that, let its squares [come and go](wide-world.md).

| The window or the terminal says | |
|---|---|
| `there is no part "bulp" here to change` | A part has another name than in its prefab |
| `the id "north" is also in x-1_z-1.toml:8` | A name is there only once in all files of a level |
| `this level is there twice` | `island.toml` still lies beside the folder |

## Try this

Give the `look` of the bulb in `street.toml` the colour `"sky_blue"` while the game runs. You see that it is right when two of the three lamps change, and the one that says itself that it is red does not.
