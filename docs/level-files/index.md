# The files of levels

How a level is written down. Stage 6a reads the first half of this, 6b the rest, the editor of stage 15 writes it, and stage 18 loads it in squares. It is settled as a whole before the
first of them, because every level that was made would have to change with it. Whole sizes, degrees and things that stand still were agreed on 29 December 2026.

**Built so far** is what [6a and 6b](../../docs/level-files/index.md#which-stage-does-what) have: the reading of all of it in [`rubra.core`](../../packages/core/index.md), stages in 3D out of it in [`rubra.scene`](../../packages/scene/index.md), and flat ones in [`rubra.scene2d`](../../packages/scene2d/index.md). The harbour and the yard below were built and played by tests. [More shapes](../../docs/level-files/index.md#more-shapes) came with 8a. [Rules](../../docs/level-files/index.md#rules) are proposed for stage 15, and nothing reads them yet. What was tried before that is [at the end](../../docs/level-files/index.md#what-was-tried).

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
| `flat` | `true` in a [flat level](../../docs/level-files/index.md#flat-levels) |
| `land` | Only in a level of [several files](../../docs/level-files/index.md#a-level-in-several-files) |
| `prefab.NAME` | Something that can be placed |
| `thing.ID` | Something that is there |
| `tiles`, `tile`, `map` | [Maps of tiles](../../docs/level-files/index.md#maps-of-tiles) |
| `number`, `rule` | [Rules](../../docs/level-files/index.md#rules), and the numbers that they count |

## Things

| | |
|---|---|
| `name` | For people, in the editor. It can change at any time, and be there twice |
| `is` | The prefab that it is made from |
| `at` | Where its middle is, or its feet when it is a `walker`. When it hangs on something: where on that. Without it: `[0, 0, 0]` |
| `turn` | Around `x`, `y` and `z`, in that order |
| `on` | The thing that it hangs on, which may stand further down in the file. No ring of things that hang on each other |
| `tags` | Words by which a game finds many at once |
| `part`, `without`, `gone` | [Changes to a prefab](../../docs/level-files/index.md#prefabs) |
| `rule` | [What happens with it](../../docs/level-files/index.md#rules) |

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

### The components of Rubra

Settled on 30 December 2026, before the first stage was built from a file. Whatever is not said has the value behind the `=`.

| | In 3D, by `rubra.scene` | Flat, by `rubra.scene2d` |
|---|---|---|
| `body` | One shape: `box = [1, 1, 1]`, `ball = 0.5` or `capsule = [1.8, 0.3]`, which is its whole height and its radius | `box = [1, 1]`, `ball`, `capsule`, or `corners = [[0, 0], [2, 0], [2, -1]]` |
| | `kind` = `"fixed"`, `"loose"` or `"driven"`. `material` = `"wood"`. `density`, in kilograms for each cubic metre, = that of the material. `layer` = `"world"`, and `"prop"` for what is loose | The same, and `kind` can be `"platform"`. `density` counts for each square metre |
| `area` | One shape as above. `layer` as above | The same |
| `look` | One of `model = "crate"`, `box`, `ball`, `capsule`, or none for the shape of the body | One of `picture = "crate.png"`, `picture = { from = "yard", number = 3 }`, `figure = "hero"`, `box`, `ball`, `capsule`, `corners`, or none |
| | `colour` = `"light_grey"`, and `"white"` for a model. `metal` = 0, `roughness` = 0.8, `glow` = 0, all from 0 to 1 but `glow`, which may be more. `size` = 1, for a model that is too large or too small. `hidden` = false | `colour`, `hidden`. `size = [1, 1]` in metres for a picture, or that of the body. `layer` = 0, a higher one lies in front. `mirrored` = false |
| `lamp` | `strength` = 5, `reach` = 10, `colour` = `"white"`. `cone`, in degrees from edge to edge, makes it a spotlight that shines along `-z` of its thing. `shadow` = false | |
| `walker` | `height` = 1.8, `radius` = 0.3, and `run_speed`, `jump_height` as in `rubra.character.Build` | |
| `runner` | | `height`, `run_speed`, `jump_height` as in `rubra.physics2d.Build` |
| `spin` | `[0, 60, 0]`: goes on turning by so many degrees each second around `x`, `y` and `z`, such as a turntable. Its body is `"driven"` then | `60`: one number, with the clock |
| `path` | `stops`, one or more places. `speed` = 2, `wait` = 0. `repeats` = `"to_and_fro"`, `"again"` for a round, or `"once"` | The same |

- Map number 0 lies in layer 0, the next one in layer 1, and so on. A thing lies in front of the map in its own `layer`.
- `layer` of a `body` or an `area` is the name of a filter of the physics: `"world"`, `"player"`, `"others"`, `"prop"`, `"debris"`, `"shot"`, `"glass"`, `"grate"`, `"player_wall"`, `"others_wall"`, `"area"`, `"water"` or `"ladder"`.
- **The place of the thing is the first stop** of its `path`, and the others count from there.
- A thing with a `body` and an `area` has both. The area goes along with it.
- **Names of models, figures and pictures are handed to the game**, which says what they are. Usually it asks `rubra.game.Assets` for a file, such as `models/crate.glb` for `"crate"`.
- `view` has `at`, `tilt` and `turn` in degrees, and `distance`, for `rubra.camera`. In a flat level it has `at` and `high`, the metres from the upper edge to the lower one.

### More shapes

They can stand wherever a shape can: in `body`, `area` and `look`. The lines below are built and played by a test.

| | In 3D | Flat |
|---|---|---|
| `cylinder` | `[0.9, 0.3]`: its whole height and its radius, as in a `capsule`. It stands along `y` | None, as it would be a `box` |
| `wedge` | `[2, 1, 3]`: a ramp as large as a `box` of that size. It rises towards `-z` | None, as `corners` has it |
| `corners` | 4 to 64 places around the thing, in any order. The shape is what a cloth pulled tight around them makes, so it has no dents | There already, with 3 to 8 |
| `shapes` | A list of up to 16 shapes that stay together as one body | The same |

```toml
[prefab.barrel]
body = { cylinder = [0.9, 0.3], kind = "loose", material = "wood", density = 300 }
look = { colour = "#8B5A2B" }

[thing.ramp]
body = { wedge = [2, 1, 3], material = "concrete" }
at = [0, 0.5, 0]
turn = [0, 180, 0]             # rises towards z, and not towards -z

[thing.stone]
at = [-3, 0.3, 0]

[thing.stone.body]
kind = "loose"
material = "concrete"
corners = [
  [-0.5, -0.3, -0.4], [0.5, -0.3, -0.3], [0.4, -0.3, 0.5], [-0.4, -0.3, 0.4],
  [-0.3, 0.2, -0.2], [0.3, 0.3, 0], [0, 0.35, 0.3],
]

[thing.mallet]
at = [-5, 0.5, 0]

[thing.mallet.body]
kind = "loose"
material = "wood"
shapes = [
  { cylinder = [0.8, 0.03] },
  { box = [0.3, 0.16, 0.16], at = [0, 0.4, 0], material = "metal" },
]
```

- **Each of the `shapes` has one shape of its own**, but no `shapes` again. Its `at` and `turn` count from the thing.
- In a `body` each may have a `material` and a `density`. Without a `density` it is that of its own `material`, and without both it is as the body. In an `area` or a `look` they are a mistake.
- **`at` of the thing is the place that everything counts from**, and not the middle of its weight. What is heavy on one side tips over.
- A `look` without a shape shows all `shapes` of the body, in one colour. What has several is made of parts, or is a model.
- A list is one value here too. So a thing that changes one of the `shapes` of its prefab says all of them.
- Parts of a prefab are things, each with a body of its own. `shapes` are for one thing that falls or is pushed as a whole. A house that stands still can be made of either.

**Left out:** the capsule with two radii, as limbs need it and those come with a figure. Pillars with many sides, as `corners` can say them, and an editor can work them out.
**Not settled:** a body that takes its shape from the file of its model. Ground from triangles and from heights comes with `physics.meshes` and `physics.height-fields`, and is not written as `corners`.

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

## Flat levels

`flat = true` at the top. All that is above holds, with two numbers in place of three:

- `at = [x, y]`, with **`y` down**, as in `rubra.draw2d` and `rubra.physics2d`. A place that is higher up has a smaller `y`.
- `turn` is one number of degrees, with the clock.
- A box is `[wide, high]`. The components have the same names, such as `body`, `look` and `path`.

A level is flat or it is not. A flat picture over a 3D game is no level, and is drawn by the game.

`rubra.core` reads both kinds. [`rubra.scene`](../../packages/scene/index.md) builds those in 3D and [`rubra.scene2d`](../../packages/scene2d/index.md) the flat ones, so no game takes along what it does not use. A level of the other kind is refused with a
sentence that names the right package.

### Maps of tiles

A map is written as it looks, one mark for each tile. So a hole in the floor is seen in the file, and in Git as one line that changed.

```toml
rubra = 1
flat = true

[tiles.yard]                   # one picture with many small ones in it
picture = "yard.png"
size = [16, 16]                # dots

[tile.stone]
mark = "#"
picture = { from = "yard", number = 0 }
solid = "full"
material = "concrete"

[tile.plank]
mark = "="
picture = { from = "yard", number = 2 }
solid = "platform"             # to jump up through, and stand on
material = "wood"

[tile.water]
mark = "~"
picture = { from = "yard", numbers = [3, 4, 5], seconds = 0.2 }

[prefab.coin]
mark = "o"                     # a prefab can have one as well
area = { ball = 0.3 }

[map.ground]
at = [0, 0]                    # its upper left corner
tile = 1.0                     # metres along each side
rows = '''
....................o...
..................=====.
......====.....##.......
.......o.......##...o...
############~~~#########
'''
```

- **A mark is one letter, digit or sign**, and belongs to one tile or prefab. `.` and a space are nothing. A mark that nobody knows is a mistake, with its line and how far in it stands.
- All rows are equally long. One that is not is a mistake as well, as whatever comes after the gap would have slid aside.
- **Several maps** lie over one another in the order of the file, the first one furthest behind. Whether somebody stands on a tile is said by the tile, so leaves in front of everything are a map of tiles without `solid`.
- **What a mark puts there has no id of its own**, only its place: `ground/20_0`. Nothing can point to it, as that would change when it is moved. Whatever has to be found gets a `[thing.ID]`.
- `solid` is `"full"` or `"platform"`, which is what `rubra.physics2d` has. Slopes are a `body` with corners.

### Maps from Tiled

A large map is painted and not typed. [Tiled](https://www.mapeditor.org) does that well, so **the editor of stage 15 has no tiles**, and stays as small as it was meant to be.

```toml
[map.ground]
file = "maps/ground.tmj"
tile = 1.0
```

| In Tiled | Here |
|---|---|
| The class of a tile in its set | The `tile` with that name, for `solid` and `material`. The picture is that of Tiled |
| A layer of tiles | A map, in the same order. Mirrored and turned tiles stay so |
| The class of an object | The prefab that is placed there |
| The name of an object | Its id, by the same rules |
| A property such as `coin.worth` | A change to the prefab |

Tiled saves `.tmj` itself, and makes one of a `.tmx` with `tiled --export-map json`. It has to have square tiles that stand upright, an end on each side, and its sets of tiles within the file. Anything else is refused with the name of
the setting to change. Dots become metres by the size of a tile.

[LDtk](https://ldtk.io) can write files for Tiled as well, so it needs no reader of its own.

## What a component has

`game.properties` says it once, beside the component in the code:

```blood
/// A coin to pick up.
@derive(std.Json, rubra.core.Properties)
pub struct Coin {
    /// How many points it brings.
    @rubra.core.Properties(least: "1", most: "100")
    pub worth: u32 = 5
}
```

From this come the name, the kind, the usual value, the limits, and the comment that the editor shows. The components of Rubra say it the same way, so there is no second list of them here.

- A game names its components once, before it reads a level: `"coin"` is a `Coin`. Blood does not find that out while a program runs.
- A name that nobody knows is a mistake, for components and for values. The message has the nearest one that there is.
- When a value gets another name, the old one is kept beside it. Files with the old one can still be read, and the editor writes the new one.

## Rules

**Proposed on 30 December 2026 for `game.rules` of stage 15, and not built.** With them a small game needs no Blood. A rule says one thing that happens, and what is done then:

```toml
[number.points]                # starts at 0

[number.seconds]
from = 45
each_second = -1
least = 0

[prefab.ball]
area = { ball = 0.3 }
look = { ball = 0.3, colour = "#F2B705" }

[prefab.ball.rule.pick_up]
when = { touch = "hero" }
then = [{ take_away = "this" }, { add = { points = 100 } }, { play = "coin" }]

[rule.won]
when = { none_left = "ball" }
then = [{ win = true }]

[rule.too_late]
when = { reach = { seconds = 0 } }
then = [{ lose = true }]
```

- **A rule stands where it belongs.** What happens with a thing stands with the thing or its prefab, so each ball brings its rule along. What concerns the whole level stands at the top.
- **A name** is `"this"`, the id of a thing, or a prefab, which means everything that was made from it. When a thing and a prefab have the same name, a rule that uses it is a mistake.
- A rule has a name of its own, by the same letters as an id. So a thing can change one rule of its prefab, or leave it out with `rule.pick_up.gone = true`.
- Numbers and rules for every level stand in `prefabs/`, beside the prefabs that they speak of.

### When

One of these:

| | |
|---|---|
| `touch = "hero"` | It comes into the `area` of this thing |
| `leave = "hero"` | It goes out again |
| `press = "use"` | The player does this act, such as with a key. With a thing it counts only while the player is in its `area` |
| `after = 3` | So many seconds after the level began, once |
| `every = 2` | Each time that so many seconds went by |
| `reach = { points = 500 }` | The number comes there, or past it, seen from where it starts |
| `none_left = "ball"` | The last one is gone |

`needs = { keys = 1 }` beside it asks for so many at least, and `lacks = { keys = 1 }` for fewer. `once = true` lets a rule happen a single time.

### Then

A list, done from left to right. Each entry is one of these:

| | |
|---|---|
| `take_away = "this"` | It is gone |
| `make = { is = "crate", at = "spout" }` | A new one from this prefab, where that thing is |
| `put = { thing = "hero", at = "gate" }` | Brings it where that thing is, at once |
| `move = { thing = "door", to = [0, 3, 0], speed = 3 }` | Lets it go there. `to` counts from where the level has it, so `[0, 0, 0]` closes the door again |
| `rest = "hero"` | From now on it is put back to here |
| `put_back = "hero"` | To where it rested last, or where the level has it |
| `add = { points = 100 }`, `set = { lives = 3 }` | Changes numbers, never below `least` or above `most` |
| `play = "coin"` | A sound, by its name in the folder of the game |
| `say = "It is locked"` | A text on the screen for some seconds |
| `win = true`, `lose = true` | The level ends, and no rule happens any more |
| `level = "next"` | Goes on with that level, or the one with this name |

A door that wants a key is two rules of the mat before it:

```toml
[thing.mat.rule.locked]
when = { touch = "hero" }
lacks = { keys = 1 }
then = [{ say = "It is locked" }]

[thing.mat.rule.open]
when = { touch = "hero" }
needs = { keys = 1 }
then = [{ add = { keys = -1 } }, { move = { thing = "door", to = [0, 3, 0], speed = 3 } }]
```

### In which order

1. The world goes on by a step, and then the numbers that change by themselves.
2. All rules that this step sets off are found: those of things in the order of the file, then those of the level.
3. They are done one after the other.

**What a rule causes is noticed in the next step**, a sixtieth of a second later. So two rules that set each other off never hold the game up, and the same keys always give the same game.
While a menu is open no rule happens.

### What rules cannot do

No sums, no loops, no rule within a rule, and no more conditions than those two. Ten points for each second that is left, targets that come out by chance, and a ball that flies off a bat stay in Blood. A list of rules that can do everything is a
language, and Blood is the better one.

**A game adds its own**, named once like a component: a struct for something that happens or is done, with the same limits and comments. The game says that it happened, and is told when it shall be done. The editor shows it between the others.

### Mistakes in rules

```text
levels/meadow.toml:21: there is no thing and no prefab "heros". Did you mean "hero"?
levels/meadow.toml:21: "touch" needs an "area", and this thing has none
levels/meadow.toml:27: "when" says two things, "touch" and "after". Make two rules of it
levels/meadow.toml:30: there is no "ball" in this level, so none can be left
levels/meadow.toml:34: "this" is the thing of a rule, and this one belongs to the level
```

A level has at most 10,000 rules, once all prefabs are placed, and at most 1,000 things that rules made are there at once. After that `make` does nothing, and a note says so.

### Not settled

- **What belongs to the game and not to a level**: its name, the order of its levels, its acts and their keys, and which numbers go on into the next level. `tool.app` needs a file for that.
- Which numbers are seen on the screen, and where.
- Texts of `say` in several languages.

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
- Numbers and rules of the whole level stand in `level.toml`. A rule that names a thing in a square that is not there does nothing to it.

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
levels/harbour.toml:52: "body.shapes[2]" needs one shape, and only one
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
| Tiles of a level, all maps together | 4,000,000 |
| `shapes` in one body | 16 |
| `corners` of one shape in 3D | 64 |

The third one is counted while they are placed: eight prefabs with ten parts each, one in the other, would be 100 million things from a file of a few lines.

The name of a model, picture or sound is only a name in the folder of the game. One with `/` at the beginning, `..` or `:` is refused, so that no level reaches other files.

## Versions

`rubra = 1` counts up when files of before would mean something else. New components and values do not need that. Files of an older version are always read, and written as the new one only when the
editor saves them. One of a newer version is refused, with a sentence that says to take a newer Rubra.

## Which stage does what

| Stage | |
|---|---|
| 6a | One file. `view`, `game`, prefabs without parts, things, `on`, `tags`, components of Rubra and of the game, ids by hand, flat levels with maps in rows, mistakes with their line, reading again when it was saved |
| 6b | Parts, `without`, `gone`, prefabs in one another and in `prefabs/`, `game.properties`, levels in several files, maps from Tiled |
| 8a | `cylinder`, `wedge`, `corners` in 3D, and `shapes` |
| 15 | Writing. `number` and `rule` |
| 18 | Loading and dropping squares while the game runs |

## Why not otherwise

| | |
|---|---|
| JSON | It has no comments, and one comma more or less makes a file that nobody can read. Saving it writes the whole file anew |
| A format of its own | It needs a reader, a writer and a page in every editor. Blood's `toml` already changes a file without losing a comment |
| One list of things, `[[thing]]` | A thing would only have a number, and that changes. As a table with a name, TOML itself refuses the same id twice |
| Maps of tiles as lists of numbers | Nobody sees a floor in them. For large maps that does not matter, as Tiled shows them |
| Rules as boxes with lines between them | They cannot be written by hand or compared in Git, and grow until nobody finds a way through them |
| Rules as a line of code, such as `"points + seconds * 10"` | It would be a second language with a reader, mistakes and a page of its own, beside Blood |
| All rules of a level in one list | A prefab could not bring its rules along, and each level would have to say them again |
| `half` and `radius` for a cylinder, as in the code | Everything else here has its whole size, and nobody measures half a barrel |
| All shapes of a body as parts of a prefab | Each part is a thing that others can point to, take out and move. The physics would have to guess which of them are one body |
| Bytes in place of text | They load faster, and Git cannot show what was changed. When a large world needs it, `tool.packing` can make them out of these files |

## What was tried

On 29 December 2026 with Blood 0.0.26 and its package `toml` 0.1.0, on a MacBook with an M5, outside of this repository:

- 20,000 things in 1.9 MB are read in 7 ms, in 16 ms with the place of each value in the file, and one value is changed in 7 ms.
- A changed value changes its line and no other, and the comment behind it stays. That also holds for a value in a prefab's part, on one line or in a table of its own. No change gives the same bytes.
- The first change to a part of a prefab is put into a table at the end of the file by `toml`, far from its thing. So the editor has to write that line itself, as `part.bulb.lamp.strength = 2.0`.
- The same id twice, a file that is cut short, one with the marks of a merge in it, and 5,000 brackets in one another are refused with the line.
- The three levels of ["Collect the Balls"](../../demos/balls/index.md) were written in this format by a program, and compared: all 78 things have the same place, size and path. They take about four
  times as many lines as in JSON with one thing on a line, and each line says one thing.
- `toml` says the line of what is no TOML. For all other mistakes the line has to come from its lossless tree, `parse_cst_bytes_with`.
- A package of one's own can have a derive that reads the name, limits, comment of a field, and whether it has a usual value. Limits have to be written as text, as an attribute takes no broken numbers.

- A component of a game is read with the `std.Json` that Blood has: its part of the file is made into JSON, and decoded into the struct. Usual values are filled in, and a name that is not there or a wrong
  kind is refused with the name of the value. So 6a does not need the derive of 6b.

- The same map of 24 by 9 tiles, once in rows and once from Tiled 1.12.2, was read into the tiles of `rubra.draw2d` and `rubra.physics2d`. Both had the same tiles and the same five things in the same places, and what fell onto it lay on
  the floor and on the planks where it should. One mark that was changed changed one line of the file.

On 30 December 2026 with Blood 0.0.27, also outside of this repository, for the rules:

- The three levels of "Collect the Balls" got rules, 23 or 24 lines more in each, and a player of about 220 lines that knows nothing of that game. It ran beside the game in Blood with the same moves. In 4,967 frames the hero was never
  elsewhere and the clock never different, to the last digit. Both picked up all 30 balls, and won. The one with rules says so one step later. The points for seconds that are left are missing, as they are a sum.
- In the pit the hero fell 19 times until the time was over, in both at the same moments and back to the same place.
- A yard with a key, a door, a lever, a hint and a clock that ticks was played by a test: locked without the key as often as one comes, open with it.
- Rules were read as a component by the reader of today, so prefabs hand them on already. `move` was called `move_to` there, and numbers and rules of the level stood in `game`.

On 30 December 2026 with Blood 0.0.28, in a copy of this repository, for more shapes:

- The reader of `rubra.scene` got the four of them, in about 170 lines, and its 78 tests still passed.
- A yard with a barrel, a ramp, a stone, a mallet and a table of five boxes was played for ten seconds. The barrel stood, and one that lay on the ramp rolled down. The stone lay still on its flat side. A crate stayed on the
  table, and a ball lay between its legs without being pushed. Somebody walked up the ramp to its upper edge.
- The mallet had the weight that was worked out by hand, 61.4 kg. Leaning by 20 degrees it fell, and came to rest on its head.
- A prefab with a `cylinder` became a `box` with `body.box`, as a shape takes the place of another there already.
- An `area` of two balls noticed who came into the second one, and a box that was turned within `shapes` lay as it should.
- 15 mistakes were told with their line. For one within `shapes` it is the line where the list begins, and the sentence says which one of them it is.

`shapes` in flat levels were built and tested later, with 8a. Not tried: whether 16 is the right limit.

Not tried of the rules: `leave`, `make`, `put`, `set`, `level`, changing one rule of a prefab, flat levels, and what a game adds itself.

Not tried of the rest: files that Tiled itself saved with classes, properties and turned tiles, as those in the tests are written by hand, and files from LDtk.
