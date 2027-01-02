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

### Give things their shape

There are balls, boxes, capsules, cylinders, capsules with a different radius at each end, hulls with flat sides, and compounds of all of these. A hull is what a cloth pulled tight
around some points makes, such as around the corners of a mesh.

<!-- at hand: mut world: rubra.physics.World, corners: Vec<math.Vec3>, stone: rubra.core.Entity, mallet: rubra.core.Entity -->
```blood
let hull = rubra.physics.Hull.around(corners) ?? rubra.physics.Hull.octahedron(0.5)
world.add(stone, rubra.physics.Body.loose(.Hull(hull), math.Vec3.Y, 2400.0))

let handle = rubra.physics.Part { shape: .Cylinder { half: 0.4, radius: 0.03 } }
let head = rubra.physics.Part {
    shape: .Box(math.Vec3.new(0.15, 0.08, 0.08))
    position: math.Vec3.new(0.0, 0.4, 0.0)
    density: 8.0
}
world.add(mallet, rubra.physics.Body.loose(.Compound([handle, head]), math.Vec3.Y, 700.0))
```

`Hull.wedge` is a ramp, and `Hull.prism` a pillar with any number of sides. `Hull.each_side` gives them back for a mesh.

What is not even turns around the middle of its mass, and tips over when that is not above its feet. `Body.position` is where its shape has 0, and `Body.middle` that other point, which
`velocity` belongs to. A `Part` may be made of something of its own, and `Hit.part` says which one a ray met.

### Make land and walls out of triangles

`Ground` holds a level of any size: from the triangles of a mesh, or from heights as `land_mesh` of `rubra.draw` takes them. Nothing trips over the edges between triangles that lie flat, and
a crate in a corner rests on the floor and both walls at once.

<!-- at hand: mut world: rubra.physics.World, points: Vec<math.Vec3>, triangles: Vec<u32>, heights: Vec<f32>, town: rubra.core.Entity, hills: rubra.core.Entity -->
```blood
if rubra.physics.Ground.of_triangles(points, triangles) is .Some(ground) {
    world.add(town, rubra.physics.Body.ground(ground.clone()))
}
let land = rubra.physics.Ground.of_heights(heights, 128, math.Vec3.new(1.0, 20.0, 1.0))
if land is .Some(ground) { world.add(hills, rubra.physics.Body.ground(ground.clone())) }
```

Both may get a material for each triangle or square. There is none when a number is wrong, as those of a file may be. `Hit.part` says which triangle was met.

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
world.add(e, floor.clone().made_of(world.surfaces, rubra.physics.Material.ICE))
let moss = world.surfaces.add(rubra.physics.Surface { friction: 0.3, is_slippery: true, step_sound: 40 })
let sound = world.surfaces.of(moss).step_sound
```

There are twelve materials to begin with. The numbers for sounds, marks and dust mean whatever the game likes. `mark_colour` is what a hit looks like on it, for the marks of `rubra.draw`.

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

`raycast_all` and `sweep_all` give everything on the way, `in_box` and `in_shape` who is there, `sweep` how far a shape gets, and `nearest_to` how far it is from the nearest thing. They
see bodies where they are after the last step.

### Join things

A `Joint` holds two bodies, and belongs to an entity of its own. It takes things as they are when it is put in, and what it holds goes through each other unless `do_meet` is set.

| Joint | What it lets the two do |
|---|---|
| `ball`, `hinge`, `slider`, `weld` | Turn around a place, turn around a line, go along a line, or nothing. |
| `rod`, `spring`, `rope` | Stay as far apart as they are, swing back to it, or come no further apart. |
| `shoulder` | Lean away from a line by so much, and turn around itself by so much. |
| `free` | Whatever `moves` and `turns` say about each of the six ways: nothing, some, or everything. |
| `hold` | Be carried to a place and a turn, no harder than it is told. |
| `apart` | Go through each other, and nothing else. |

<!-- at hand: mut world: rubra.physics.World, wall: rubra.core.Entity, door: rubra.core.Entity, hinge: rubra.core.Entity, lamp: rubra.core.Entity, cord: rubra.core.Entity -->
```blood
let turning = rubra.physics.Joint.hinge(wall, door, math.Vec3.new(2.0, 1.0, 0.0), math.Vec3.Y)
let _ = world.join(hinge, rubra.physics.Joint { least: 0.0, most: 1.6, ..turning })

// A lamp on a cord of 2 m, which tears when more than 300 newtons pull at it.
let (above, below) = (math.Vec3.new(0.0, 5.0, 0.0), math.Vec3.new(0.0, 3.5, 0.0))
let hanging = rubra.physics.Joint.rope(wall, above, lamp, below, .Some(2.0))
let _ = world.join(cord, rubra.physics.Joint { breaks_at: 300.0, ..hanging })

world.step(1.0 / 60.0)
let is_dark = world.broken.any({ broken => broken.joint == cord })
```

`breaks_at` counts newtons and `twists_off_at` newton metres. `World.load` tells how much a joint holds right now, and `World.joint_at` how far it is turned, along or apart. It is gone with
either of its bodies, or with `unjoin`.

### Let a motor turn them, or a spring

A hinge and a slider have a motor as soon as it has some strength. It is as fast as it is told, as long as it is strong enough, and without a speed it is a brake.

<!-- at hand: mut world: rubra.physics.World, mill: rubra.core.Entity, sails: rubra.core.Entity, axle: rubra.core.Entity, wind: f32 -->
```blood
let turning = rubra.physics.Joint.hinge(mill, sails, math.Vec3.new(0.0, 8.0, 1.0), math.Vec3.Z)
let _ = world.join(axle, rubra.physics.Joint { motor_strength: 400.0, ..turning })
let _ = world.edit_joint(axle, { mut j => j.motor_speed = wind * 0.3 })
```

With `hertz` they have a spring that drives them to `goal`, a shoulder one that brings it back to rest, and what holds firmly otherwise gives way. It swings so often in a second whatever
hangs on it. `damping` says how much of that is lost: at 0 it swings on and on, and at 1 it comes back without swinging over.

### Drive a car

A `Vehicle` puts a loose body on wheels, which are springs with tyres. It drives towards the `z` of its body. `Vehicle.car` makes one for a box of any size, and `Vehicle.new` takes any
wheels: six of them, two in a line that `balance` keeps upright, or a trailer without a motor on a `Joint.ball`.

<!-- at hand: mut world: rubra.physics.World, car: rubra.core.Entity, gas: f32, brake: f32, steer: f32, seconds: f32 -->
```blood
let half = math.Vec3.new(0.9, 0.35, 2.1)
world.add(car, rubra.physics.Body.loose(.Box(half), math.Vec3.Y, 1.0).with_mass(1200.0))
let vehicle = rubra.physics.Vehicle.car(half)

// Before each step:
vehicle.gas = gas
vehicle.brake = brake
vehicle.steer = steer
let _ = vehicle.drive(mut world, car, seconds)
```

`gas` goes from -1 to 1, and `steer` from -1 for right to 1 for left. `Vehicle.placing` says where to draw a wheel, and `Vehicle.rolling` how each one stands: on what, how hard, and how fast
it slips, for marks, smoke and squealing. What a wheel holds with is its `grip` and the friction of the ground, so ice is slippery. In `rubra.scene` a call of `give_wheels` does the rest.

### Hang up a flag, or a rope

<!-- at hand: mut world: rubra.physics.World, ship: rubra.core.Entity, top: math.Vec3, seconds: f32 -->
```blood
let flag = rubra.physics.Cloth.sheet(top, math.Vec3.X.scale(1.5), math.Vec3.NEG_Y, 21, 15, 0.2)
for y in 0..flag.high { let _ = flag.pin_to(flag.number(0, y), world, ship) }
flag.wind = math.Vec3.new(8.0, 0.0, 2.0)

world.step(seconds)
flag.step(world, seconds)
```

`Cloth.sheet` begins as a flat piece of so many points across and down, and `Cloth.rope` as a line that sags when it is longer than its way. The last number of both is how stiff they are, from
silk to leather. Points are held by `pin`, by `pin_to` at a body, or by `hold` at a place that the game moves, such as a hand. Everything lies on all shapes and all ground, with friction,
and blows about in gusts. `positions`, `normals` and `each_triangle` are for a picture, and `add_cloth` of `rubra.scene` does that by itself.

### Let somebody fall

`Limbs` are the parts of somebody, given as they stand at rest: ten of them from `Limbs.person`, or your own from `Limbs.new`. A `Ragdoll` puts them into a world, where they follow a
movement, fall when they are let go, and get up into the movement again.

<!-- at hand: mut world: rubra.physics.World, mut entities: rubra.core.Entities, seconds: f32, shot: rubra.physics.Hit, forward: math.Vec3 -->
```blood
let limbs = rubra.physics.Limbs.person(1.8, 75.0)
let places = limbs.at_rest(rubra.core.Placing.at(math.Vec3.new(0.0, 0.0, -2.0)))
let doll = rubra.physics.Ragdoll.new(mut world, mut entities, limbs, places)
// Before each step, while they move by themselves:
doll.follow(mut world, places, seconds)
if doll.limb_of(shot.entity) is .Some(limb) { doll.knock(mut world, limb, forward.scale(8.0), shot.at) }
// Later, and `follow` in each step after that:
doll.rise(mut world, 0.6)
```

`Limbs.cast` says which limb a ray meets while they are at some places. They need not be in a world for that, so a shot can know head, body, arm and leg of a hundred people who cost nothing
while nobody shoots. `rubra.scene` does all of this for figures with bones.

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

### Use several threads

`step_on_threads` does the same as `step`, and ends with exactly the same numbers on one thread as on many, also inside a single large pile.

<!-- at hand: mut world: rubra.physics.World; needs: std.tasks.Tasks -->
```blood
world.step_on_threads(1.0 / 60.0)
```

The threads come from `std.tasks`: put `provide { std.tasks.PoolTasks } { ... }` around the game in `main`.

For that contacts are worked on in another order, which `World.for_threads` turns on once a world has some 2,500 patches of touch (a joint counts as one and a half); a smaller one steps as without it. A large world with it goes another way than one without, so set it for all players of a game or for none.
Stacks stand as well, but a pyramid of 210 boxes whose rows fall onto each other spreads by 4 cm in place of 2.

### Go back to where the game was

A snapshot is the whole world as bytes. Steps after `restore` go on with exactly the same numbers, so a game can go back to where it was and play that again with what another player did
meanwhile. Bytes that are broken are refused with a reason, and the world stays as it is.

<!-- at hand: mut world: rubra.physics.World -->
```blood
let before = world.snapshot()
for _ in 0..10 { world.step(1.0 / 60.0) }
let sum = world.sum()
let why = try {
    world.restore(before.view_of())?
    ""
} catch {
    rubra.physics.BadSnapshot { why } => why.clone()
}
```

`sum` is one number for where everything is and how fast. Players who send it to each other see at once when their games part.

### See what the solver sees

`outlines` shows everything as lines, with a colour for each kind: what stands, is driven, is loose, sleeps, or is an area, and where things touch. Any package that draws lines can show them, such as `rubra.draw`.

<!-- at hand: world: rubra.physics.World, mut picture: rubra.draw.Picture -->
```blood
world.outlines({ line => picture.line(line.from, line.to, line.colour) })
```

A joint shows where it holds both, and the line that it turns around or goes along. `Looks` says what is shown. `Looks { speeds: true }` adds how fast everything is.

## Limits

- A hull has at most 64 corners, and no dents. Of more points those are kept that make the largest one. Each side is at least a millimetre long.
- A compound may have any number of parts. Each pair of parts that is near is looked at, so more than about 16 in one thing get slow.
- Where the rim of a cylinder meets another edge, they touch up to about a centimetre too early.
- Contacts are a little soft, as those of the rivals are: a tower of 20 boxes sinks by 11 cm in all, and one of 40 by 43 cm.
- Small things at 200 m/s that roll and hit each other may be knocked into a floor of a few centimetres: 12 of 5,800 balls were, in a test with 200 at a time.
- Joints push one after the other and give way a little: a chain of 30 links gets 3% longer under its own weight, 4% with ten times the weight of a link at its end, and 15% with a hundred
  times. Heavier links or fewer of them hold better.
- What whirls at 30 m/s one metre from its hinge is 3 cm further out than it should be, and loses half of its speed in ten seconds.
- A vehicle has no gears, and its body alone meets what stands in the way: a wheel feels only for the ground below it.
- Cloth is moved by bodies and moves none, and it goes through itself. Things that are thinner than the gaps between its points come through. Over a sharp edge it gets up to 15% longer, and
  leather of many points needs 30 `small_steps` to be stiff.
- A hinge knows its angle only within half a turn, so its limits lie there as well. A shoulder leans by at least 0.01 radians.
- Ground has one side, the one from which its triangles go against the clock. Whoever is behind it falls on. It cannot fall itself, nor be part of a compound.
- Of something fast only the middle is kept from going through the ground within a step. The rest of it is pushed out in the next one.
- What spins freely keeps its spin, and not its turning. A long thing in space does not tumble as a real one does.
- Beyond some kilometres from the middle the numbers get coarse: 1 mm at 8 km.
- What is no number any more is taken out before the next step, and `world.lost` names it.
- A snapshot has everything in it, also the ground: with a mesh of 100,000 triangles that is some 2.2 MB. It is for the same version of this package.
- More threads help only large worlds. Below 2,500 patches of touch, a joint counting as one and a half, `step_on_threads` steps as `step` does: heaps of 250 to 2,000 boxes take the
  same time either way. Four threads are 1.2 times as fast as one with a heap of 3,000 boxes and 1.4 times with 4,000. In a browser there is one.

## How fast it is

Milliseconds for a step with nothing asleep, on 2 January 2027 on a MacBook with an M5, with Blood 0.0.30 and one thread. Each is the middle of five runs of `rubra bench physics`,
which measures it again. The delta is how much longer the rival takes; below 10% it is close to a draw.

| Scene | Rubra | Rapier 0.36.1 | Delta | Jolt 5.7.0 | Delta |
|---|---:|---:|---:|---:|---:|
| Pyramid of 210 boxes | 0.075 | 0.116 | +55% | 0.176 | +135% |
| Pyramid of 465 boxes | 0.170 | 0.270 | +59% | 0.476, falls | +180% |
| Block of 512 boxes | 0.106 | 0.214 | +102% | 0.272 | +157% |
| Tower of 20 boxes | 0.004 | 0.008 | +100% | 0.011, falls | +175% |
| Tower of 40 boxes | 0.008 | 0.014 | +75% | 0.022, falls | +175% |
| Heap of 1,000 boxes | 0.217 | 0.352 | +62% | 0.773 | +256% |
| 4,000 tipped boxes that fall | 3.237 | 3.791 | +17% | 7.605 | +135% |
| 4,000 loose boxes, which stand in Rapier | 3.704 | 1.853 | -50% | 7.452 | +101% |
| 1,000 balls in a pit | 0.479 | 0.533 | +11% | 1.026 | +114% |
| 1,000 capsules in a pit | 0.588 | 0.672 | +14% | 1.350 | +130% |
| 1,000 of all three in a pit | 0.607 | 0.770 | +27% | 1.304 | +115% |
| Pyramid of 210 cylinders | 0.075 | 0.119 | +59% | 0.181 | +141% |
| 1,000 cylinders in a pit | 1.134 | 1.396 | +23% | 2.083 | +84% |
| 1,000 hulls of 16 corners in a pit | 0.784 | 0.992 | +27% | 1.831 | +134% |
| 1,000 compounds of two boxes in a pit | 1.021 | 1.167 | +14% | 1.840 | +80% |
| 1,000 of all three on a mesh | 0.943 | 1.075 | +14% | 1.532 | +62% |
| 1,000 of all three on uneven ground | 0.950 | 1.102 | +16% | 1.567 | +65% |
| A ray at that heap, in nanoseconds | 191 | 205 | +7% | 267 | +40% |

The two rows of 4,000 boxes are the same boxes. Tipped at the beginning, they fall in every engine. Begun level they make a loose tower, which **comes down in Rubra after 5 to 8 seconds
and stands in Rapier**, so that its times are of two different things: a heap that falls, and a tower that stands. That it does not stand here is a weakness, see "What is missing".

The ray is a draw. On four threads Rubra is behind Rapier in two scenes of three and draws the third: [bench](../../bench/README.md).

Every box in the five stacks of boxes ends up as high as in Rapier, to 0.6 cm. To the side they are up to 9.2 cm apart in the pyramid of 465 and 6.2 cm in the tower of 40, and there the
boxes of Rapier went further from where they began than those of Rubra: 7.2 cm against 4.3, and 5.1 against 1.4. In the pyramid of 210 it is the other way round, with 2.1 against 2.4.
The pyramid of 210 cylinders is a wall one of them deep, which sways in both: after 11 seconds one is 14.2 cm aside in Rubra and 13.5 in Rapier, and after a minute 9.1 and 19.8.
`rubra measure` shows it again.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`world.blood`](world.blood): what a world keeps, and how bodies go into it and out of it.
2. [`bodies.blood`](bodies.blood): what a body is.
3. [`steps.blood`](steps.blood): what happens in one step, from top to bottom.
4. [`looking/pairs.blood`](looking/pairs.blood): how bodies that are near each other are found.
5. [`touch/contact_patches.blood`](touch/contact_patches.blood): what is kept of two bodies that touch.
6. [`solving/solver.blood`](solving/solver.blood): the loop that pushes them apart.

The folders:

- [`shapes/`](shapes/): what solid things look like, and what they weigh.
- [`ground/`](ground/): land and walls of triangles or heights.
- [`touch/`](touch/): where two shapes touch.
- [`looking/`](looking/): rays, searches, and who is near whom.
- [`solving/`](solving/): the pushes of each step, four at a time and on several threads, and sleep.
- [`joints/`](joints/): what holds two bodies together.
- [`ready_made/`](ready_made/): vehicles, ragdolls and cloth.
- [`snapshots/`](snapshots/): a world as bytes, and back.

## What it needs

[`rubra.core`](../core/README.md), and `math` of Blood's own packages.

## What is missing

No feature that is planned. A tall column of loose boxes slowly leans and falls where it should stand, as the springs of contacts are too soft for so
much weight above them: of 100 columns of 20 that are dropped, fewer than 10 still stand after 11 seconds. A tower of thousands of loose boxes comes
down for the same reason.
