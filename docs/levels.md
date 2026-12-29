# The files of levels

How a level is written down. Stage 6a reads the first half of this, 6b the rest, the editor of stage 15 writes it, and stage 18 loads it in squares. It is settled as a whole before the
first of them, because every level that was made would have to change with it. Whole sizes, degrees and things that stand still were agreed on 29 December 2026.

**Nothing of this is built yet.** What was tried is [at the end](#what-was-tried).

## What it has to do

- **Written by hand**, with comments, and read by somebody who has never seen one.
- **Saved by an editor** without a change to anything else, so that Git shows only what was done.
- **Pointed at**: whatever names a thing still finds it after it was renamed, moved or put elsewhere in the file.
- **Made once, placed often**, with changes of its own for each place.
- **Split into squares** for large worlds, without another format.
- **Never trusted**, as it may come from anybody. A mistake is told with file and line.

## A whole level

`levels/harbour.toml`, in [TOML](https://toml.io) 1.0:

```toml
rubra = 1                      # the version of this format

[view]                         # how it is seen at first
at = [0, 1, 10]
tilt = -24
distance = 9

[game]                         # whatever this game wants to know
title = "The harbour"
seconds = 75

[prefab.crate]
body = { box = [1, 1, 1], kind = "loose", material = "wood" }
look = { model = "crate" }

[prefab.coin]
area = { ball = 0.3 }
look = { ball = 0.3, colour = "#F2B705" }
coin = { worth = 5 }           # a component of the game itself

[thing.quay]
name = "The quay"
body = { box = [24, 1, 24], material = "concrete" }
look = { colour = "#A9BCA0" }
at = [0, -0.5, 0]

[thing.ferry]
body = { box = [2, 0.2, 2], kind = "driven" }
path = { stops = [[6.8, 0, 0]], speed = 2.5, wait = 1.5 }   # to 6.8 metres beside it, and back
at = [-3.4, 2.9, -4]

[thing.k3f9a2mx]               # made in the editor
is = "crate"
at = [0, 0.5, 1]
turn = [0, 45, 0]

[thing.b7wq4e2c]
is = "coin"
on = "ferry"                   # goes along with it, 0.7 metres above its middle
at = [0, 0.7, 0]
coin = { worth = 20 }

[thing.start]                  # a place, and nothing more
at = [0, 0, 10]
turn = [0, 180, 0]
```

| At the top | |
|---|---|
| `rubra` | The version. It has to be there |
| `view` | The camera at the beginning |
| `game` | Values of the game itself, read into a struct of its own |
| `land` | Only in a level of [several files](#a-level-in-several-files) |
| `prefab.NAME` | Something that can be placed |
| `thing.ID` | Something that is there |

## Things

| | |
|---|---|
| `name` | For people, in the editor. It can change at any time, and be there twice |
| `is` | The prefab that it is made from |
| `at` | Where its middle is, or its feet when it is a `walker`. When it hangs on something: where on that. Without it: `[0, 0, 0]` |
| `turn` | Around `x`, `y` and `z`, in that order |
| `on` | The thing that it hangs on, which may stand further down in the file. No ring of things that hang on each other |
| `tags` | Words by which a game finds many at once |
| `part`, `without`, `gone` | [Changes to a prefab](#prefabs) |

**Everything else is a component**, such as `body`, `look`, `lamp` or `coin`. A thing with none is a place, so points need nothing of their own.

A component is written on one line, or as a table such as `[thing.quay.body]` when it gets long. Both mean the same. `coin = {}` is a coin with the usual values.

**Places within a component count from the thing**, such as the stops of a `path`. So a prefab can have a path, a thing takes its path along when it is moved, and one that hangs on another keeps its path
on that one.

### Units

Metres, kilograms and seconds, as in the code. Two things differ, because people measure them otherwise:

- **Angles are in degrees.** The code has radians.
- **Boxes have their whole size.** `Shape.Box` has half of it.

Colours are `"#F2B705"` or one of the names in `rubra.core`, and materials and layers have the names that they have in `rubra.physics`, in small letters.

A `body` that says no `kind` is `"fixed"`. Most things of a level stand still, and one that was forgotten stays where it can be seen in place of falling out of the world.

## Ids

An id is the name of the table, so there is no place where it could be missing.

- It begins with a small letter. Then come small letters, digits and `_`, up to 64 in all.
- **It never changes.** What people want to call a thing is its `name`.
- Whoever writes by hand takes a word, such as `ferry`, and the code asks for `"ferry"`.
- The editor takes eight letters and digits by chance, without `i`, `l`, `o`, `0` and `1`, which look alike. In a level with 20,000 things that two people work on, two are the same in
  about one of 3,000 levels, and then the file is refused with both lines. A number that counts up would be the same each time.
- A part of a prefab is `k3f9a2mx/bulb`: the thing, and then the part. In a prefab within a prefab it goes on: `street/lamp_3/bulb`.
- A copy gets a new id. What is deleted takes its id along, and the editor does not give it out again in that level as long as it is open.

Saved games, `on`, and components of a game that point to a thing all use this id. Why no number for the place in the list: it changes for everything below when one thing is taken out.

## Prefabs

A prefab has what a thing has, but for `at`, `turn` and `on`, and may have parts. Each part is a thing again, with an id that only this prefab knows.

```toml
[prefab.lamp_post]
look = { model = "lamp_post" }
body = { box = [0.2, 4, 0.2], material = "metal" }

[prefab.lamp_post.part.bulb]
at = [0, 3.8, 0.4]
lamp = { strength = 1.0, reach = 12, colour = "#FFE2A8" }

[prefab.lamp_post.part.moths]
on = "bulb"
moths = { count = 6 }
```

A thing says only what is different:

```toml
[thing.by_the_bench]
is = "lamp_post"
at = [4, 0, 2.5]
part.bulb.lamp.strength = 2.0  # one value. Reach and colour stay those of the prefab
part.moths.gone = true         # this one has none
without = ["body"]             # and one can walk through it
```

- **What a thing says goes first, value by value.** Whatever it does not say follows the prefab, also when that is changed later.
- **A list is one value.** So a `path` is taken over whole, and not stop by stop.
- **A shape takes the place of another.** With `body.ball` a thing no longer has the `box` of its prefab.
- A part may have an `is` itself. Up to 8 prefabs stand in one another, and never in a ring.
- Parts hang on the thing, unless `on` names another part.
- To change a part that the prefab does not have is a mistake, with its line. So nobody loses a change without knowing when a prefab gets other parts. The editor opens such a level, and
  shows what no longer fits.

Prefabs for several levels lie in `prefabs/`, in as many files as one likes. A level can also have its own. The same name twice is a mistake, and the message says both places.

## What a component has

`game.properties` says it once, beside the component in the code. This is how it is meant, and not yet how it is spelled:

```text
/// A coin to pick up.
@derive(Properties)
pub struct Coin {
    /// How many points it brings.
    @Properties(least: "1", most: "100")
    worth: u32 = 5
}
```

From this come the name, the kind, the usual value, the limits, and the comment that the editor shows. The components of Rubra say it the same way, so there is no second list of them here.

- A game names its components once, before it reads a level: `"coin"` is a `Coin`. Blood does not find that out while a program runs.
- A name that nobody knows is a mistake, for components and for values. The message has the nearest one that there is.
- When a value gets another name, the old one is kept beside it. Files with the old one can still be read, and the editor writes the new one.

## A level in several files

A folder in place of a file. Its name is the name of the level, and the game notices no difference.

```text
levels/harbour/
├── level.toml     view, game, land, its own prefabs, and what is always there
├── x0_z0.toml     the things from 0 to 128 metres along x and z
├── x0_z-1.toml
└── x1_z0.toml
```

```toml
rubra = 1

[land]
square = 128                   # metres
```

- A thing lies in the square of its `at`. The square is that number divided by `square`, rounded down. What hangs on another thing lies where that one lies.
- **In `level.toml`** is what is always there: the hero, whatever goes from square to square, and whatever is larger than a square.
- An id is there only once in all files of a level, and points across them. In stage 18 the other square may not be there at the moment, so the game always asks whether a thing is there.
- A thing that was moved by hand across the border still counts, and a note says so. The editor puts it into the right file.
- Two people who work on two squares never change the same file.

## What the editor does to a file

- It changes the values that were changed, and nothing else: no order, no comment, no empty line. Saving without a change leaves every byte as it was.
- New things come at the end. A change to a prefab is written with the thing that has it.
- Places are rounded to a millimetre, angles to a hundredth of a degree, and other numbers get as few digits as give the same number again.
- A value that is set back to that of the prefab is taken out of the file, so that it follows the prefab again.
- When the file was changed by somebody else in the meantime, it asks before it writes.

## Mistakes

```text
levels/harbour.toml:12: "body" has no "densty". Did you mean "density"?
levels/harbour.toml:31: "coin.worth" goes from 1 to 100, and this is 500
levels/harbour.toml:40: there is no prefab "crete"
levels/harbour/x1_z0.toml:8: the id "quay" is also in level.toml:14
```

- Up to 20 are told at once, and not only the first.
- A level with a mistake is not used. While a game runs and its file is saved again, the last good one goes on.
- Notes, such as a thing in the wrong square, do not stop it.

| Limit | |
|---|---:|
| A file | 16 MB |
| Things in a file | 20,000 |
| Things of a level, once all prefabs are placed | 200,000 |
| Prefabs in one another | 8 |

The third one is counted while they are placed: eight prefabs with ten parts each, one in the other, would be 100 million things from a file of a few lines.

The name of a model, picture or sound is only a name in the folder of the game. One with `/` at the beginning, `..` or `:` is refused, so that no level reaches other files.

## Versions

`rubra = 1` counts up when files of before would mean something else. New components and values do not need that. Files of an older version are always read, and written as the new one only when the
editor saves them. One of a newer version is refused, with a sentence that says to take a newer Rubra.

## Which stage does what

| Stage | |
|---|---|
| 6a | One file. `view`, `game`, prefabs without parts, things, `on`, `tags`, components of Rubra and of the game, ids by hand, mistakes with their line, reading again when it was saved |
| 6b | Parts, `without`, `gone`, prefabs in one another and in `prefabs/`, `game.properties`, levels in several files |
| 15 | Writing |
| 18 | Loading and dropping squares while the game runs |

Until 6b is there, whatever belongs to it is refused by a message that says so, and is not passed over.

## Why not otherwise

| | |
|---|---|
| JSON | It has no comments, and one comma more or less makes a file that nobody can read. Saving it writes the whole file anew |
| A format of its own | It needs a reader, a writer and a page in every editor. Blood's `toml` already changes a file without losing a comment |
| One list of things, `[[thing]]` | A thing would only have a number, and that changes. As a table with a name, TOML itself refuses the same id twice |
| Bytes in place of text | They load faster, and Git cannot show what was changed. When a large world needs it, `tool.packing` can make them out of these files |

## What was tried

On 29 December 2026 with Blood 0.0.26 and its package `toml` 0.1.0, on a MacBook with an M5, outside of this repository:

- 20,000 things in 1.9 MB are read in 7 ms, in 16 ms with the place of each value in the file, and one value is changed in 7 ms.
- A changed value changes its line and no other, and the comment behind it stays. That also holds for a value in a prefab's part, on one line or in a table of its own. No change gives the same bytes.
- The first change to a part of a prefab is put into a table at the end of the file by `toml`, far from its thing. So the editor has to write that line itself, as `part.bulb.lamp.strength = 2.0`.
- The same id twice, a file that is cut short, one with the marks of a merge in it, and 5,000 brackets in one another are refused with the line.
- The three levels of ["Collect the Balls"](../examples/balls/README.md) were written in this format by a program, and compared: all 78 things have the same place, size and path. They take about four
  times as many lines as in JSON with one thing on a line, and each line says one thing.
- `toml` says the line of what is no TOML. For all other mistakes the line has to come from its lossless tree, `parse_cst_bytes_with`.
- A package of one's own can have a derive that reads the name, limits, comment of a field, and whether it has a usual value. Limits have to be written as text, as an attribute takes no broken numbers.

- A component of a game is read with the `std.Json` that Blood has: its part of the file is made into JSON, and decoded into the struct. Usual values are filled in, and a name that is not there or a wrong
  kind is refused with the name of the value. So 6a does not need the derive of 6b.

Not tried: reading a component by such a derive, prefabs that are placed, and how long a level of 200,000 things takes.
