# rubra.physics

Solid things in 3D: they fall, stack, slide, swing and get hit, and tell what they met.

Things that only have to touch, without weight, may need no more than its rays and searches. For a flat game there is `rubra.physics2d`.

## Smallest example

A crate falls onto the ground and comes to rest. It prints `0.5`, half of its height.

```blood
namespace dropping

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let entities = rubra.core.Entities.new()
    let world = rubra.physics.World.new()
    let ground = rubra.physics.Body.fixed(.Box(math.Vec3.new(10.0, 1.0, 10.0)), math.Vec3.NEG_Y)
    world.add(entities.spawn(), ground)

    let crate = entities.spawn()
    let high_up = math.Vec3.new(0.0, 4.0, 0.0)
    world.add(crate, rubra.physics.Body.loose(.Box(math.Vec3.splat(0.5)), high_up, 500.0))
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

<!-- at hand: mut world: rubra.physics.World, ball: rubra.core.Entity, crate: rubra.core.Entity -->
```blood
let shape = rubra.physics.Shape.Ball(0.3)
let body = rubra.physics.Body.loose(shape, math.Vec3.new(0.0, 5.0, 0.0), 300.0)
world.add(ball, rubra.physics.Body { bounce: 0.6, velocity: math.Vec3.X, ..body })
world.step(1.0 / 60.0)
let _ = world.edit(ball, { mut b => b.velocity.y = 4.0 })
if world.body(ball) is .Some(b) && b.position.y < -10.0 {
    let _ = world.remove(ball)
}
```

Steps are best equally long. `rubra.core.Steps` says how many are due in a frame, and how far it is between two of them.

### Push, pull and turn

`push` and `turn` work once, and `pull` and `twist` during the next step. At a place off the middle a push also turns.

<!-- at hand: mut world: rubra.physics.World, crate: rubra.core.Entity, hit: rubra.physics.Hit -->
```blood
let _ = world.push(crate, math.Vec3.new(0.0, 500.0, 0.0))
let _ = world.push_at(hit.entity, hit.normal.scale(-20.0), hit.at)
let _ = world.pull(crate, math.Vec3.new(0.0, 0.0, 900.0))
```

`Body.drag` and `spin_drag` slow it down as air does, `weightiness` says how strongly gravity pulls it, and `locks` where it cannot move or turn: `Locks.UPRIGHT` never falls over.

### Decide who meets whom

A `Filter` says on which layers something is and which it meets. There are ready ones for players, others, props, debris, shots, glass, bars and walls for players alone, and 16 layers are
left for the game.

<!-- at hand: mut world: rubra.physics.World, limb: rubra.core.Entity, owner: rubra.core.Entity -->
```blood
let _ = world.edit(limb, { mut b =>
    b.filter = rubra.physics.Filter { team: 3, ignores: .Some(owner), ..rubra.physics.Filter.PROP }
})
```

Those of one team go through each other. A floor on the layer `ONE_WAY` holds only what comes from above.

### Make things of wood or ice

<!-- at hand: mut world: rubra.physics.World, floor: rubra.physics.Body, e: rubra.core.Entity -->
```blood
world.add(e, floor.made_of(world.surfaces, rubra.physics.Material.ICE))
let moss = world.surfaces.add(rubra.physics.Surface { friction: 0.3, is_slippery: true, step_sound: 40 })
let sound = world.surfaces.of(moss).step_sound
```

There are twelve materials to begin with. The numbers for sounds, marks and dust mean whatever the game likes.

### Hear what happened

After each step `began`, `ended` and `hits` say who met whom, where, how fast and how hard. Read them after each step: a frame may have several, or none.

<!-- at hand: mut world: rubra.physics.World -->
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

<!-- at hand: mut world: rubra.physics.World, door: rubra.core.Entity, pool: rubra.core.Entity, eyes: math.Vec3 -->
```blood
world.add(door, rubra.physics.Body.area(.Box(math.Vec3.ONE), math.Vec3.ZERO))
world.add(pool, rubra.physics.Body.water(.Box(math.Vec3.splat(4.0)), math.Vec3.NEG_Y.scale(4.0)))
world.step(1.0 / 60.0)
for visit in world.entered {
    if visit.area == door { let _ = world.push(visit.guest, math.Vec3.Y) }
}
let is_under_water = world.contents(eyes) & rubra.physics.WATER != 0
```

An area notices what is loose or driven and on a layer that it meets, such as `Filter.PLAYER`, `OTHERS`, `PROP`, `DEBRIS` or `SHOT`. What says nothing is part of the walls and is not
noticed.

### Look around

<!-- at hand: mut world: rubra.physics.World, me: rubra.core.Entity, from: math.Vec3, along: math.Vec3 -->
```blood
let shot = world.raycast(from, along, 200.0, rubra.physics.Search { skip: .Some(me), ..rubra.physics.Search.SHOT })
let near = world.nearest(from, 5.0)
world.around(from, 3.0, { found =>
    let strength = 1.0 - found.distance / 3.0
})
let far = world.sweep(.Ball(0.3), from, math.Quat.IDENTITY, along, 10.0)
```

`raycast_all` gives everything on the way, `in_box` and `in_shape` who is there, and `sweep` how far a shape gets. They see bodies where they are after the last step.

### Send a lift

<!-- at hand: mut world: rubra.physics.World, lift: rubra.core.Entity, low: math.Vec3, high: math.Vec3 -->
```blood
world.add(lift, rubra.physics.Body.driven(.Box(math.Vec3.new(2.0, 0.1, 2.0)), low))
let how = rubra.physics.Travel { speed: 2.0, wait: 1.5, repeats: .ToAndFro }
let _ = world.send(lift, [high, low].to_vec(), how)
```

It takes along who stands on it, and is at each stop when it should be. Give a driven body a `spin` for a turntable.

### Let bodies and a tree of things go together

`world.follow_tree(tree, seconds)` brings what is driven to where a `rubra.core.Tree` has it, and `world.lead_tree(mut tree)` puts into the tree where loose bodies went, so that a hat
goes along with its head.

## Limits

- Shapes are balls, boxes and capsules. Each side is at least a millimetre long.
- Contacts are a little soft, as those of the rivals are: a tower of 20 boxes sinks by 11 cm in all, and one of 40 by 43 cm.
- What spins freely keeps its spin, and not its turning. A long thing in space does not tumble as a real one does.
- Beyond some kilometres from the middle the numbers get coarse: 1 mm at 8 km.
- What is no number any more is taken out before the next step, and `world.lost` names it.
- A world is stepped on one thread.

## How fast it is

Milliseconds for a step with nothing asleep, on 29 December 2026 on a MacBook with an M5, with Blood 0.0.26 and one thread. Each is the middle of all runs of `rubra bench physics`, two or more,
which measures it again. The delta is how much longer the rival takes, and below 0 it is faster than Rubra; below 10% it is close to a draw.

| Scene | Rubra | Rapier 0.36.1 | Delta | Jolt 5.7.0 | Delta |
|---|---:|---:|---:|---:|---:|
| Pyramid of 210 boxes | 0.092 | 0.118 | +28% | 0.178 | +93% |
| Pyramid of 465 boxes | 0.208 | 0.271 | +30% | 0.481, falls | +131% |
| Block of 512 boxes | 0.120 | 0.215 | +79% | 0.273 | +127% |
| Tower of 20 boxes | 0.005 | 0.008 | +77% | 0.011, falls | +132% |
| Tower of 40 boxes | 0.009 | 0.014 | +59% | 0.022, falls | +154% |
| Heap of 1,000 boxes | 0.259 | 0.357 | +38% | 0.792 | +207% |
| 1,000 balls in a pit | 0.612 | 0.537 | -12% | 1.048 | +71% |
| 1,000 capsules in a pit | 0.770 | 0.677 | -12% | 1.388 | +80% |
| 1,000 of all three in a pit | 0.768 | 0.776 | +1% | 1.324 | +72% |
| A ray at that heap, in nanoseconds | 183 | 202 | +11% | 258 | +41% |

With balls and with capsules Rapier is faster. Both pile them up alike: on average they lie less than 2 cm higher or lower. What was not compared: many threads, which Rubra does not use yet.

Every box in the five stacks ends up as high as in Rapier, to 0.5 cm. To the side they are up to 10.0 cm apart in the pyramid of 465 and 7.4 cm in the tower of 40, and there the boxes of
Rapier went further from where they began than those of Rubra: 7.2 cm against 4.7, and 5.1 against 2.8. In the pyramid of 210 it is the other way round, with 2.1 against 2.3. `rubra measure`
shows it again.

## What it needs

[`rubra.core`](../core/README.md), and `math` of Blood's own packages.

## What is missing

| Stage | |
|---:|---|
| 6 | `physics.debug` |
| 8 | `physics.more-shapes`, `physics.sweeps`, `physics.hulls`, `physics.compounds`, `physics.meshes`, `physics.height-fields`, `physics.terrain`, `physics.joints`, `physics.ragdolls`, `physics.cloth`, `physics.snapshots`, `physics.threads` |
