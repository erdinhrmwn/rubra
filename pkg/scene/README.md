# rubra.scene

Puts a game in 3D on one stage: bodies, looks, figures and time, by hand or from a level.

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

What there is by the dozen takes one call each. `add_block` is a floor, a wall or a stair by its middle, its whole size and its colour, and `add_seen` something that everybody goes through:

<!-- at hand: mut stage: rubra.scene.Stage -->
```blood
let floor = stage.add_block(math.Vec3.new(0.0, -0.5, 0.0), math.Vec3.new(20.0, 1.0, 20.0), rubra.core.Colour.SLATE)
let leaves = rubra.scene.Look { form: .Shape(.Ball(1.0)), colour: rubra.core.Colour.DARK_GREEN }
let tree = stage.add_seen(math.Vec3.new(3.0, 2.0, 0.0), leaves)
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

A `Finish` says how metallic and how rough a shape is, and how much it glows, without a picture at hand. What a game made with `Picture.keep_material` goes into `Look.material`.

<!-- at hand: mut stage: rubra.scene.Stage, lantern: rubra.core.Entity -->
```blood
let shining = rubra.scene.Finish { roughness: 1.0, glow: 2.0 }
let _ = stage.looks.edit(lantern, { mut look => look.finish = .Some(shining) })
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

A figure that does not belong to the model of the look is left out, and the model is drawn at rest. So a crate can stand in for a file that is missing.

After `draw`, `place_held` says where something in the hand of a figure is, such as a sword on the bone of the right hand:

<!-- at hand: stage: rubra.scene.Stage, hero: rubra.core.Entity, sword: rubra.model.Held, blade: rubra.draw.MeshId, mut picture: rubra.draw.Picture -->
```blood
if stage.place_held(hero, sword) is .Some(at) { picture.mesh(blade, at) }
```

Whoever walks is then shown standing, walking, running, jumping, falling, climbing and swimming by what they really do. `Gaits.find` looks for the movements by their names, and a game can write their numbers itself. `play` shows
another movement over that, such as waving, for things that do not walk as well.

### Choose the movements by rules of the game

With [`States`](../model/README.md) a game says itself what a figure shows. `Senses.new` adds what the stage tells about whoever walks, and `keep_acting` takes the place of `keep_figure`. The rest is as with `Gaits`: `give_figure` gives the
figure to somebody, and `play` shows a movement over it.

<!-- at hand: mut stage: rubra.scene.Stage, mut model: rubra.model.Model, hero: rubra.core.Entity, idle: u64, walk: u64, run: u64, leap: u64, shoot: u64, chest: u64 -->
```blood
let states = rubra.model.States.new(model.figure)
let legs = rubra.scene.Senses.new(mut states)
let going = states.add(rubra.model.State {
    name: "going"
    shows: [
        rubra.model.Showing { movement: idle, is_in_step: false },
        rubra.model.Showing { movement: walk, at: math.Vec2.new(1.45, 0.0) },
        rubra.model.Showing { movement: run, at: math.Vec2.new(4.6, 0.0) },
    ]
    x: .Some(legs.speed)
    phase: .Some(legs.phase)
})
let leaping = states.add(rubra.model.State.of("leaping", leap))
states.rule(rubra.model.Rule { to: leaping, when: [.Told(legs.jumped)], fade: 0.1 })
states.rule(rubra.model.Rule { from: .Some(leaping), to: going, when: [.IsNot(legs.is_in_air)] })

// What only the game knows, here a shot with the arms:
let shot = states.signal()
let arms = states.add_layer(model.figure.mask_below(chest))
let free = states.add(rubra.model.State { name: "free", layer: arms })
let shooting = states.add(rubra.model.State { layer: arms, ..rubra.model.State.once("shooting", shoot) })
states.rule(rubra.model.Rule { to: shooting, when: [.Told(shot)], fade: 0.1 })
states.rule(rubra.model.Rule { from: .Some(shooting), to: free, when: [.Ending(0.1)], fade: 0.1 })

let figure = std.mem.replace(mut model.figure, rubra.model.Figure { nodes: [] })
let id = stage.keep_acting(move figure, move states, legs)
let _ = stage.give_figure(hero, id)
```

- The speeds in `at` are `walk_speed` and `run_speed` of their `Build`. With `legs.phase` no foot slides, when the movements fit as [`rubra.character`](../character/README.md) says.
- `legs.aside` and `legs.ahead` are for a field, for whoever looks elsewhere than they go. Take `legs.stride` as the phase of a figure that has movements of its own for walking back and to the side.
- Whoever sits on something that they hang on is told as standing. A thing that never walked is told nothing, and the game can set the same numbers for it.

In each frame the game tells its signals before `advance`, and asks afterwards which cues came. `actors` has the rest, such as numbers of the game's own and the state somebody is in:

<!-- at hand: mut stage: rubra.scene.Stage, hero: rubra.core.Entity, shot: rubra.model.SignalId, foot_down: rubra.model.CueId, anger: rubra.model.NumberId, has_shot: bool, seconds: f32, mut mixer: rubra.audio.Mixer, step: rubra.audio.Sound -->
```blood
if has_shot { let _ = stage.tell(hero, shot) }
let _ = stage.actors.edit(hero, { mut actor => actor.set(anger, 0.7) })
stage.advance(seconds)
if stage.has_told(hero, foot_down) { mixer.play(step) }
```

### Reach for something, or look at it

`edit_pose` changes how a figure stands, between `advance` and `draw`. It counts until the next `advance`, and works with `Gaits` as well. Places are as seen from the model, and `seen_from` makes one of a place in the world.

<!-- at hand: mut stage: rubra.scene.Stage, hero: rubra.core.Entity, head: u64, rifle: rubra.model.Held, grip: rubra.model.Grip, coin: math.Vec3 -->
```blood
if stage.seen_from(hero, coin) is .Some(place) {
    let _ = stage.edit_pose(hero, { figure, mut pose =>
        figure.look_at(mut pose, head, place, math.Vec3.Z, 1.2)
        let _ = figure.grab(mut pose, rifle, grip)
    })
}
```

After changing `pose.placings` by hand call `figure.settle(mut pose)`. The two above do that themselves.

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

`give_spin` lets a thing turn on and on around its own axes, such as a turntable or a bar that sweeps people off, along a path as well:

<!-- at hand: mut stage: rubra.scene.Stage, table: rubra.core.Entity -->
```blood
let _ = stage.give_spin(table, math.Vec3.new(0.0, 1.0, 0.0))
```

### Let somebody fall, and shoot at limbs

`give_limbs` finds torso, head, arms and legs of a figure by the names of its bones, as Blender, Mixamo and most others give them.

<!-- at hand: mut stage: rubra.scene.Stage, hero: rubra.core.Entity, muzzle: math.Vec3, forward: math.Vec3, mut points: u32 -->
```blood
let _ = stage.give_limbs(hero)

if stage.shoot(muzzle, forward) is .Some(shot) {
    let is_head = if stage.limbs(shot.hit.entity) is .Some(limbs) { shot.limb == limbs.find("head") } else { false }
    points += if is_head { 100 } else { 10 }
    let _ = stage.knock(shot, forward.scale(8.0))
}
if stage.has_fallen(hero) { let _ = stage.rise(hero, 0.6) }
```

- `fall` lets somebody drop as they stand or run, and `knock` where a shot hit them. They cannot walk until `rise`, and `position` goes along with their torso.
- `shoot` counts what is seen: a shot between the legs flies on, though the body that walks is there.
- Limbs of somebody who fell are bodies of their own. `thing_of` says whose they are.
- `give_own_limbs` takes any others, such as those of a horse.

### Put feet on the ground

<!-- at hand: mut stage: rubra.scene.Stage, hero: rubra.core.Entity -->
```blood
let _ = stage.give_feet(hero)
```

After that the feet of a figure stand on slopes, on stairs and on a kerb as those are, and its hips come down to the lower foot. In the air everything is as the movement has it. The bones are
found by their names, as for `give_limbs`.

### Stand on land

`add_terrain` puts a `Terrain` of `rubra.draw` on the stage. It is seen and stood on by the same triangles, so nothing floats and nothing sinks in. `change_terrain` digs for both, and wakes up whoever lies there.

<!-- at hand: mut stage: rubra.scene.Stage, heights: Vec<f32>, grass: rubra.draw.MaterialId, place: math.Vec3 -->
```blood
if rubra.draw.Terrain.of_heights(heights, 257) is .Some(land) {
    let hills = stage.add_terrain(move land, rubra.scene.Look { material: grass }) ?? stage.add_place(place)
    // A crater of three metres.
    let _ = stage.change_terrain(hills, place, 3.0, { at, out => at.y - 1.0 + out })
}
```

`stage.terrains` has it by its entity, for `height_at` and all else.

### Come and go with a large world

A `Region` holds the squares around whoever is watched: whole ones near, and coarse land with one light mesh far off. A helper makes everything that takes long, and a frame only takes it in, for 2 milliseconds at most. Squares come from a `SquareSource` of the game, which makes
them from numbers, or from the files of a level with `LevelSquares`.

```blood
priv fn frame(
    mut stage: rubra.scene.Stage,
    mut squares: rubra.scene.Region<rubra.scene.LevelSquares>,
    mut helper: rubra.core.Helper<rubra.scene.SquareJob<rubra.scene.LevelSquares>, rubra.scene.SquareMade>,
    mut picture: rubra.draw.Picture,
    at: math.Vec3,
    velocity: math.Vec3,
) needs { rubra.core.Files, std.sys.Clock } {
    squares.update(mut stage, mut helper, [(at, velocity)], { => std.sys.Clock.now() })
    for thing in stage.came { let new = thing.entity }
    for thing in stage.going { let old = thing.entity }
    stage.advance(1.0 / 60.0)
    squares.draw(mut picture)
}
```

- Squares come for where somebody will be in `set.ahead` seconds, and go out `set.margin` metres later than they came in.
- `set.most_bytes` is what they may take. When that is not enough, the furthest stay away, and `is_short` says so.
- The near squares have a map to walk on, so that `send` works as on any stage. `set.walk` says for whom.
- `is_ready(place)` says whether one can be there. Somebody who walks or drives to where the world is not there yet is held, and never falls.
- What is in `stage.going` is still there until the next `update`, so that the game can keep what was changed.
- Where there is no second thread, as in a browser, `update` makes one square itself, and that frame takes as long as that.

### Keep what was changed in a square

What a game changes is kept for each square by the ids of its things, while the square is away and for a saved game: `take` for what is gone, `add` for what is new, `set_value` for values of the game, and loose things that lie elsewhere are noted by themselves. `changed` hands over
the squares that changed since the last time, and `restore` hands a saved one back before its square comes.

```blood
priv fn keep(
    mut squares: rubra.scene.Region<rubra.scene.LevelSquares>,
    mut stage: rubra.scene.Stage,
    coin: rubra.core.Entity,
    mut saved: rubra.saves.Parts,
) needs { rubra.core.Files } fails { rubra.core.FileProblem } {
    let _ = squares.take(mut stage, coin)
    for (square, changes) in squares.changed(stage) { saved.put(square.name(), changes) }
    saved.save()?
}
```

### Let people go on with their day, far away too

`People` know where they are at each hour. Far from everyone they have no body and no map, and are moved about once a second along the gates between squares. Near by they are walkers who are sent, at the very place where the clock had them.

```blood
priv fn town(mut stage: rubra.scene.Stage, hero_at: math.Vec3) {
    let people = rubra.scene.People.new()
    let oven = math.Vec3 { x: 12.0, y: 0.0, z: 3.0 }
    let _ = people.add(rubra.scene.Person { stops: [rubra.scene.Visit { hour: 7.0, place: oven }] })
    // Once a frame: the hour of the day, and how many seconds an hour takes.
    people.advance(mut stage, 7.5, 60.0, 1.0 / 60.0, [hero_at], { _ => true })
}
```

### Drive a car

<!-- at hand: mut stage: rubra.scene.Stage, window: rubra.headless.Window -->
```blood
let half = math.Vec3.new(0.9, 0.35, 2.1)
let car = stage.add(rubra.physics.Body.loose(.Box(half), math.Vec3.Y, 1.0).with_mass(1200.0))
let _ = stage.give_wheels(car, rubra.physics.Vehicle.car(half))

// In each frame:
let arrows = window.input.arrows()
let _ = stage.vehicles.edit(car, { mut c =>
    c.gas = arrows.y
    c.steer = -arrows.x
    c.hand_brake = if window.input.is_down(.Space) { 1.0 } else { 0.0 }
})
```

Black tyres are seen, or the look that `give_wheels` gets, such as a model whose axle lies along `x`. `stage.vehicles.get(car)` tells how each wheel rolls and slips.

### Hang up cloth and ropes

<!-- at hand: mut stage: rubra.scene.Stage, hero: rubra.core.Entity, shoulders: math.Vec3 -->
```blood
let sheet = rubra.physics.Cloth.sheet(shoulders, math.Vec3.X.scale(0.5), math.Vec3.NEG_Y, 9, 17, 0.4)
let cape = stage.add_cloth(move sheet, rubra.scene.Look { colour: rubra.core.Colour.RED })
for x in 0..9u64 { let _ = stage.pin_cloth(cape, x, hero) }
let _ = stage.cloths.edit(cape, { mut cloth => cloth.wind = math.Vec3.new(2.0, 0.0, 0.0) })
```

Sheets are seen from both sides, with their picture upright from the first corner. What they do is on the page of [`rubra.physics`](../physics/README.md).

### Build a level

[docs/levels.md](../../docs/levels.md) says how a level is written. `level_reader` knows all components of Rubra, and a game names its own to it. `build` puts everything on the stage, and gives the entity of each of `level.things`.

<!-- at hand: mut stage: rubra.scene.Stage, mut picture: rubra.draw.Picture, mut assets: rubra.game.Assets; needs: rubra.core.Files -->
```blood
@derive(Copy, std.Json)
priv struct Coin { worth: u64 = 1 }

priv fn begin(
    mut stage: rubra.scene.Stage,
    mut picture: rubra.draw.Picture,
    mut assets: rubra.game.Assets,
    mut coins: rubra.core.Store<Coin>,
) -> rubra.camera.Camera needs { rubra.core.Files } fails { rubra.core.BadLevel } {
    let reader = rubra.scene.level_reader()
    reader.component<Coin>("coin")
    let level = reader.read("levels/harbour.toml")?

    let built = stage.build(level, { name => .Some(assets.model(mut picture, "models/$name.glb")) })?
    for i in 0..level.things.len() {
        if level.component<Coin>(level.things[i], "coin") is .Some(coin) {
            let _ = coins.insert(built.entities[i], coin)
        }
    }
    rubra.scene.level_camera(level)
}
```

- **Names of models go to the game**, each once, and it says which model of the picture that is. A test or a server has no picture and passes `{ _ => .None }`. Such things are then seen in the shape of their body.
- `built.find(level, "hero")`, `built.from_prefab(level, "coin")` and `built.with_tag(level, "rest")` find entities.
- **A thing with a `body` and an `area` has two bodies**, and the area is an entity that hangs on it. So ask `thing_of` for whom an area belongs to, which is right for all others too:

<!-- at hand: mut stage: rubra.scene.Stage, mut coins: rubra.core.Store<u64>, mut points: u64 -->
```blood
for i in 0..stage.entered.len() {
    let coin = stage.thing_of(stage.entered[i].area)
    if coins.get(coin) is .Some(worth) {
        points += worth
        let _ = stage.take_away(coin)
    }
}
```

- `level_camera` begins where the `view` of the level says, and then follows whom the game names.
- What cannot be, such as a ball without a size or a `path` for somebody who walks, is a mistake with its line. All are told at once, and nothing is built then.
- The same level can be built as often as wanted, also twice on one stage. After `clear` it plays to the last bit as the first time.
- Whoever walks is as tall and fast as the level says. Somebody smaller weighs less and takes shorter strides. Their figure is given to them by the game, with `give_figure`.
- A crate that is `"loose"` is on the layer `"prop"` when it says no other, so that areas notice it. What stands still or is driven is part of the walls.

### Test a game by playing it

A stage needs no window. A test calls `step`, or `advance` with any time, and looks at `position` and at what happened. `rubra.headless` draws its picture without one.

## Limits

- A thing has one body. One that is solid and notices who comes near takes a second thing for the area, which hangs on it.
- The body of something that hangs on a loose thing is behind by as much as that changed its speed in one step: a few millimetres, and some centimetres for one step after a hard landing. What is seen is always right.
- What hangs on something loose is in one team with it, see `rubra.physics.Filter`. An area does not notice those of its own team, and so not who carries it.
- Things have no size of their own, only looks have: a crate that is twice as large needs another body.
- Paths are straight, and a thing does not turn to where they go.
- A spin is below half a turn in a step, which is 30 turns a second.
- A finish that is different is a material of its own in the picture, and stays there. So do not change one from frame to frame.
- Draw a stage into the same picture each time. A new picture works as well, but one that has other meshes in it already may show those in place of balls and boxes.
- Each new `Stage` that is drawn keeps up to three small meshes in the picture, and one more for each hull or tapered capsule that is different. `clear` uses those that are there.
- A capsule is drawn of three parts, so one that is seen through shows its inner ends.
- Whoever goes to the side while looking ahead is shown walking ahead with `Gaits`, as the stage does not turn hips. States can show another movement for that.
- States hear once in a frame what somebody does. Of a hop that is shorter than that nothing is told.
- `stage.world` can go back to where it was, with `snapshot` and `restore`. Looks, lamps, figures and whoever walks are not part of that.

## How fast it is

Not measured yet. A frame that goes on as before asks for no memory.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`stage.blood`](stage.blood): what a stage keeps, and how things come onto it and leave it.
2. [`steps.blood`](steps.blood): what happens in one step.
3. [`looks.blood`](looks.blood): how things look, and how all of them are drawn.
4. [`figures/figures.blood`](figures/figures.blood): models that move.
5. [`levels/levels.blood`](levels/levels.blood): how a level becomes things on a stage.
6. [`region/region.blood`](region/region.blood): a large world that comes and goes.

The folders:

- [`figures/`](figures/): figures of bones, and those who walk, fall or hold something.
- [`levels/`](levels/): reading a level, and building it.
- [`region/`](region/): the squares of a large world, and the people in it.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.physics`](../physics/README.md), [`rubra.character`](../character/README.md), [`rubra.camera`](../camera/README.md), [`rubra.draw`](../draw/README.md) and
[`rubra.model`](../model/README.md). Of Blood's own packages: `math`.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 15 | `game.rules` |
