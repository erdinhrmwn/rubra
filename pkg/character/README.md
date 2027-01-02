# rubra.character

Somebody who walks: up slopes and stairs, on lifts, along walls, up ladders and through water, and tells how the legs should move.

Cars, balls and boxes are plain bodies and need no more than `rubra.physics`.

## Smallest example

Somebody walks along the ground for two seconds. It prints `2.9`, the metres that they came.

```blood
namespace strolling

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let entities = rubra.core.Entities.new()
    let world = rubra.physics.World.new()
    let ground = rubra.physics.Body.fixed(.Box(math.Vec3.new(20.0, 1.0, 20.0)), math.Vec3.NEG_Y)
    world.add(entities.spawn(), ground)

    let walkers: rubra.core.Store<rubra.character.Walker> = rubra.core.Store.new()
    let build = rubra.character.Build {}
    let hero = entities.spawn()
    world.add(hero, build.body_at(math.Vec3.ZERO))
    let _ = walkers.insert(hero, rubra.character.Walker.new(build))
    let _ = walkers.edit(hero, { mut w => w.steer(math.Vec3.new(build.walk_speed, 0.0, 0.0)) })

    for _ in 0..120 {
        rubra.character.walk(mut walkers, mut world, 1.0 / 60.0)
        world.step(1.0 / 60.0)
    }
    if world.body(hero) is .Some(body) {
        let metres = ""
        std.text.push_f64(mut metres, body.position.x.to_f64(), 1)
        std.sys.Stdio.write_out("$metres\n")?
    }
}
```

## What it can do

### Walk, run and look

`steer` says where somebody wants to go, in metres per second, until told otherwise. The eyes turn there as well, unless `look` said where. Everyone in the store walks with one call
of `walk`, right before each step of the world.

<!-- at hand: mut walkers: rubra.core.Store<rubra.character.Walker>, hero: rubra.core.Entity, along: math.Vec3 -->
```blood
let _ = walkers.edit(hero, { mut w =>
    w.steer(along.scale(w.build.run_speed))
    w.look(1.2)
})
```

Slopes up to 50 degrees hold, and stairs up to 32 cm are walked up and down like level ground. Whoever stands on a lift or a turntable goes along with it, and weighs on what gives way.

### Jump

<!-- at hand: mut w: rubra.character.Walker, is_pressed: bool, is_let_go: bool -->
```blood
if is_pressed { w.jump() }
if is_let_go { w.end_jump() }
```

A jump still works a tenth of a second after the edge of the ground, and is remembered for a little longer before it. `end_jump` makes it shorter.

### Duck, climb and swim

`duck(true)` makes somebody smaller, and `duck(false)` lets them stand up as soon as there is room. On a body with `Filter.LADDER`, or along a wall whose material is climbable, going towards it leads
up. In a body made with `Body.water` they float with the head out, and `steer` counts in all three directions.

### Know what they do

<!-- at hand: w: rubra.character.Walker -->
```blood
let is_falling = w.way() == .Falling
if w.ground() is .Some(ground) && w.is_standing() {
    let material = ground.material
}
if w.ahead() is .Some(wall) { let pushes = wall.entity }
let holds_breath = w.at_eyes() & rubra.physics.WATER != 0
```

### Let the feet stay where they stand

`gait` says how much of standing, walking, running, jumping, falling, climbing and swimming a figure should show, and how far through the stride it is. It takes that from the way that was really
covered over the ground. So whoever pushes against a wall stands, and so does whoever rides on a lift.

<!-- at hand: w: rubra.character.Walker, body: rubra.physics.Body, steps: rubra.core.Steps, clock: f32, hero: rubra.model.Model, mut spare: rubra.model.Pose, mut pose: rubra.model.Pose, stand: u64, walk: u64, run: u64, fall: u64 -->
```blood
let legs = w.gait(body, steps.between())
let movements = hero.figure.movements.view_of()
let moves = [
    rubra.model.Move { movement: stand, seconds: clock, weight: legs.standing },
    rubra.model.Move { movement: walk, seconds: legs.phase * movements[walk].seconds, weight: legs.walking },
    rubra.model.Move { movement: run, seconds: legs.phase * movements[run].seconds, weight: legs.running },
    rubra.model.Move { movement: fall, seconds: clock, weight: legs.jumping + legs.falling },
]
hero.figure.blend(moves, mut spare, mut pose)
hero.figure.settle(mut pose)
```

Ask after the step of the world, and draw the body between the same two steps. For feet that stay where they are, the movements have to fit:

- They walk and run on the spot, with one stride in each: a step of the left foot and one of the right.
- At their beginning the left foot is right below the body, and half way through the right one. One that begins elsewhere gets a part of its length added to its seconds.
- `Build.walk_stride` and `Build.run_stride` are how many metres one such stride covers. That is the way of a foot along the ground, from where it comes down to where it is lifted, divided by the part
  of the movement in which it is down.

`turn` says how far to turn the hips for somebody who looks elsewhere than they go. Beyond the side the phase runs backwards, and `is_backwards` is there for games with a movement of
its own for that. `ducking` is how much of the standing and walking is ducked, with `Build.ducked_stride`, and `landing` how much the knees give way after a fall. Climbing and swimming move the
phase as well, by `Build.climb_stride` and `Build.swim_stride`.

### Make somebody else

<!-- at hand: mut world: rubra.physics.World, child: rubra.core.Entity -->
```blood
let build = rubra.character.Build {
    height: 1.1
    ducked_height: 0.7
    radius: 0.2
    mass: 20.0
    jump_speed: 4.0
    walk_stride: 1.0
    run_stride: 2.0
    filter: rubra.physics.Filter.OTHERS
    ..rubra.character.Build {}
}
world.add(child, build.body_at(math.Vec3.ZERO))
```

`Build.up` is another way than `y` for a planet, or for walking on walls. Gravity is that of the world.

## Limits

- Somebody is an upright capsule. Arms and legs are only drawn.
- Nobody walks up something loose like a stair: it is pushed.
- Feet stay where they are for walking ahead, backwards and to the side at any speed, also while it changes. They do slide for a moment in three cases: when somebody stops all at once, as both feet
  come below the body from up to a quarter of a stride away; when somebody sets out in another direction than they look, until the hips have turned, by 7 cm walking and 14 cm running
  to the side, and up to 19 cm when they turn right round; and in curves, where a foot turns along with the body.
- On ice somebody walks who only slides. `ground` says whether it is slippery, for games that want to show something else.
- Between a lift and the ground somebody is held, and sinks into the ground a little until the lift goes up again.

## How fast it is

About 1.9 microseconds for each of 1,000 people in a step of `walk`, and 0.1 for `gait`, on a floor with 400 low blocks. It is the middle of three runs of `rubra bench models` on 29 December
2026 on a MacBook with an M5, with Blood 0.0.26. The step of the world comes on top. No rival was measured beside it.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`walker.blood`](walker.blood): what is kept of somebody who walks, and what a game tells them.
2. [`walk.blood`](walk.blood): one step of everyone who walks.
3. [`around.blood`](around.blood): what they find around them.
4. [`gait.blood`](gait.blood): what their legs are to show.

## What it needs

[`rubra.core`](../core/README.md) and [`rubra.physics`](../physics/README.md), and `math` of Blood's own packages.

## What is missing

Nothing that is planned.
