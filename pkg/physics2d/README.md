# rubra.physics2d

Solid things in flat games: they fall, stack, slide, swing and get hit. The ground may be made of lines and tiles, platforms let somebody jump through, and there is a figure that runs, jumps
and slides along walls.

**When to leave it out:** A puzzle on a grid needs only the grid of `rubra.core` and the tiles of `rubra.draw2d`.

## Smallest example

A crate falls onto the ground and comes to rest. Down is where y grows, as on a sheet of `rubra.draw2d`. It prints `-0.5`, as its middle is half of its height above the ground.

```blood
namespace dropping

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let entities = rubra.core.Entities.new()
    let world = rubra.physics2d.World.new()
    let ground = rubra.physics2d.Body.fixed(.Box(math.Vec2.new(10.0, 1.0)), math.Vec2.Y)
    world.add(entities.spawn(), ground)

    let crate = entities.spawn()
    let high_up = math.Vec2.new(0.0, -4.0)
    world.add(crate, rubra.physics2d.Body.loose(.Box(math.Vec2.splat(0.5)), high_up, 500.0))
    for _ in 0..120 { world.step(1.0 / 60.0) }

    if world.body(crate) is .Some(body) {
        let height = ""
        std.text.push_f64(mut height, body.position.y.to_f64(), 1)
        std.sys.Stdio.write_out("$height\n")?
    }
}
```

## What it can do

### Put things into a world

A `Body` belongs to an entity of the game. What is `fixed` stays, what is `loose` falls and can be pushed, and what is `driven` goes its way whatever is in it. The usual settings are
those for a game: things sleep when they come to rest, and nothing passes through anything, however fast it is.

<!-- at hand: mut world: rubra.physics2d.World, ball: rubra.core.Entity -->
```blood
let body = rubra.physics2d.Body.loose(.Ball(0.3), math.Vec2.new(0.0, -5.0), 300.0)
world.add(ball, rubra.physics2d.Body { bounce: 0.6, velocity: math.Vec2.X, ..body })
world.step(1.0 / 60.0)
let _ = world.edit(ball, { mut b => b.velocity.y = -4.0 })
if world.body(ball) is .Some(b) && b.position.y > 10.0 {
    let _ = world.remove(ball)
}
```

`y` grows down, and a positive `angle` turns `x` towards `y`, which is as the hands of a clock go. Steps are best equally long. `rubra.core.Steps` says how many are due in a frame, and
how far it is between two of them.

### Count in dots instead of metres

Say how many of your units a metre has, and write everything else in yours. Gravity, and how closely contacts are looked at, follow from that. A figure is often about two metres high.

```blood
let world = rubra.physics2d.World.new(16.0)
let ground = rubra.physics2d.Body.fixed(.Box(math.Vec2.new(160.0, 8.0)), math.Vec2.new(160.0, 172.0))
```

### Give things a shape

There are balls, boxes, capsules, and polygons with up to eight corners, whose edges may be round. A string around some points makes a polygon, and tells when there is none.

```blood
let points = [math.Vec2.new(0.0, 0.0), math.Vec2.new(4.0, 0.0), math.Vec2.new(4.0, -2.0)].to_vec()
let ramp = rubra.physics2d.Polygon.around(points) ?? rubra.physics2d.Polygon.regular(3, 2.0)
let soap = rubra.physics2d.Polygon.rounded_box(math.Vec2.new(0.4, 0.25), 0.1)

let handle = rubra.physics2d.Part { shape: .Box(math.Vec2.new(0.5, 0.05)) }
let head = rubra.physics2d.Part {
    shape: .Polygon(soap)
    position: math.Vec2.new(0.6, 0.0)
    density: 8.0
    material: .Some(rubra.physics2d.Material.METAL)
}
let hammer = rubra.physics2d.Body.loose(.Compound([handle, head]), math.Vec2.ZERO, 500.0)
```

A thing of several parts turns around the middle of its mass. `position` is where its shape has 0, and `Body.middle` is that other point, which `velocity` belongs to.

### Draw the ground as lines

Things roll and slide over a chain of lines without catching where two of them meet. Its points go from left to right over a floor, as the front of a line is on the left hand of whoever
walks along it. What comes from behind goes through, unless `has_two_sides` is set.

<!-- at hand: mut world: rubra.physics2d.World, hills: rubra.core.Entity, island: rubra.core.Entity -->
```blood
let points = [ math.Vec2.new(i.to_f32() * 2.0, std.f32.sin(i.to_f32())) for i in 0..50 ]
world.add(hills, rubra.physics2d.Body.ground(.open(points)))

// Round as the hands of a clock it is a hill, and the other way it is a room.
let corners = [math.Vec2.NEG_Y, math.Vec2.X, math.Vec2.Y, math.Vec2.NEG_X].to_vec()
world.add(island, rubra.physics2d.Body.ground(.closed(corners), math.Vec2.new(20.0, -8.0)))
```

### Make the ground of tiles

Tiles that lie side by side become one chain around them. Each keeps what it is made of, so a floor can be ice in the middle.

<!-- at hand: mut world: rubra.physics2d.World, level: rubra.core.Entity -->
```blood
let tiles = rubra.physics2d.Tiles.new(64, 16, 1.0)
for x in 0..64 { tiles.set(x, 15, .Full(rubra.physics2d.Material.GRASS)) }
for x in 20..24 { tiles.set(x, 11, .Platform(rubra.physics2d.Material.WOOD)) }
if tiles.shape() is .Some(shape) {
    world.add(level, rubra.physics2d.Body.fixed(shape, math.Vec2.ZERO))
}
```

When a tile changes, give the body its new shape: `world.edit(level, { mut b => b.shape = shape })`.

### Jump up through a platform, and drop down from it

A platform holds only what comes from above. It may be a box with `Body.platform`, a chain with `is_one_way`, a tile, or any body on the layer `ONE_WAY`.

<!-- at hand: mut world: rubra.physics2d.World, ledge: rubra.core.Entity, me: rubra.core.Entity -->
```blood
let half = math.Vec2.new(2.0, 0.1)
world.add(ledge, rubra.physics2d.Body.platform(half, math.Vec2.new(3.0, -2.0)))
let _ = world.drop(me)
```

### Push, pull and turn

`push` and `turn` work once, and `pull` and `twist` during the next step. At a place off the middle a push also turns.

<!-- at hand: mut world: rubra.physics2d.World, crate: rubra.core.Entity, hit: rubra.physics2d.Hit -->
```blood
let _ = world.push(crate, math.Vec2.new(0.0, -500.0))
let _ = world.push_at(hit.entity, hit.normal.scale(-20.0), hit.at)
let _ = world.pull(crate, math.Vec2.new(900.0, 0.0))
```

`Body.drag` and `spin_drag` slow it down as air does, `weightiness` says how strongly gravity pulls it, and `locks` where it cannot move or turn: `Locks.UPRIGHT` never falls over.

### Decide who meets whom

A `Filter` says on which layers something is and which it meets. There are ready ones for players, others, props, debris, shots, glass, bars, platforms and walls for players alone, and
16 layers are left for the game. Those of one team go through each other.

<!-- at hand: mut world: rubra.physics2d.World, shot: rubra.core.Entity, owner: rubra.core.Entity -->
```blood
let _ = world.edit(shot, { mut b =>
    b.filter = rubra.physics2d.Filter { ignores: .Some(owner), ..rubra.physics2d.Filter.SHOT }
})
```

### Make things of wood or ice

<!-- at hand: mut world: rubra.physics2d.World, floor: rubra.physics2d.Body, e: rubra.core.Entity -->
```blood
world.add(e, floor.clone().made_of(world.surfaces, rubra.physics2d.Material.ICE))
let moss = world.surfaces.add(rubra.physics2d.Surface { friction: 0.3, is_slippery: true, step_sound: 40 })
let sound = world.surfaces.of(moss).step_sound
```

There are twelve materials to begin with. The numbers for sounds, marks and dust mean whatever the game likes.

### Hear what happened

After each step `began`, `ended` and `hits` say who met whom, where, how fast and how hard. Read them after each step: a frame may have several, or none. Whoever runs over a hundred tiles
meets the ground once.

<!-- at hand: mut world: rubra.physics2d.World -->
```blood
for hit in world.hits {
    let loud = std.num.min(hit.speed / 10.0, 1.0)
    let sound = world.surfaces.of(hit.material_a).hit_sound
}
let hardest: f32 = 0.0
world.contacts({ contact => hardest = std.num.max(hardest, contact.push) })
```

### Notice who is somewhere

An area lets everything through and tells who comes and goes, also what flies right through in one step. Water is one as well.

<!-- at hand: mut world: rubra.physics2d.World, spring: rubra.core.Entity, pool: rubra.core.Entity, eyes: math.Vec2 -->
```blood
world.add(spring, rubra.physics2d.Body.area(.Box(math.Vec2.ONE), math.Vec2.ZERO))
world.add(pool, rubra.physics2d.Body.water(.Box(math.Vec2.splat(4.0)), math.Vec2.new(9.0, 4.0)))
world.step(1.0 / 60.0)
for visit in world.entered {
    if visit.area == spring { let _ = world.push(visit.guest, math.Vec2.new(0.0, -300.0)) }
}
let is_under_water = world.contents(eyes) & rubra.physics2d.WATER != 0
```

An area notices what is loose or driven and on a layer that it meets, such as `Filter.PLAYER`, `OTHERS`, `PROP`, `DEBRIS` or `SHOT`. What says nothing is part of the walls and is not
noticed. Water does not carry anybody by itself: pull whoever is in it up as the game likes.

### Look around

<!-- at hand: mut world: rubra.physics2d.World, me: rubra.core.Entity, other: rubra.core.Entity, from: math.Vec2, along: math.Vec2 -->
```blood
let search = rubra.physics2d.Search { skip: .Some(me), ..rubra.physics2d.Search.SHOT }
let shot = world.raycast(from, along, 200.0, search)
let far = world.sweep(.Ball(0.3), from, 0.0, along, 10.0)
let nearest = world.nearest(from, 5.0)
world.around(from, 3.0, { found =>
    let strength = 1.0 - found.distance / 3.0
})
let apart = world.gap(me, other)
```

`raycast_all` and `sweep_all` give everything on the way, `in_box` and `in_shape` who is there, and `nearest_to` what is nearest to a shape. `Shape.gap` compares two shapes without any
world. All of them see bodies where they are after the last step. A line of a chain has no inside, and a ray goes through it from behind.

### Move somebody along walls and slopes

`slide` moves a shape that is no body: it goes along what it meets, and tells what it stands on. With another `answer` it stops, passes or bounces, and `slide_with` asks about each thing.
Any direction can be `up`.

<!-- at hand: mut world: rubra.physics2d.World, me: rubra.core.Entity, position: math.Vec2, velocity: math.Vec2 -->
```blood
let shape = rubra.physics2d.Shape.Capsule { half: 0.4, radius: 0.3 }
let how = rubra.physics2d.Moving { search: rubra.physics2d.Search { skip: .Some(me) } }
let now = world.slide(shape, position, 0.0, velocity, 1.0 / 60.0, how)
let can_jump = now.ground.is_some()
```

### Let somebody run and jump

`run` moves everyone in the store, right before each step of the world. Slopes, small steps, walls and lifts are taken care of.

<!-- at hand: mut world: rubra.physics2d.World, mut runners: rubra.core.Store<rubra.physics2d.Runner>, me: rubra.core.Entity -->
```blood
let build = rubra.physics2d.Build {}
world.add(me, build.body_at(math.Vec2.ZERO))
let _ = runners.insert(me, rubra.physics2d.Runner.new(build))
rubra.physics2d.run(mut runners, mut world, 1.0 / 60.0)
world.step(1.0 / 60.0)
```

<!-- at hand: mut runner: rubra.physics2d.Runner, right: f32, is_pressed: bool, is_let_go: bool, is_down: bool -->
```blood
runner.steer(right * runner.build.run_speed)
if is_pressed && is_down { runner.drop() }
if is_pressed && !is_down { runner.jump() }
if is_let_go { runner.end_jump() }
runner.duck(is_down)
```

A jump also works a tenth of a second after the edge, and one that was asked for right before the ground comes with it. Whoever steers towards a wall slides down it slowly and can jump off.

### Know what they do

<!-- at hand: runner: rubra.physics2d.Runner, mut dust: f32 -->
```blood
if runner.landed() is .Some(speed) { dust = speed / 10.0 }
runner.bumps({ bump => if bump.is_new && bump.speed > 5.0 { dust = 1.0 } })
if runner.is_crushed() { dust = 0.0 }
```

### Dash, and get thrown

`fly` sets the velocity for one step, without gravity. `launch` sends somebody off, here with 0.3 s in which steering does nothing.

<!-- at hand: mut runner: rubra.physics2d.Runner, is_dashing: bool, is_hit: bool -->
```blood
if is_dashing { runner.fly(math.Vec2.new(20.0 * runner.facing(), 0.0)) }
if is_hit { runner.launch(math.Vec2.new(-6.0, -5.0), 0.3) }
```

### Make somebody else, also in dots

```blood
let floaty = rubra.physics2d.Build {
    jump_height: 3.5
    air_jumps: 1
    top_speed: 2.0
    round: 0.3
    ..rubra.physics2d.Build {}
}
let in_dots = rubra.physics2d.Build { run_speed: 90.0, ..rubra.physics2d.Build {}.scaled(16.0) }
```

### Join things

A `Joint` holds two bodies, and belongs to an entity of its own. There are hinges, sliders, welds, rods, springs, ropes and wheels. It takes things as they are when it is put in, and what
it holds goes through each other unless `do_meet` is set.

<!-- at hand: mut world: rubra.physics2d.World, wall: rubra.core.Entity, door: rubra.core.Entity, hinge: rubra.core.Entity, lamp: rubra.core.Entity, cord: rubra.core.Entity -->
```blood
let pin = math.Vec2.new(2.0, -1.0)
let turning = rubra.physics2d.Joint { least: 0.0, most: 1.6, ..rubra.physics2d.Joint.hinge(wall, door, pin) }
let _ = world.join(hinge, turning)

// A lamp on a cord of 2 m, which tears when more than 300 newtons pull at it.
let (above, below) = (math.Vec2.new(0.0, -5.0), math.Vec2.new(0.0, -3.5))
let hanging = rubra.physics2d.Joint.rope(wall, above, lamp, below, .Some(2.0))
let _ = world.join(cord, rubra.physics2d.Joint { breaks_at: 300.0, ..hanging })

world.step(1.0 / 60.0)
let is_dark = world.broken.any({ broken => broken.joint == cord })
```

`breaks_at` counts newtons and `twists_off_at` newton metres, and `World.load` tells how much it is right now. A joint is gone with either of its bodies, or with `unjoin`.

### Let a motor turn them

A hinge, a wheel and a slider have a motor as soon as it has some strength. It is as fast as it is told, as long as it is strong enough.

<!-- at hand: mut world: rubra.physics2d.World, car: rubra.core.Entity, tyre: rubra.core.Entity, axle: rubra.core.Entity, gas: f32 -->
```blood
let wheel = rubra.physics2d.Joint.wheel(car, tyre, math.Vec2.new(-0.8, -0.4))
let _ = world.join(axle, rubra.physics2d.Joint { motor_strength: 400.0, ..wheel })
let _ = world.edit_joint(axle, { mut j => j.motor_speed = gas * 20.0 })
```

Without a speed a motor is a brake. A `hold` brings a body to a place and an angle beside another one, such as something that is carried, and pulls no harder than it may:
`Joint.hold(hand, crate, place, 600.0, 60.0)`.

### Make something give way

With `hertz` a joint is a spring that swings so often in a second, whatever hangs on it. `damping` says how much of that is lost: at 0 it swings on and on, and at 1 it comes back without
swinging over.

<!-- at hand: mut world: rubra.physics2d.World, wall: rubra.core.Entity, board: rubra.core.Entity, e: rubra.core.Entity -->
```blood
let at = math.Vec2.new(4.0, -2.0)
let bends = rubra.physics2d.Joint { hertz: 5.0, damping: 0.2, ..rubra.physics2d.Joint.weld(wall, board, at) }
let _ = world.join(e, bends)
```

### Let two go through each other

`world.join(e, rubra.physics2d.Joint.apart(one, other))` does that and nothing else.

### Send a lift

<!-- at hand: mut world: rubra.physics2d.World, lift: rubra.core.Entity, low: math.Vec2, high: math.Vec2 -->
```blood
world.add(lift, rubra.physics2d.Body.driven(.Box(math.Vec2.new(2.0, 0.1)), low))
let how = rubra.physics2d.Travel { speed: 2.0, wait: 1.5, repeats: .ToAndFro }
let _ = world.send(lift, [high, low].to_vec(), how)
```

It takes along who stands on it, and is at each stop when it should be. Give a driven body a `spin` for a turning bar.

### Go back in time

A snapshot is the whole world as bytes. Steps after `restore` go on with exactly the same numbers, so a game can go back to where it was and play that again with what another player did
meanwhile. Bytes that are broken are refused with a reason, and the world stays as it is.

<!-- at hand: mut world: rubra.physics2d.World -->
```blood
let before = world.snapshot()
for _ in 0..10 { world.step(1.0 / 60.0) }
let sum = world.sum()
let why = try {
    world.restore(before.view_of())?
    ""
} catch {
    rubra.physics2d.BadSnapshot { why } => why.clone()
}
```

Two players whose `sum` is the same have the same world, to the last digit.

### See what the world sees

`outlines` shows everything as lines and circles, with a colour for each kind. Any package that draws lines can show them.

<!-- at hand: mut world: rubra.physics2d.World -->
```blood
let count: u64 = 0
world.outlines({ outline =>
    match outline {
        .Line { from, to, colour } => count += 1
        .Circle { middle, radius, colour } => count += 1
    }
})
```

### Set how a world works

These are fields of `World` and may be changed at any time. The usual values suit nearly every game.

| Field | Usually | |
|---|---:|---|
| `gravity` | 9.81 down | How things fall. |
| `small_steps` | 4 | More of them make stacks and joints stiffer, and take longer. |
| `contact_hertz` | 30 | How stiff contacts are. At 10 a crate gives way about eight times as far when it is pressed hard. |
| `contact_damping` | 10 | How strongly that is damped. Below 1 things swing on each other. |
| `look_ahead` | 0.02 m | How far before they touch contacts are found. What is fast is looked for further ahead by itself. |
| `may_sleep`, `seconds_to_sleep` | yes, 0.75 | Whether what lies still is left alone, and after how long. |
| `hit_speed` | 0.4 m/s | How fast two have to meet to be among `hits`. |

## Limits

- A polygon has at most eight corners, and no dents. Compounds lie at most fifteen deep in each other. Each side is at least half a millimetre long.
- Chains and tiles are for ground that does not fall. A line stops things, but it has no inside from which it would push them out: what is put behind it stays there.
- A pile that a level begins with lies at rest from the first step on: 40 boxes above each other, or 5,050 in a pyramid of 100 rows, keep their height to less than a millimetre.
- A pile whose boxes fall into place sinks into itself at first, and its contacts lift it back over some seconds: a tower of 40 by half a metre, and one of 20 by 13 cm. The pyramid of
  100 rows also spreads by up to three quarters of a metre when its rows fall onto each other.
- Chains, dolls, bridges and cars are held together exactly: a chain of 30 with a hundred times the weight of a link at its end gets less than half a percent longer. Where joints form
  more than four loops, as in a net, or more than twelve hold one body, they push one after the other and give way a little: by 25 mm in a net of 30 by 30 m.
  Small things on long arms turn less easily in such a net than they would alone.
- A hinge knows its angle only within half a turn, so its limits lie there as well.
- About one in 60 heaps of all shapes that fell onto each other ends with two of them hooked up to 13 cm into each other.
- Beyond some kilometres from the middle the numbers get coarse: 1 mm at 8 km.
- What is no number any more is taken out before the next step, and `world.lost` names it.
- A snapshot is for the same version of this package.
- A world is stepped on one thread.
- Heavy loose things can press a runner some centimetres into a wall for a moment, and never through it. A runner needs about half a millimetre of room in a gap.
- `World.began` and `World.hits` do not reliably tell of a runner on firm ground or at walls. `Runner.landed` and `Runner.bumps` do.

## How fast it is

Milliseconds for a step with nothing asleep, on 1 January 2027 on a MacBook with an M5, with Blood 0.0.30 and one thread. Each is the middle of three runs of `rubra bench physics2d`, which measures it
again. The delta is how much longer the rival takes; below 10% it is close to a draw.

| Scene | Rubra | Rapier 0.36.1, in 2D | Delta |
|---|---:|---:|---:|
| Pyramid of 210 boxes | 0.026 | 0.043 | +70% |
| Pyramid of 5,050 boxes | 0.819 | 1.281, falls | +56% |
| Wall of 900 boxes | 0.063 | 0.132 | +110% |
| Tower of 20 boxes | 0.001 | 0.003 | +117% |
| Tower of 40 boxes | 0.003 | 0.005, falls | +94% |
| 2,000 boxes, balls, capsules and hexagons in a pit | 0.463 | 0.494 | +7% |
| Net of 900 balls on 1,740 hinges | 0.103 | 0.132 | +28% |
| A ray at the things in the pit, in nanoseconds | 237 | 303 | +28% |

What was not compared: runners, and many threads, which Rubra does not use yet.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`world.blood`](world.blood): what a world keeps, and how bodies go into it and out of it.
2. [`bodies.blood`](bodies.blood): what a body is.
3. [`steps.blood`](steps.blood): what happens in one step, from top to bottom.
4. [`looking/pairs.blood`](looking/pairs.blood): how pieces that are near each other are found.
5. [`touch/contact_patches.blood`](touch/contact_patches.blood): what is kept of two pieces that touch.
6. [`solving/solver.blood`](solving/solver.blood): the loop that pushes them apart.

The folders:

- [`shapes/`](shapes/): what solid things look like, and ground of lines and tiles.
- [`touch/`](touch/): where two shapes touch, and who met.
- [`looking/`](looking/): rays, searches, moving a shape, and who is near whom.
- [`solving/`](solving/): the pushes of each step, four at a time, and sleep.
- [`joints/`](joints/): what holds two bodies together.
- [`runner/`](runner/): somebody who runs, jumps and slides along walls.
- [`snapshots/`](snapshots/): a world as bytes, and back.

## What it needs

[`rubra.core`](../core/README.md), and `math` of Blood's own packages.
