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

### Make somebody else

<!-- at hand: mut world: rubra.physics.World, child: rubra.core.Entity -->
```blood
let build = rubra.character.Build {
    height: 1.1
    ducked_height: 0.7
    radius: 0.2
    mass: 20.0
    jump_speed: 4.0
    filter: rubra.physics.Filter.OTHERS
    ..rubra.character.Build {}
}
world.add(child, build.body_at(math.Vec3.ZERO))
```

`Build.up` is another way than `y` for a planet, or for walking on walls. Gravity is that of the world.

## Limits

- Somebody is an upright capsule. Arms and legs are only drawn.
- Nobody walks up something loose like a stair: it is pushed.
- Between a lift and the ground somebody is held, and sinks into the ground a little until the lift goes up again.

## How fast it is

About 2.2 microseconds for each figure in a step of `walk`, on 29 December 2026 on a MacBook with an M5, with Blood 0.0.26: 2.0 with 100 of them and 2.2 with 1,000, on a floor with 400
low blocks. The step of the world comes on top. It was not compared with a rival, as `bench` has no scene with figures.

## What it needs

[`rubra.core`](../core/README.md) and [`rubra.physics`](../physics/README.md), and `math` of Blood's own packages.

## What is missing

| Stage | |
|---:|---|
| 1 | `physics.characters`: only walking on terrain, which comes in stage 8 |
| 3 | `game.gait` |
