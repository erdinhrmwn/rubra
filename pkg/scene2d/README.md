# rubra.scene2d

Puts a flat game on one stage: bodies, looks, maps of tiles, somebody who runs, things that hang on others, and time, by hand or from a level.

**When to leave it out:** A puzzle or a card game, where nothing falls. That needs only [`rubra.draw2d`](../draw2d/README.md). A game in 3D takes [`rubra.scene`](../scene/README.md).

## Smallest example

A ball falls onto the ground. It prints `The ball rests 0.5 metres above the ground`.

```blood
namespace flat

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let stage = rubra.scene2d.Stage.new()
    let ground = rubra.physics2d.Shape.Box(math.Vec2.new(10.0, 0.5))
    stage.add(rubra.physics2d.Body.fixed(ground, math.Vec2.new(0.0, 0.5)))
    let falling = rubra.physics2d.Body.loose(.Ball(0.5), math.Vec2.new(0.0, -4.0), 300.0)
    let ball = stage.add(falling, rubra.scene2d.Look { colour: rubra.core.Colour.GOLD })

    for _ in 0..180 { stage.step() }

    let .Some(place) = stage.position(ball) else { return }
    let height = (place.y * -10.0).round() / 10.0
    std.sys.Stdio.write_out("The ball rests $height metres above the ground\n")?
}
```

## What it can do

Everything is in metres, kilograms, seconds and radians, and **`y` grows down**, as on a sheet. It is used like the stage in 3D, so whoever knows one knows the other.

### Show it in a window

`advance` lets the time of a frame pass, in steps that are all equally long. `draw` shows everything between the last two steps, so that nothing trembles. `advance(0.0)` stands still, which is all that a pause needs.

<!-- at hand: mut stage: rubra.scene2d.Stage, hero: rubra.core.Entity, mut camera: rubra.draw2d.Camera, mut sheet: rubra.draw2d.Sheet, seconds: f32, is_paused: bool, mouse: math.Vec2 -->
```blood
stage.advance(if is_paused { 0.0 } else { seconds })
if stage.drawn(hero) is .Some(place) { camera.follow(place.at, seconds) }
sheet.fill(rubra.core.Colour.new(170, 210, 240))
stage.draw(camera, mut sheet)
```

Usually 12 metres go from the upper edge to the lower one, in a window of any size. `stage.scale` says something else, and `camera.zoom` comes on top of that. Whatever is drawn before `draw` lies behind the stage, and what
comes later in front of it. `scaled` is the camera as `draw` uses it, for the mouse and for things that you draw into the world yourself:

```blood
stage.scale = .Room(math.Vec2.new(20.0, 10.0))
let seen = stage.scaled(camera, sheet)
let aim = seen.to_world(sheet, mouse)
sheet.placing = seen.placing(sheet)
sheet.circle(aim, 0.2, rubra.core.Colour.RED)
sheet.placing = rubra.draw2d.Affine.SAME
```

### Put things on it, move them, and take them away

```blood
let crate = stage.add(rubra.physics2d.Body.loose(.Box(math.Vec2.splat(0.5)), math.Vec2.ZERO, 500.0))
let _ = stage.push(crate, math.Vec2.new(0.0, -900.0))
let _ = stage.put(crate, math.Vec2.new(4.0, -2.0))
let sun = rubra.scene2d.Look { shows: .Shape(.Ball(1.5)), colour: rubra.core.Colour.GOLD, layer: -5 }
let _ = stage.add_look(sun, math.Vec2.new(9.0, -8.0))
let goal = stage.add_area(.Box(math.Vec2.ONE), math.Vec2.new(20.0, 0.0))
let _ = stage.take_away(crate)
```

`put` moves something at once, without a slide there. The bodies are open as `stage.world`, which does all that [`rubra.physics2d`](../physics2d/README.md) can: rays, joints, water, gravity.

A thing can also begin as a place, and get one part after the other:

```blood
let thing = stage.add_place(math.Vec2.new(3.0, 0.0))
stage.give_body(thing, rubra.physics2d.Body.fixed(.Ball(0.5), math.Vec2.ZERO))
let _ = stage.looks.insert(thing, rubra.scene2d.Look { colour: rubra.core.Colour.BLUE })
```

### Say how it looks

Without anything else a thing is seen in the shape of its body, in white. A `Look` shows a shape of its own, a picture or a part of one with its size in metres, or a figure with movements.

<!-- at hand: mut stage: rubra.scene2d.Stage, crate: rubra.core.Entity, wood: rubra.draw2d.ImageId -->
```blood
let picture = rubra.scene2d.Picture { image: wood, size: math.Vec2.splat(1.0) }
let _ = stage.looks.insert(crate, rubra.scene2d.Look { shows: .Picture(picture), layer: 2 })
let _ = stage.looks.edit(crate, { mut look => look.is_hidden = true })
```

A higher `layer` lies in front, and in the same one whoever came later. This holds for things and maps alike. An area is only seen when its look has something of its own.

### Let somebody run

Their feet are at the place that you give. What they can do is on the page of [`rubra.physics2d`](../physics2d/README.md#let-somebody-run-and-jump).

<!-- at hand: mut stage: rubra.scene2d.Stage, mut sheet: rubra.draw2d.Sheet, dots: rubra.draw2d.Dots, right: f32, is_pressed: bool -->
```blood
let parts = sheet.keep_parts(dots, rubra.draw2d.grid(dots.wide, dots.high, 16, 24))
let sprites = rubra.draw2d.Sprites.new(parts)
let _ = sprites.add(rubra.draw2d.Movement.new("stand", 0, 1))
let _ = sprites.add(rubra.draw2d.Movement.new("run", 1, 6))
let _ = sprites.add(rubra.draw2d.Movement.new("jump", 7, 1))
let figure = stage.keep_figure(move sprites, 14.0)
let look = rubra.scene2d.Look { shows: .Figure(figure) }
let hero = stage.add_runner(math.Vec2.new(2.0, 0.0), look)

let _ = stage.runners.edit(hero) { mut runner =>
    runner.steer(right * runner.build.run_speed)
    if is_pressed { runner.jump() }
}
```

With 14 dots to a metre, 24 of them are as high as somebody is. The movements are chosen by their names: `stand`, `run`, `duck`, `jump`, `fall`, `hang`, `slide` and `fly`. Where one is missing another is taken. Running is
seen as fast as it is, and to the left everything is mirrored, so draw them looking to the right. A game can choose as well:

<!-- at hand: mut stage: rubra.scene2d.Stage, hero: rubra.core.Entity -->
```blood
let _ = stage.play(hero, "wave")
for shown in stage.shown {
    // The number of an event that a picture has, such as the sound of a step.
    let sound = shown.event
}
```

### Show somebody as a figure with bones

A flat figure of [`rubra.draw2d`](../draw2d/README.md) goes through its movements by itself, as sprites do: standing, walking, running, ducking, jumping and falling. It turns around when they run the other way.

<!-- at hand: mut stage: rubra.scene2d.Stage, mut sheet: rubra.draw2d.Sheet -->
```blood
let (person, images) = rubra.draw2d.FlatFigure.paper_person(mut sheet)
// So many units of the figure are one metre: it is 100 units high.
let kind = stage.keep_bones(move person, move images, 55.0)
let hero = stage.add_runner(math.Vec2.ZERO, rubra.scene2d.Look { shows: .Bones(kind) })
let _ = stage.wear(hero, ["hat", "coat"])
let _ = stage.play(hero, "jump", false, true)
```

Its movements are found by their names: "stand", "walk", "run", "duck", "jump", "fall", "hang", "slide" and "fly". `stage.puppetry` has the pose of each one, to reach for something after a step with `FlatFigure.reach`.

### Light it

Lamps have a place on the stage like anything else. Their shadows fall behind the solid tiles of maps and behind fixed bodies, so there is nothing to tell them about walls.

<!-- at hand: mut stage: rubra.scene2d.Stage, camera: rubra.draw2d.Camera, mut sheet: rubra.draw2d.Sheet, at: math.Vec2 -->
```blood
// Reach, height and softness are in metres here.
let lamp = rubra.draw2d.FlatLamp { reach: 8.0, height: 1.0, softness: 0.15 }
let _ = stage.add_lamp(at, lamp)
// In each frame, in place of `draw`:
stage.draw_lit(camera, mut sheet, rubra.core.Colour.new(50, 50, 80))
sheet.text("Score 120", math.Vec2.new(12.0, 12.0), 24.0, rubra.core.Colour.WHITE)
```

A lamp goes along with what it hangs on, see `hang`. Files of levels have no word for lamps: add them in the program.

### Build the land of tiles

A map is drawn and stood upon from one place. Write it as it looks, and get told where all other marks are:

<!-- at hand: mut stage: rubra.scene2d.Stage, yard: rubra.scene2d.TileSetId -->
```blood
let grass = rubra.scene2d.TilePicture { from: yard, tile: rubra.draw2d.Tile { number: 3 } }
let _ = stage.add_tile(rubra.scene2d.TileKind { mark: '#', picture: .Some(grass), solid: .Full })
let _ = stage.add_tile(rubra.scene2d.TileKind { mark: '=', solid: .Platform })
let coins: Vec<math.Vec2> = []
let map = stage.read_map("..o..\n.===.\n#####") { mark, at => if mark == 'o' { coins.push(at) } }
let ground = stage.add_map(move map, math.Vec2.ZERO)
```

`keep_tiles` keeps the pictures. Several maps lie over one another by their `layer`, and tiles that are not `solid` are only seen, such as leaves in front of everything. `TileSet.animate` makes water move, which stands still
in a pause. One tile that changes does so for the eye and for the feet:

<!-- at hand: mut stage: rubra.scene2d.Stage, ground: rubra.core.Entity, blast: math.Vec2 -->
```blood
if stage.tile_at(ground, blast) is .Some((x, y)) && x >= 0 && y >= 0 {
    let _ = stage.maps.edit(ground) { mut map =>
        if x.to_u64() < map.wide() && y.to_u64() < map.high() {
            map.set(x.to_u64(), y.to_u64(), rubra.scene2d.TileId.NONE)
        }
    }
}
```

### Build it from a level

A flat level is a file that says what is there, as [docs/levels.md](../../docs/levels.md#flat-levels) tells. `know` names all components of Rubra to the reader: `body`, `area`, `look`, `runner`, `path` and `spin`. A game names its own beside them.

```blood
@derive(std.Json)
priv struct Coin { worth: u32 = 5 }

priv struct Yard {
    stage: rubra.scene2d.Stage
    hero: rubra.core.Entity
    coins: rubra.core.Store<Coin>
}

priv fn read_yard(file: str) -> Yard needs { rubra.core.Files } fails { rubra.core.BadLevel } {
    let reader = rubra.scene2d.level_reader()
    reader.component<Coin>("coin")
    let level = reader.read(file)?

    let stage = rubra.scene2d.Stage.new()
    let built = stage.build(level)?
    let .Some(hero) = built.find(level, "hero") else {
        fail rubra.core.BadLevel.new([level.mistake("thing.hero", "a yard needs a hero")])
    }
    let coins: rubra.core.Store<Coin> = rubra.core.Store.new()
    for i in 0..level.things.len() {
        let .Some(coin) = level.component<Coin>(level.things[i], "coin") else { continue }
        let _ = coins.insert(built.entities[i], move coin)
    }
    Yard { stage: move stage, hero, coins: move coins }
}
```

`built.entities` has the entity of each thing by its number in the level. `find`, `from_prefab` and `with_tag` ask for some of them, and `built.camera` looks at where the level begins. A level with a mistake is refused with all of
them and their lines, and the stage stays as it was. To begin anew, call `clear` and build again: the same steps then end in the same places.

Without pictures boxes stand in, which is all that a test needs. A game hands over those that the level names, once:

<!-- at hand: mut stage: rubra.scene2d.Stage, level: rubra.core.Level, mut assets: rubra.game.Assets, mut sheet: rubra.draw2d.Sheet, hero: rubra.scene2d.FigureId; needs: rubra.core.Files -->
```blood
let art = rubra.scene2d.Art.new()
for name in art.wants(level) {
    let image = assets.picture(mut sheet, "pictures/$name")
    art.give(level, mut sheet, name, image)
}
// What the level calls `figure = "hero"`, from `keep_figure`.
art.give_figure("hero", hero)
stage.clear()
let built = stage.build(level, art) catch { rubra.core.BadLevel { .. } => return }
```

Keep `art` beside the stage. For the next level `wants` names only what is new.

Maps that were painted in [Tiled](https://www.mapeditor.org) need nothing more: each of their layers is a map of its own, with tiles as they were turned and mirrored there.

- The first map lies in layer 0, the second in layer 1 and so on. A thing lies in front of the map in its own layer, so with a `layer` of 1 it is seen between the second and the third.
- A thing that has a `body` and an `area` has both. The area is somebody of its own on the stage, and `stage.thing_of(visit.area)` is the thing that it belongs to. It can be asked for any visit.
- Areas notice who runs, and loose things, which have the layer `"prop"` when a level says none.

### Send a lift

It goes on by itself and takes along who stands on it. Coins, clouds and whole maps can be sent too.

<!-- at hand: mut stage: rubra.scene2d.Stage, lift: rubra.core.Entity, lamp: rubra.core.Entity, sword: rubra.core.Entity, hero: rubra.core.Entity -->
```blood
let how = rubra.physics2d.Travel { speed: 2.0, wait: 1.0, repeats: .ToAndFro }
let _ = stage.send(lift, [math.Vec2.new(8.0, -6.0), math.Vec2.new(8.0, 0.0)], how)
let _ = stage.spin(lamp, 0.5)
```

`spin` lets something go on turning, by so many radians in a second, also while it is on a way.

### Hang things on others

They go and turn along, may carry others themselves, and are taken away together. When one is sent, its stops are as seen from what it hangs on.

```blood
let _ = stage.hang(lamp, lift, math.Vec2.new(0.0, -2.0))
let _ = stage.hang(sword, hero, math.Vec2.new(0.4, 0.0))
let _ = stage.let_go(sword)
```

An area that hangs still notices who comes. What is fixed or driven stays solid on something that nobody can push, such as a rail on a lift. Everything else lets others through until it is let go, and then flies on as fast
as it was carried.

### Notice what happened

After each `step` or `advance` the lists of the stage say what happened in it: `hits`, `began`, `ended`, `entered`, `left`, `broken`, `landed`, `jumped`, `bumped`, `shown` and `gone`. Nothing is missed when a frame had several steps, and
nothing is told twice when it had none.

<!-- at hand: mut stage: rubra.scene2d.Stage, hero: rubra.core.Entity, mut coins: rubra.core.Store<u32>, mut score: u32, seconds: f32 -->
```blood
stage.advance(seconds)
for visit in stage.entered {
    if visit.guest != hero { continue }
    if coins.get(visit.area) is .Some(worth) {
        score += worth
        let _ = stage.take_away(visit.area)
    }
}
for one in stage.gone { let _ = coins.remove(one) }
```

What a game itself knows of its things, such as the worth of a coin, stays in stores of its own. `gone` names everybody who was taken away, also with something that they hung on, so that these stores can be emptied.

### Have rules in each step

A game whose rules have to come out the same at any frame rate goes through the steps itself. Each list is that of one step then.

```blood
for _ in 0..stage.steps.advance(seconds) {
    stage.step()
    if stage.position(hero) is .Some(place) && place.y > 20.0 {
        let _ = stage.stand(hero, math.Vec2.ZERO)
    }
}
```

### Test a game by playing it

Without a window everything is the same, to the last bit. Tell the runner what a player would, call `step`, and look where they are. [`game_tests.blood`](game_tests.blood) plays a small game that way, with a jump, a fall, three coins and
a lift.

## Limits

- Tiles are square. Slopes are a body with corners, or a chain of lines.
- All of a map is one body, so each step in which something solid in it changes makes its whole ground anew. Dig in maps of some ten thousand tiles, and not in larger ones.
- A map has at most 4,294,967,295 tiles, and a stage 65,535 kinds of them. Without a picture a tile has one colour.
- A level has at most 32,000 kinds of tiles, and nothing in it is larger, faster or further away than 100,000 metres.
- Of a picture for tiles at most 32,768 small ones are used. One that does not fit any more once its parts lie apart is used as it is, and then an edge may be seen between two tiles.
- Somebody who runs does nothing by themselves while they hang on something. What hangs on them does not change sides when they look the other way.
- What a game changes with `stage.world.edit` is drawn on its way there. `put` sets it there at once.
- `advance` takes at most 8 steps in a frame, and leaves out the rest of a longer pause. `stage.steps.most` changes that.
- `stage.world.len()` counts one body more for each thing that is on its way and has none of its own, or hangs.
- `stage.world.snapshot()` keeps the bodies only, and not the rest of the stage.

## How fast it is

Not measured yet. A frame that goes on as before asks for no memory.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`stage.blood`](stage.blood): who is on the stage, and what they are like.
2. [`time.blood`](time.blood): how it goes on, step by step.
3. [`maps.blood`](maps.blood): maps of tiles.
4. [`drawing.blood`](drawing.blood): how all of it is drawn.
5. [`levels/building.blood`](levels/building.blood): a stage out of a level.

The folders:

- [`levels/`](levels/): what a flat level can say, and how it becomes a stage.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.physics2d`](../physics2d/README.md), [`rubra.draw2d`](../draw2d/README.md) and [`rubra.model`](../model/README.md), and `math` of Blood's own packages. Nothing for 3D comes along.
