# rubra.core

What every other package stands on: entities and their components, systems, events, time in fixed steps, chance that repeats, and the small sums of a game.
A program that only plays sounds or reads a model can do without it.

## Smallest example

Two coins hang in the air, and one of them has a speed. It prints `1 falls`.

```blood
namespace falling

priv struct World {
    entities: rubra.core.Entities
    heights: rubra.core.Store<f32>
    speeds: rubra.core.Store<f32>
    moving: rubra.core.Group
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let w = World {
        entities: rubra.core.Entities.new()
        heights: rubra.core.Store.new()
        speeds: rubra.core.Store.new()
        moving: rubra.core.Group.new()
    }
    let coin = w.entities.spawn()
    let _ = w.heights.insert(coin, 10.0)
    let _ = w.speeds.insert(coin, -2.0)
    let _ = w.heights.insert(w.entities.spawn(), 10.0)

    let count = w.moving.align(mut w.heights, mut w.speeds)
    for i in 0..count { w.heights.rows[i] += w.speeds.rows[i] }
    std.sys.Stdio.write_out("$count falls\n")?
}
```

## What it can do

### Keep what things are like

An `Entity` is only a number. What it is like is in a `Store` for each kind of component, and a game keeps its stores in one struct. An old handle never reaches who came later:
the generation in it is another one.

<!-- at hand: mut entities: rubra.core.Entities, mut health: rubra.core.Store<f32> -->
```blood
let crate = entities.spawn()
let _ = health.insert(crate, 100.0)
let _ = health.edit(crate, { mut points => points -= 25.0 })
if health.get(crate) is .Some(points) && points <= 0.0 {
    let _ = health.remove(crate)
    let _ = entities.despawn(crate)
}
```

`despawn` does not know the stores. Take the components out as well, or they stay until the place is used again.

### Go through thousands of things

Line two stores up with a `Group`, and go through both like through two plain lists. A store can be in line with one other. The fastest way is to give the rule to `update_with`, which
takes less than half as long as a loop of one's own. A `Vec3Store` has it as well, and keeps all x, all y and all z apart for whoever needs them like that.

<!-- at hand: mut places: rubra.core.Store<math.Vec3>, mut speeds: rubra.core.Store<math.Vec3>, mut moving: rubra.core.Group, seconds: f32 -->
```blood
let count = moving.align(mut places, mut speeds)
places.update_with(speeds, count, { place, speed => place.add(speed.scale(seconds)) })
```

### Run systems in the right order

```blood
priv struct Game { score: u64 }

priv fn count(mut game: Game) { game.score += 1 }
priv fn double(mut game: Game) { game.score *= 2 }

priv fn systems() -> rubra.core.Systems<Game> fails { rubra.core.NoOrder } {
    let all: rubra.core.Systems<Game> = rubra.core.Systems.new()
    all.add("double", double, ["count"])
    all.add("count", count)
    all.prepare()?
    all
}
```

`prepare` refuses a name that nobody has, one that two have, and systems that wait for each other, and says which.

### Tell others what happened

Every system keeps a `Reader` of its own, and sees each event once. `next_frame` forgets what is a whole frame old. Who reads less often than that is told how many it missed.

<!-- at hand: mut hits: rubra.core.Events<u64>, mut reader: rubra.core.Reader -->
```blood
hits.send(5)
let points: u64 = 0
let missed = hits.read(mut reader, { worth => points += worth })
hits.next_frame()
```

### Go on in steps of a fixed length

The `Clock` is told what time it is, so that a test can say any time. `Steps` turns that into steps that are all equally long, and `between` says where to draw.

<!-- at hand: mut clock: rubra.core.Clock, mut steps: rubra.core.Steps, now: f64 -->
```blood
clock.tick(now)
for _ in 0..steps.advance(clock.seconds) {
    // Move the world on by steps.step here.
}
let part = steps.between()
```

### Draw between two steps

A display shows its frames whenever it likes, and what is drawn where the last step left it trembles. A `Smooth` keeps where things were a step ago as well, and gives the place between.

<!-- at hand: mut places: rubra.core.Smooth<rubra.core.Placing>, mut steps: rubra.core.Steps, clock: rubra.core.Clock, crate: rubra.core.Entity, placing: rubra.core.Placing, gate: rubra.core.Placing -->
```blood
for _ in 0..steps.advance(clock.seconds) {
    // Move the world on by steps.step here. Then:
    places.next_step()
    let _ = places.put(crate, placing)
}
places.each(steps.between(), { entity, drawn =>
    let middle = drawn.position
})
let one = places.at(crate, steps.between())
// Somewhere else at once, as after a gate.
let _ = places.set(crate, gate)
```

What is new is there at once, and what is told nothing rests. Turns go the short way round. Take out with `remove` who is gone. Everything is drawn up to one step late. Besides a `Placing` it takes
whatever can be mixed, such as a `Vec2` for a flat game. An angle as a bare number would go the long way round, so keep a turn.

### Throw dice

```blood
let dice = rubra.core.Random.new(7)
let eyes = dice.below(6) + 1
let aside = dice.between(-0.2, 0.2)
let way = dice.pick(["left", "right"])

let deck = Vec.from_fn(32, { card => card })
dice.shuffle(mut deck)
```

The same seed gives the same numbers. It is no good for secrets.

### Move something softly

A `Tween` goes from one value to another in a given time, along one of 31 curves. A `Spring` follows a goal that may move at any time. Both work with numbers, vectors and, for the
`Tween`, turns and colours.

```blood
let door = rubra.core.Tween { from: 0.0f32, to: 2.0, seconds: 0.4, ease: .Out(.Cubic) }
let height = door.step(1.0 / 60.0)

let zoom = rubra.core.Spring.new(1.0f32, 200.0)
zoom.target = 2.0
let now = zoom.step(1.0 / 60.0)
```

A long frame cannot make a spring explode: one long step gives the same as many short ones.

### Follow a way through points

```blood
let way = rubra.core.Spline { points: [math.Vec3.ZERO, math.Vec3.X, math.Vec3.ONE].to_vec(), is_closed: true }
let place = way.at(0.25)
let metres = way.length()
```

Each stretch between two points counts as much as any other, so where points are closer together it goes slower.

### Hang things on others

<!-- at hand: mut tree: rubra.core.Tree, arm: rubra.core.Entity, sword: rubra.core.Entity -->
```blood
let _ = tree.put(arm, rubra.core.Placing.at(math.Vec3.new(0.0, 1.4, 0.0)))
let _ = tree.put(sword, rubra.core.Placing.at(math.Vec3.X), .Some(arm))
let _ = tree.edit(arm, { mut p => p.rotation = math.Quat.from_rotation_z(0.5) })
tree.update()
let tip = tree.position(sword)
```

Places in the world are those of the last `update`.

### Find who is near

```blood
let grid = rubra.core.Grid.new(2.0)
let bounds = [rubra.core.Bounds.around(math.Vec2.ZERO, math.Vec2.splat(0.5))].to_vec()
grid.fill(bounds)
let found: u64 = 0
grid.around(math.Vec2.X, 3.0, { _ => found += 1 })
```

The grid is flat and has no edges. What it finds are numbers in the list that it was filled with.

### Read files, and remember something

A game names its files, and never says where they are. The packages for each system bring the service `Files`, and a test keeps them in memory.

<!-- at hand: x: u64; needs: rubra.core.Files -->
```blood
let level = rubra.core.Files.read("levels/first.toml") catch { rubra.core.FileProblem { .. } => return }
rubra.core.Files.keep("record", [3, 120]) catch { rubra.core.FileProblem { .. } => return }
let record = rubra.core.Files.recall("record") catch { rubra.core.FileProblem { .. } => return }
```

A name goes down through folders and nowhere else: one with `/` at the beginning, `..` or `:` is refused, as a level from a stranger may only name what belongs to the game.

### Let a helper work beside the game

Reading and unpacking a large file takes longer than a frame. A `Helper` does it on another thread, and the game takes what it made when it is done. An `Errand` says which files it needs, one after the other, as a file may name
others, and what it makes of them.

```blood
@derive(Copy)
priv struct Map { number: u64 }
priv struct Heights { all: Vec<u8> }

impl rubra.core.Errand<Heights> for Map {
    fn next_file(mut map: Map, files: [rubra.core.Gathered]) -> Option<str> {
        if files.is_empty() { .Some("maps/${map.number}.bin") } else { .None }
    }
    fn make(move map: Map, move files: Vec<rubra.core.Gathered>) -> Heights {
        // This runs beside the game.
        match files[0].bytes {
            .Ok(bytes) => Heights { all: bytes.clone() }
            .Err(_) => Heights { all: [] }
        }
    }
}

priv fn play(mut window: rubra.macos.Window) needs { rubra.macos.Host, std.tasks.Tasks } {
    rubra.core.with_helper<Map, Heights>({ mut helper =>
        helper.begin(Map { number: 3 })
        while window.next_frame() {
            if helper.take() is .Some(heights) { let land = heights.all }
            window.show()
        }
    })
}
```

`main` provides `std.tasks.PoolTasks` for the thread. Things are handed over in the order in which they were asked for, at most one for each `take`. When the game ends, what has not begun is left undone. For models, pictures, sounds, music and fonts `rubra.game` has the errands ready,
see `Wanted` there.

### Read a level from a file

[docs/levels.md](../../docs/levels.md) says how a level is written. A `LevelReader` is told once which structs the components of the file become. A stage names those of Rubra, such as `body` and
`look`, and a game its own. `game` is for values of the game itself.

```blood
@derive(std.Json)
priv struct Coin { worth: u32 = 5 }

@derive(std.Json)
priv struct Rules { title: str = "", seconds: u32 }

priv fn worth_of_all(file: str) -> u32 needs { rubra.core.Files } fails { rubra.core.BadLevel } {
    let reader = rubra.core.LevelReader.new()
    reader.component<Coin>("coin")
    reader.game<Rules>()

    let level = reader.read(file)?
    let worth = level.game<Rules>().seconds
    for thing in level.things {
        if level.component<Coin>(thing, "coin") is .Some(coin) { worth += coin.worth }
    }
    worth
}
```

What a thing does not say comes from its prefab, and then from the usual values of the struct. A field without a usual value has to be in the file. Angles in components stay in degrees and boxes keep
their whole size, as they are written: whoever names the component turns them into what it needs. `at` and `turn` of a thing are in metres and radians.

A component can have whatever `std.Json` reads, and besides that:

| | In the file |
|---|---|
| `Triple`, `Pair` | `[0, 1.5, -2]`, `[4, 0.5]`: a `Vec3` or a `Vec2` in `vec` |
| `Colour` | `"#F2B705"`, or a name such as `"gold"` or `"dark_blue"` |
| `FileName` | the name of a file of the game. One that leads out of its folder is refused |
| `read_word` | for a choice: one word out of a few, all of which are told to whoever writes another one |

When only one of some values makes sense, name them: `reader.component<Area>("area", ["ball", "box"])`. Then a thing with a `box` does not get the `ball` of its prefab.

### Find things in a level

<!-- at hand: level: rubra.core.Level -->
```blood
let start = if level.find("start") is .Some(i) { level.things[i].at } else { math.Vec3.ZERO }
for i in level.from_prefab("coin") {
    let coin: view rubra.core.Thing = level.things[i]
    // The number of the thing that it hangs on, such as a ferry.
    let below = coin.on
}
let doors = level.with_tag("door").len()
```

A flat level has maps as well. `level.maps` are in the order of the file, the first one furthest behind, and what their marks put there as things is behind all others in `level.things`.

<!-- at hand: level: rubra.core.Level -->
```blood
for map in level.maps {
    if map.tile_at(3, 0) is .Some(i) {
        let tile: view rubra.core.LevelTile = level.tiles[i]
        let is_floor = tile.solid != .No
    }
}
```

### Say once what can be set on a component

A struct with `Properties` says beside each field what is not in its type. Then a level is checked by that as well, and an editor can ask for all of it.

```blood
/// A coin to pick up.
@derive(std.Json, rubra.core.Properties)
priv struct Coin {
    /// How many points it brings.
    @rubra.core.Properties(least: "1", most: "100")
    worth: u32 = 5
    /// How it takes it when somebody comes close.
    @rubra.core.Properties(words: "calm shy", old: "temper")
    mood: str = "calm"
}

priv fn list() -> str {
    let reader = rubra.core.LevelReader.new()
    reader.described<Coin>("coin")
    let out = reader.about("coin")
    for one in reader.properties("coin") { out.push("\n${one.name}: ${one.about} Usually ${one.usual}") }
    out
}
```

`described` takes the place of `component`, and `described_game` that of `game`. A level then says `"coin.worth" goes from 1 to 100, and this is 500`. In a place or a list the limits are for each number.
`old` is a name that the value had before: files with it are still read. `words` only tells which words there are, and the type has to refuse all others, as an enum does.

### Make a thing once, and place it often

A prefab can have parts, and stand in others. In a level all that is done already: each part is a thing of its own, right behind the one that it belongs to, and hangs on it by `on`.

<!-- at hand: level: rubra.core.Level -->
```blood
if level.find("by_the_bench/bulb") is .Some(i) {
    let bulb: view rubra.core.Thing = level.things[i]
    // Where it is on what it hangs on, which is the lamp post here.
    let above = bulb.at.y
    let post = bulb.on
}
```

`from_prefab("lamp_post")` also has what is made from a prefab that is made from `lamp_post`. Prefabs for several levels lie in files in the folder `prefabs`, which `read` looks through. Files there that say
`flat = true` are for flat levels, and all others for those in 3D.

### Split a large level into squares

`reader.read("levels/harbour")` reads `levels/harbour.toml`, or the folder `levels/harbour` with its `level.toml` and a file for each square. The game notices no difference. Whoever wants to load and
drop squares while the game runs asks in which one something lies:

<!-- at hand: level: rubra.core.Level, thing: rubra.core.Thing -->
```blood
// Nothing for what stands in `level.toml` and is always there, and for all in a level of one file.
if level.square_of(thing) is .Some(square) {
    let metres = level.square_size ?? 0.0
    let left = square.x.to_f32() * metres
}
```

In a large world the squares come one by one. `open` reads what is always there, and `read_square` one square with it. What points into a
square that was not read is told in `level.notes`, and `level.away` has the numbers of the things that hang on it.

```blood
priv fn first_square(
    reader: rubra.core.LevelReader,
) -> rubra.core.Level needs { rubra.core.Files } fails { rubra.core.BadLevel } {
    let opened = reader.open("levels/island")?
    reader.read_square("levels/island", opened.squares[0])?
}
```

`Square.at(place, metres)` says in which square a place lies. Which squares are wanted, and when, is what `Region` of [`rubra.scene`](../scene/README.md) knows.

The files of the squares of a flat level are called `x0_y0.toml`. A thing that lies in another square than its file is in `level.notes`.

### Paint a map with Tiled

`[map.ground]` with `file = "maps/ground.tmj"` reads a map from Tiled. Each layer of tiles becomes a map of `level.maps`, called `ground/` with the name of the layer, and each object a thing. The tiles
have the pictures that they have in Tiled, and `solid` and `material` of the `tile` with the name of their class. They can be mirrored and turned:

<!-- at hand: map: rubra.core.LevelMap -->
```blood
if map.laid_at(3, 0) is .Some(laid) {
    let picture = laid.tile
    let quarters = laid.quarters
    let is_mirrored = laid.is_mirrored
}
```

A `TileSheet` from Tiled can have a `margin` and `spacing` around its small pictures. What would look different in the game than in Tiled is refused with the name of the setting that has to be changed,
and what is hidden there is left out with a note.

### Say what is wrong in a level

A level with mistakes is not used. All are told at once, up to 20, in the order of the file:

```text
levels/harbour.toml:12: "body" has no "densty". Did you mean "density"?
levels/harbour.toml:40: there is no prefab "crete". Did you mean "crate"?
```

What only the game can know it tells in the same way, with the line of a value, or of what is around it when it is not there:

<!-- at hand: level: rubra.core.Level; needs: std.sys.Stdio -->
```blood
let wrong: Vec<rubra.core.Mistake> = []
if level.find("hero") is .None { wrong.push(level.mistake("thing.hero", "a level needs a hero")) }
for i in level.from_prefab("coin") {
    let coin: view rubra.core.Thing = level.things[i]
    if coin.on is .None { wrong.push(level.mistake_in(coin, "at", "this coin floats in the air")) }
}
if !wrong.is_empty() { std.sys.Stdio.eprintln(rubra.core.BadLevel.new(wrong).text()) }
```

`level.notes` has what is no mistake and still worth a word, such as a thing 20 kilometres away. `level.files` are the names of all files that the level was read from, to look whether one was saved again.

### Name a colour

```blood
let warning = rubra.core.Colour.RED.fade(0.5)
let teal = rubra.core.Colour.from_wheel(180.0, 1.0, 0.6)
let light = teal.to_light()
```

## Limits

- 4,294,967,295 entities at once, and as many generations of each.
- A `Grid` finds everything within 1,000,000,000 cells of the middle quickly, and what is further out slowly.
- `add_scaled` and `update_with` work with numbers of 32 bits: beyond 16 km from the middle a place is only right to a millimetre.

- A file of a level has at most 16 MB and 20,000 things. A level has at most 200,000 things together with those of its maps, 4,000,000 tiles, and 64 MB in the components of all things once prefabs are
  applied. What is beyond that is refused before there is memory for it.
- Of a component with a value of the wrong kind only the first one is told. When that is right, the next one is.
- Up to 8 prefabs stand in one another. All files of a level together have at most 256 MB.
- A `Helper` has one thread, and does one errand after the other. In a browser there is none beside the game: `take` does the next errand itself, and that frame takes as long as the errand.
- Of an object in Tiled its place, turn, class, name and properties count. Its size does not, as a prefab has one of its own. Polygons, texts, templates, pictures as layers and infinite maps are refused.
- Maps from Tiled were only tried with files written by hand after its documented format.

## How fast it is

Nanoseconds for each entity, on 1 January 2027 on a MacBook with an M5, with Blood 0.0.30, the middle of three runs of `rubra bench entities`, which measures it again. "At its fastest" is
Bevy without a system around a loop, without noting what was changed, with all that are alike made at once, and with components kept so that they change quickly. A delta is how much longer
that takes than the way of Rubra beside it, and below 0 it is shorter. Below 10% it is close to a draw.

| Entities | Work | Bevy 0.20.1 | At its fastest | `Store` | Delta | `Vec3Store` | Delta |
|---:|---|---:|---:|---:|---:|---:|---:|
| 10,000 | move those that have a speed, with `update_with` | 0.24 | 0.13 | 0.13 | 0% | 0.18 | -28% |
| 10,000 | the same in bulk, here with `add_scaled` | 0.18 | 0.13 | 0.13 | 0% | | |
| 10,000 | make one with its components | 13.02 | 9.44 | 7.29 | +29% | 9.49 | -1% |
| 10,000 | find one by its entity | 2.42 | 2.42 | 1.39 | +74% | 1.32 | +83% |
| 10,000 | take a component away and give it back | 40.99 | 24.92 | 4.58 | +444% | 7.75 | +222% |
| 100,000 | move those that have a speed, with `update_with` | 0.28 | 0.23 | 0.23 | 0% | 0.25 | -8% |
| 100,000 | the same in bulk, here with `add_scaled` | 0.26 | 0.23 | 0.23 | 0% | | |
| 100,000 | make one with its components | 11.04 | 8.62 | 6.49 | +33% | 8.26 | +4% |
| 100,000 | find one by its entity | 3.67 | 3.67 | 2.52 | +46% | 2.16 | +70% |
| 100,000 | take a component away and give it back | 43.09 | 25.84 | 4.73 | +446% | 8.12 | +218% |

Moving many is a draw for a `Store`, and a `Vec3Store` is slower there. A loop of one's own over the rows of a `Store` took 0.31 on 29 December 2026. What Bevy keeps so that it changes quickly
takes it 1.00 to go through, in place of 0.13.

## Where to begin reading

For those who read the code of this package. Each subject has a file of its own, and these come first:

1. [`entities/entities.blood`](entities/entities.blood): what a thing of a game is.
2. [`entities/stores.blood`](entities/stores.blood): what things are like, one store for each kind.
3. [`entities/systems.blood`](entities/systems.blood): what a game does with them, and in which order.
4. [`levels/reader.blood`](levels/reader.blood): what a game calls to read a level.
5. [`levels/loading.blood`](levels/loading.blood): from the name of a level to all its files, and from those to a level.
6. [`time.blood`](time.blood): how long a frame took, and how many steps are due.

The folders:

- [`entities/`](entities/): things, their components, events, systems, and what hangs on what.
- [`levels/`](levels/): reading a level. It works in this order: `loading` finds the files; `written`, `scalars` and `json` read them into trees; `tops`, `prefabs`, `squares`, `things` and `maps` (with `rows` and the three `tiled` files) make things of them; `hanging` ties them; `level` is what comes out. `describing`, `properties`, `checks` and `ranges` say what a component may hold, and `mistakes`, `sources` and `telling` where something is wrong.
- [`moving/`](moving/): easing, springs, splines, drawing between steps, and things that fly.

[`snapshot_bytes.blood`](snapshot_bytes.blood) and [`mentions.blood`](mentions.blood) are for the packages that keep a world as bytes, or long lists that name bodies. A game needs neither.

## What it needs

No other package of Rubra. Of Blood's own packages: `math` and `toml`.

## What is missing

Nothing that is planned.
