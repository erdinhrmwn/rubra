# rubra.scene

Puts a game in 3D on one stage: bodies, looks, figures and time.

**When to leave it out:** A game that keeps its own order, or uses a single package. A flat game takes [`rubra.scene2d`](../scene2d/README.md).

## Smallest example

A ball falls onto the ground. It prints `The ball rests 0.5 metres above the ground`.

```blood
namespace dropped

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let stage = rubra.scene.Stage.new()
    let ground = rubra.physics.Shape.Box(math.Vec3.new(10.0, 0.5, 10.0))
    stage.add(rubra.physics.Body.fixed(ground, math.Vec3.new(0.0, -0.5, 0.0)))
    let falling = rubra.physics.Body.loose(.Ball(0.5), math.Vec3.new(0.0, 4.0, 0.0), 300.0)
    let ball = stage.add(falling, rubra.scene.Look { colour: rubra.core.Colour.GOLD })

    for _ in 0..180 { stage.step() }

    let .Some(place) = stage.position(ball) else { return }
    let height = (place.y * 10.0).round() / 10.0
    std.sys.Stdio.write_out("The ball rests $height metres above the ground\n")?
}
```

## What it can do

### Make a whole game

Somebody runs with the arrow keys, jumps with Space, and picks up a ball that rides on a ferry. Escape ends it.

<!-- opens a window -->
```blood
namespace ferry

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("Ferry") else { return 1 }
        let stage = rubra.scene.Stage.new()
        let ground = rubra.physics.Shape.Box(math.Vec3.new(8.0, 0.5, 8.0))
        stage.add(rubra.physics.Body.fixed(ground, math.Vec3.new(0.0, -0.5, 0.0)))
        let deck = rubra.physics.Shape.Box(math.Vec3.new(1.0, 0.1, 1.0))
        let ferry = stage.add(rubra.physics.Body.driven(deck, math.Vec3.new(-4.0, 0.1, -3.0)))
        let how = rubra.physics.Travel { speed: 2.0, wait: 1.0, repeats: .ToAndFro }
        stage.give_path(ferry, [math.Vec3.new(8.0, 0.0, 0.0)].to_vec(), how)
        let gold = rubra.scene.Look { colour: rubra.core.Colour.GOLD }
        let ball = stage.add(rubra.physics.Body.area(.Ball(0.3), math.Vec3.ZERO), gold)
        stage.hang(ball, ferry, math.Vec3.new(0.0, 0.8, 0.0))
        let hero = stage.add_walker(math.Vec3.ZERO)

        let camera = rubra.camera.Camera.new()
        while window.next_frame() && !window.input.is_down(.Escape) {
            camera.look(window.input, window.seconds)
            stage.steer(hero, camera.along_ground(window.input.arrows()).scale(4.6))
            if window.input.was_pressed(.Space) { stage.jump(hero) }
            stage.advance(window.seconds)
            for i in 0..stage.entered.len() { stage.take_away(stage.entered[i].area) }
            camera.follow(stage.position(hero) ?? math.Vec3.ZERO, window.seconds)
            stage.draw(camera, mut window.picture)
            window.show()
        }
        window.close()
    }
    0
}
```

### Put things on the stage, and take them off

A thing is an entity with a place. `add` gives it a body and a look at once, `add_place` neither, and `add_walker` somebody who walks. All else can be given to a thing by itself, at any time.

<!-- at hand: mut stage: rubra.scene.Stage, crate: rubra.core.Entity, mut worth: rubra.core.Store<u64> -->
```blood
let sign = stage.add_place(math.Vec3.new(0.0, 2.0, 0.0))
let _ = stage.looks.insert(sign, rubra.scene.Look { form: .Shape(.Box(math.Vec3.splat(0.5))) })
let _ = stage.lamps.insert(sign, rubra.draw.Lamp { at: math.Vec3.Y })
let _ = stage.give_body(sign, rubra.physics.Body.loose(.Box(math.Vec3.splat(0.5)), math.Vec3.ZERO, 200.0))

let _ = stage.put(crate, math.Vec3.new(3.0, 0.5, 0.0))
let _ = stage.push(crate, math.Vec3.new(0.0, 5.0, 0.0))
let _ = stage.take_away(crate)
for one in stage.gone { let _ = worth.remove(one) }
```

- `position` is where a thing is seen: its middle, or the feet of somebody who walks. `put` takes the same place.
- `push` says how much faster a thing gets, in metres per second. `stage.world.push` counts in newton seconds.
- Coins, health and the like stay in stores of the game. `gone` says whom to take out of them. It has everybody who went since the `advance` before, whoever took them.
- `stage.world`, `looks`, `lamps`, `walkers` and `entities` are open. Take things away with `take_away` all the same, as only that forgets everything about them.
- `clear` makes the stage as new for the next level, and keeps the figures. Empty the stores of the game with it, as entities are counted from the beginning again.

### Let time go by

`advance` takes the time of a frame and does as many steps as are due, 60 a second unless `stage.steps` says otherwise. The same steps give the same outcome to the last bit, however often a picture is shown. With 0 seconds
everything stands still, and with fewer than have passed it goes slower.

What happened in all of these steps is in `began`, `ended`, `hits`, `entered` and `left`, so nothing is missed when several were due. A game whose rules have to run in every step takes this in place of `advance`:

<!-- at hand: mut stage: rubra.scene.Stage, hero: rubra.core.Entity, seconds: f32, mut points: u64 -->
```blood
stage.begin_frame(seconds)
while stage.next_step() {
    for visit in stage.entered { if visit.guest == hero { points += 1 } }
}
```

### Say how things look

Without a look a body is seen in its shape, in grey. An area is only seen with a look that says something.

<!-- at hand: mut stage: rubra.scene.Stage, mut picture: rubra.draw.Picture, crate: rubra.core.Entity, model: rubra.model.Model -->
```blood
let shown = picture.keep_model(model, [0.4]) catch { rubra.draw.Broken { .. } => return }
let _ = stage.looks.insert(crate, rubra.scene.Look.model(shown, 1.5))
let _ = stage.looks.edit(crate, { mut look =>
    look.placing.position.y = -0.5
    look.is_hidden = false
})
```

`Look.placing` says where it is drawn as seen from the thing, how it is turned and how large it is, such as for a model that stands on its origin. `stage.draw` sets the eye of the picture and puts in everything that has a
look and every lamp. Sun, sky, and whatever a game wants to draw itself go into the same picture before or after it. `stage.placing` says where, for things of the game's own.

### Let somebody walk, and move their legs

`add_walker` takes a [`rubra.character.Build`](../character/README.md) when it is not an adult. `steer`, `jump` and `is_standing` are here, and all else is in `stage.walkers`.

<!-- at hand: mut stage: rubra.scene.Stage, mut picture: rubra.draw.Picture, mut model: rubra.model.Model -->
```blood
let hero = stage.add_walker(math.Vec3.ZERO)
let shown = picture.keep_model(model, [0.4]) catch { rubra.draw.Broken { .. } => return }
let gaits = rubra.scene.Gaits.find(model.figure)
let figure = stage.keep_figure(std.mem.replace(mut model.figure, rubra.model.Figure { nodes: [] }), gaits)
let _ = stage.looks.insert(hero, rubra.scene.Look.model(shown))
let _ = stage.give_figure(hero, figure)

let _ = stage.walkers.edit(hero, { mut walker => walker.duck(true) })
let _ = stage.play(hero, 3, 0.2, false)
```

Whoever walks is then shown standing, walking, running, jumping, falling, climbing and swimming by what they really do. `Gaits.find` looks for the movements by their names, and a game can write their numbers itself. `play` shows
another movement over that, such as waving, for things that do not walk as well.

### Hang things on others

A thing that hangs goes along and turns with the other one, over any number of them. When that one is taken away it goes along, and is in `gone` as well.

<!-- at hand: mut stage: rubra.scene.Stage, hero: rubra.core.Entity, crate: rubra.core.Entity, ferry: rubra.core.Entity, coin: rubra.core.Entity -->
```blood
let _ = stage.hang(coin, ferry, math.Vec3.new(0.0, 0.8, 0.0))
// Picked up right where it is, and thrown by letting go while running.
let _ = stage.hang_here(crate, hero)
let _ = stage.let_go(crate)
```

Its body is driven meanwhile, whatever it was before: it pushes what is in the way, and an area notices who comes. It goes through somebody loose who carries it. Whoever walks and is hung on a cart sits still until `let_go`. To
keep something when its bearer goes, let it go first.

### Send a lift

<!-- at hand: mut stage: rubra.scene.Stage, lift: rubra.core.Entity -->
```blood
let stops = [math.Vec3.new(0.0, 3.0, 0.0), math.Vec3.new(4.0, 3.0, 0.0)].to_vec()
let _ = stage.give_path(lift, stops, rubra.physics.Travel { speed: 2.0, wait: 1.5, repeats: .ToAndFro })
```

The stops are as seen from where it is now, which is a stop as well when the way repeats. It takes along who stands on it, and what hangs on something keeps its path there.

### Test a game by playing it

A stage needs no window. A test calls `step`, or `advance` with any time, and looks at `position` and at what happened. `rubra.headless` draws its picture without one.

## Limits

- Levels cannot be read yet.
- A thing has one body. One that is solid and notices who comes near takes a second thing for the area, which hangs on it.
- The body of something that hangs on a loose thing is behind by as much as that changed its speed in one step: a few millimetres, and some centimetres for one step after a hard landing. What is seen is always right.
- What hangs on something loose is in one team with it, see `rubra.physics.Filter`. An area does not notice those of its own team, and so not who carries it.
- Things have no size of their own, only looks have: a crate that is twice as large needs another body.
- Paths are straight, and a thing keeps its turn on them.
- Draw a stage into the same picture each time. A new picture works as well, but one that has other meshes in it already may show those in place of balls and boxes.
- Each new `Stage` that is drawn keeps up to three small meshes in the picture. `clear` uses those that are there.
- A capsule is drawn of three parts, so one that is seen through shows its inner ends.
- Whoever goes to the side while looking ahead is shown walking ahead, as the stage does not turn hips.
- Saving a stage and going back to it is not there. That comes with `physics.snapshots` in stage 8.

## How fast it is

Not measured yet. A frame that goes on as before asks for no memory.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.physics`](../physics/README.md), [`rubra.character`](../character/README.md), [`rubra.camera`](../camera/README.md), [`rubra.draw`](../draw/README.md) and
[`rubra.model`](../model/README.md). Of Blood's own packages: `math`.

## What is missing

**A level becomes a stage**, later in stage 6: [`rubra.core`](../core/README.md) reads the file, and this package builds what is in it, as often as wanted. Things are asked for by the id that they have in the file. How that file is
written is settled in [docs/levels.md](../../docs/levels.md).

Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 18 | `game.streaming`, `game.far-people` |
