# rubra.physics

Everything that a game can use. How to use it is on [its page](../../packages/physics/index.md).


## Visit

```blood
@derive(Copy, Eq, Hash, Show)
pub struct Visit { pub area: rubra.core.Entity, pub guest: rubra.core.Entity }
```

Somebody in an area.

## World

```blood
pub struct World {
    /// Metres per second, each second. May be changed at any time.
    pub gravity: math.Vec3
    /// The materials of this world.
    pub surfaces: Surfaces
    /// Whether what has come to rest is left alone, which saves most of the work. Turn it off where slow
    /// things should drift on for ever.
    pub may_sleep: bool
    /// Whether contacts are worked on in an order in which several threads can do that, see
    /// `step_on_threads`, once the world is large: from 2,500 patches of touch, a joint counting as one and
    /// a half. A world goes the same way on any number of threads then. From that size on it is not quite
    /// as one without this, and a large pyramid settles by some centimetres more; a smaller one is not
    /// changed at all. Set it for all players of a game or for none.
    pub for_threads: bool
    /// Who began to touch whom in the last step, who no longer does, and who was hit hard. Read them after
    /// each step and not once a frame, as a frame may have several steps or none.
    pub began: Vec<Meeting>
    pub ended: Vec<Meeting>
    pub hits: Vec<Meeting>
    /// Who came into an area in the last step, and who left one. What flew right through is among both.
    pub entered: Vec<Visit>
    pub left: Vec<Visit>
    /// Who was taken out before the last step, as its place or its speed was no number any more. One such
    /// body would soon spoil all others.
    pub lost: Vec<rubra.core.Entity>
    /// Which joints broke in the last step.
    pub broken: Vec<Break>

    // Bodies by slot. Slots never change, and the first belongs to nobody: it fills the empty places of a
    // batch.


}
```

All bodies, and how they move.

### World.inside

```blood
pub fn World.inside(world: World, area: rubra.core.Entity, visit: rubra.core.Entity -> ())
```

Shows everyone who is in this area after the last step.

### World.contacts

```blood
pub fn World.contacts(world: World, visit: Contact -> ())
```

Shows every point at which two bodies touch after the last step.

### World.touches

```blood
pub fn World.touches(world: World, one: rubra.core.Entity, other: rubra.core.Entity) -> bool
```

Whether two bodies touch after the last step.

### World.numbers

```blood
pub fn World.numbers(mut world: World) -> Numbers
```

Numbers about the world after the last step.

### World.push

```blood
pub fn World.push(mut world: World, entity: rubra.core.Entity, impulse: math.Vec3) -> bool
```

Pushes a loose body once, with `impulse` in newton seconds, in its middle. Returns whether there is one.

### World.push_at

```blood
pub fn World.push_at(
    mut world: World,
    entity: rubra.core.Entity,
    impulse: math.Vec3,
    at: math.Vec3,
) -> bool
```

The same at the place `at` in the world. Off its middle that also makes it spin.

### World.turn

```blood
pub fn World.turn(mut world: World, entity: rubra.core.Entity, impulse: math.Vec3) -> bool
```

Turns a loose body once, with `impulse` in newton metre seconds around each axis of the world.

### World.pull

```blood
pub fn World.pull(mut world: World, entity: rubra.core.Entity, force: math.Vec3) -> bool
```

Pulls a loose body during the next step, with `force` in newtons, in its middle. For a rocket that burns
on call it before every step.

### World.pull_at

```blood
pub fn World.pull_at(
    mut world: World,
    entity: rubra.core.Entity,
    force: math.Vec3,
    at: math.Vec3,
) -> bool
```

The same at the place `at` in the world.

### World.twist

```blood
pub fn World.twist(mut world: World, entity: rubra.core.Entity, torque: math.Vec3) -> bool
```

Twists a loose body during the next step, with `torque` in newton metres around each axis of the world.

### World.follow_tree

```blood
pub fn World.follow_tree(
    mut world: World,
    tree: rubra.core.Tree,
    seconds: f32,
) requires seconds > 0.0
```

Brings everything that is driven to where a tree has it within the next step of `seconds`, so that it
pushes what is in the way, and puts everything that is fixed there at once. Call it after
`tree.update()`.

### World.lead_tree

```blood
pub fn World.lead_tree(world: World, mut tree: rubra.core.Tree)
```

Puts everything that is loose where its body is, as far as it is in the tree and hangs on nothing there.
What hangs on it goes along at the next `tree.update()`.

### World.join

```blood
pub fn World.join(mut world: World, entity: rubra.core.Entity, joint: Joint) -> bool
```

Puts a joint into the world that belongs to `entity`, in place of the one that it had. Returns whether
both of its bodies are there.

```blood
world.join(pin, rubra.physics.Joint.hinge(wall, door, place, math.Vec3.Y))
```

### World.unjoin

```blood
pub fn World.unjoin(mut world: World, entity: rubra.core.Entity) -> bool
```

Takes a joint out, and wakes what it held. Returns whether there was one.

### World.joint

```blood
pub fn World.joint(world: World, entity: rubra.core.Entity) -> Option<view Joint>
```

The joint of `entity`, to read. Where it holds, how long it is and so on is filled in.

### World.each_joint

```blood
pub fn World.each_joint(world: World, visit: (rubra.core.Entity, Joint) -> ())
```

Shows all joints.

### World.edit_joint

```blood
pub fn World.edit_joint(
    mut world: World,
    entity: rubra.core.Entity,
    change: (mut Joint) -> (),
) -> bool
```

Changes a joint, such as the speed of its motor, and wakes its bodies. Which bodies it holds cannot be
changed. Returns whether there is one.

```blood
world.edit_joint(axle, { mut j => j.motor_speed = 20.0 })
```

### World.load

```blood
pub fn World.load(world: World, entity: rubra.core.Entity) -> Option<Load>
```

What a joint had to hold in the last step.

### World.joint_at

```blood
pub fn World.joint_at(world: World, entity: rubra.core.Entity) -> Option<f32>
```

How far a joint is from rest now: the angle of a hinge or of how far a shoulder is turned around itself,
how far a slider went along, or how long a rod, a spring or a rope is. 0 for all others.

### World.raycast

```blood
pub fn World.raycast(
    world: World,
    from: math.Vec3,
    direction: math.Vec3,
    far: f32 = FAR,
    search: Search = Search {},
) -> Option<Hit>
```

The first thing that a ray from `from` in `direction` hits within `far` metres.

```blood
let shot = world.raycast(muzzle, forward, 200.0, rubra.physics.Search.SHOT)
```

### World.raycast_all

```blood
pub fn World.raycast_all(
    world: World,
    mut hits: Vec<Hit>,
    from: math.Vec3,
    direction: math.Vec3,
    far: f32 = FAR,
    search: Search = Search {},
)
```

Everything that a ray hits, the nearest first, into `hits`, which is emptied before.

### World.in_box

```blood
pub fn World.in_box(
    world: World,
    area: math.Aabb,
    visit: rubra.core.Entity -> (),
    search: Search = Search {},
)
```

Shows everyone whose box touches `area`, which is quick and a little generous.

### World.in_shape

```blood
pub fn World.in_shape(
    world: World,
    shape: Shape,
    position: math.Vec3,
    rotation: math.Quat,
    visit: Overlap -> (),
    search: Search = Search {},
)
```

Shows everyone who overlaps a shape at `position`, with the way out and how deep it is.

### World.around

```blood
pub fn World.around(
    world: World,
    middle: math.Vec3,
    radius: f32,
    visit: Nearest -> (),
    search: Search = Search {},
)
```

Shows everyone within `radius` of a place, such as around an explosion.

### World.nearest

```blood
pub fn World.nearest(
    world: World,
    point: math.Vec3,
    far: f32,
    search: Search = Search {},
) -> Option<Nearest>
```

The place on any body that is nearest to `point`, within `far` metres.

### World.nearest_to

```blood
pub fn World.nearest_to(
    world: World,
    shape: Shape,
    position: math.Vec3,
    rotation: math.Quat,
    far: f32,
    search: Search = Search {},
) -> Option<Nearest>
```

The place on any body that is nearest to a shape that stands at `position`, within `far` metres. How far
apart two things are, for whoever has to keep a distance.

### World.contents

```blood
pub fn World.contents(
    world: World,
    point: math.Vec3,
    search: Search = Search { sees_ghosts: true },
) -> u32
```

What is at a point, as the layers of everything there together: 0 for air, `WATER` in water, and so on.

```blood
let swims = world.contents(eyes) & rubra.physics.WATER != 0
```

### World.sweep

```blood
pub fn World.sweep(
    world: World,
    shape: Shape,
    from: math.Vec3,
    rotation: math.Quat,
    direction: math.Vec3,
    far: f32,
    search: Search = Search {},
) -> Option<Hit>
```

The first thing that a shape hits when it is moved from `from` in `direction`, within `far` metres. The
distance is how far it gets. One that overlaps something from the start gets nowhere.

### World.sweep_all

```blood
pub fn World.sweep_all(
    world: World,
    mut hits: Vec<Hit>,
    shape: Shape,
    from: math.Vec3,
    rotation: math.Quat,
    direction: math.Vec3,
    far: f32,
    search: Search = Search {},
)
```

Everything that a shape hits when it is moved like that and goes through it all, the nearest first, into
`hits`, which is emptied before. Each body is in it once.

### World.outlines

```blood
pub fn World.outlines(world: World, visit: Line -> (), looks: Looks = Looks {})
```

Shows the world as lines.

```blood
world.outlines({ line => picture.line(line.from, line.to, line.colour) })
```

### World.send

```blood
pub fn World.send(
    mut world: World,
    entity: rubra.core.Entity,
    move stops: Vec<math.Vec3>,
    how: Travel = Travel {},
) -> bool requires how.speed > 0.0 && how.wait >= 0.0
```

Sends a driven body from stop to stop, whatever is in its way. It begins where it is. Returns whether
there is such a body.

```blood
world.send(lift, [low, high].to_vec(), rubra.physics.Travel { speed: 2.0, repeats: .ToAndFro })
```

### World.halt

```blood
pub fn World.halt(mut world: World, entity: rubra.core.Entity) -> bool
```

Stops a body that was sent somewhere, right where it is.

### World.travels

```blood
pub fn World.travels(world: World, entity: rubra.core.Entity) -> bool
```

Whether a body is still on its way to some stop.

### World.snapshot

```blood
pub fn World.snapshot(world: World) -> Vec<u8>
```

All of the world as bytes, but for what the last step told, such as `began` and `entered`. Steps after
`restore` go on from there with exactly the same numbers.

### World.restore

```blood
pub fn World.restore(mut world: World, bytes: [u8]) fails { BadSnapshot }
```

Brings a world back to what it was at a snapshot, whatever is in it now. When the bytes are no snapshot
it stays as it is, and the reason says what is wrong with them.

### World.sum

```blood
pub fn World.sum(world: World) -> u64
```

A number that two worlds share when all of their bodies are in the same places and as fast, to the last
digit. Players who send it to each other see at once when their games part.

### World.wake

```blood
pub fn World.wake(mut world: World, entity: rubra.core.Entity) -> bool
```

Wakes a body, and on the next step everything that touches it.

### World.wake_all

```blood
pub fn World.wake_all(mut world: World)
```

Wakes all bodies.

### World.wake_in

```blood
pub fn World.wake_in(mut world: World, area: math.Aabb)
```

Wakes everything that touches a box, such as around an explosion.

### World.put_to_sleep

```blood
pub fn World.put_to_sleep(mut world: World, entity: rubra.core.Entity) -> bool
```

Puts a loose body to rest right away, until something touches it. It wakes up again when it does not lie
still. Returns whether there is one.

### World.sleeps

```blood
pub fn World.sleeps(world: World, entity: rubra.core.Entity) -> bool
```

Whether a body has come to rest and is left alone.

### World.group_of

```blood
pub fn World.group_of(mut world: World, entity: rubra.core.Entity) -> Option<u64>
```

Which group a loose body belongs to, as a number that all of the group share until somebody comes or goes.

### World.step_on_threads

```blood
pub fn World.step_on_threads(
    mut world: World,
    seconds: f32,
    most: u64 = 4,
) needs { std.tasks.Tasks } requires seconds > 0.0 && most > 0
```

The same as `step`, on up to `most` threads of `std.tasks`. It sets `for_threads`, and every step after
that ends with the same numbers, on one thread or on many. In a browser there is only one. A world with
fewer than 2,500 patches of touch, a joint counting as one and a half, is stepped as by `step`, as threads
would not help it.

```blood
world.step_on_threads(1.0 / 60.0)

```
Whoever calls it needs `std.tasks.Tasks`, for which `main` provides `std.tasks.PoolTasks`.

### World.new

```blood
pub fn World.new() -> World
```

A world without bodies, where things fall as on Earth.

### World.len

```blood
pub fn World.len(world: World) -> u64
```

How many bodies there are.

### World.has

```blood
pub fn World.has(world: World, entity: rubra.core.Entity) -> bool
```

Whether `entity` has a body.

### World.body

```blood
pub fn World.body(world: World, entity: rubra.core.Entity) -> Option<view Body>
```

The body of `entity`, to read.

### World.each

```blood
pub fn World.each(world: World, visit: (rubra.core.Entity, Body) -> ())
```

Shows all bodies.

### World.add

```blood
pub fn World.add(mut world: World, entity: rubra.core.Entity, move body: Body)
```

Gives `entity` a body, in place of the one that it had.

### World.remove

```blood
pub fn World.remove(mut world: World, entity: rubra.core.Entity) -> bool
```

Takes the body of `entity` out, and wakes whatever leaned on it. Returns whether there was one.

### World.clear

```blood
pub fn World.clear(mut world: World)
```

Takes all bodies out.

### World.edit

```blood
pub fn World.edit(mut world: World, entity: rubra.core.Entity, change: (mut Body) -> ()) -> bool
```

Changes the body of `entity`, such as its speed or its place, and wakes it and what leans on it. Returns
whether there is one.

```blood
world.edit(ball, { mut b => b.velocity.y = 5.0 })
```

### World.step

```blood
pub fn World.step(mut world: World, seconds: f32) requires seconds > 0.0
```

Moves everything on by `seconds`, best the same each time and no more than 1/30.

## Kind

```blood
@derive(Copy, Eq, Show)
pub enum Kind {
    /// It stays where it is, such as the ground.
    Fixed
    /// It goes its way with the speed that the game gives it, whatever is in that way, and takes along what
    /// lies on it. Such as a lift.
    Driven
    /// It falls, and can be pushed.
    Loose
}
```

Whether something can be pushed.

## Locks

```blood
@derive(Copy, Eq)
pub struct Locks {
    pub x: bool = false
    pub y: bool = false
    pub z: bool = false
    pub turn_x: bool = false
    pub turn_y: bool = false
    pub turn_z: bool = false
}
```

Directions in which a body cannot be moved, and axes of the world that it cannot be turned around.

### Locks.UPRIGHT

```blood
pub const Locks.UPRIGHT: Locks = Locks { turn_x: true, turn_y: true, turn_z: true }
```

It never falls over, whatever pushes it. For figures that walk.

### Locks.FLAT

```blood
pub const Locks.FLAT: Locks = Locks { z: true, turn_x: true, turn_y: true }
```

It stays in the plane of `x` and `y`, for games that are seen from the side.

## Body

```blood
pub struct Body {
    pub kind: Kind
    pub shape: Shape
    /// Where the shape has 0, which need not be the point around which it turns. See `Body.middle`.
    pub position: math.Vec3
    pub rotation: math.Quat = math.Quat.IDENTITY
    /// Metres per second, of the point around which it turns.
    pub velocity: math.Vec3 = math.Vec3.ZERO
    /// Radians per second around each axis of the world.
    pub spin: math.Vec3 = math.Vec3.ZERO
    /// Kilograms. Only what is loose has a mass that counts.
    pub mass: f32 = 0.0
    /// How hard it is to turn around each of `Shape.axes`, which are its own for most shapes. `Shape.inertia`
    /// works it out.
    pub inertia: math.Vec3 = math.Vec3.ZERO
    pub friction: f32 = 0.5
    /// How much of its speed it keeps when it bounces, from 0 to 1.
    pub bounce: f32 = 0.0
    /// What it is made of, for whoever asks. `made_of` sets the friction and the bounce that go with it.
    pub material: Material = Material.PLAIN
    pub filter: Filter = Filter.WORLD
    pub locks: Locks = Locks {}
    /// How much of its speed it loses in a second, as from the air. With 1 about two thirds.
    pub drag: f32 = 0.0
    /// The same for its spin.
    pub spin_drag: f32 = 0.0
    /// How strongly gravity pulls it: 0 for what floats, and less than 0 for what rises.
    pub weightiness: f32 = 1.0
    /// Whether everything goes right through it, such as a coin to pick up.
    pub is_ghost: bool = false
    /// Whether the world tells who is inside. See `World.entered`.
    pub is_area: bool = false
    /// Whatever the game wants to find again when it meets this body.
    pub tag: u64 = 0
}
```

A solid thing. Make one with `fixed`, `driven`, `loose` or `area`, and change what should be different:

```blood
Body { bounce: 0.6, ..rubra.physics.Body.loose(.Ball(0.5), math.Vec3.Y, 300.0) }
```

### Body.fixed

```blood
pub fn Body.fixed(move shape: Shape, position: math.Vec3) -> Body
```

Something that nothing can push, such as the ground.

### Body.driven

```blood
pub fn Body.driven(
    move shape: Shape,
    position: math.Vec3,
    velocity: math.Vec3 = math.Vec3.ZERO,
) -> Body
```

Something that goes its way with `velocity`, such as a lift. See also `World.send`.

### Body.loose

```blood
pub fn Body.loose(
    move shape: Shape,
    position: math.Vec3,
    density: f32,
) -> Body requires density > 0.0
```

Something that falls and can be pushed. `density` is in kilograms per cubic metre: 1,000 is water.

### Body.ground

```blood
pub fn Body.ground(move ground: Ground, position: math.Vec3 = math.Vec3.ZERO) -> Body
```

Land or walls made of triangles or heights. See `Ground`.

```blood
let hills = rubra.physics.Ground.of_heights(heights, 100, math.Vec3.new(1.0, 20.0, 1.0))
```

### Body.area

```blood
pub fn Body.area(move shape: Shape, position: math.Vec3) -> Body
```

A place that everything goes through, and that notices who does. It tells about what is loose or driven,
on layers that it meets.

### Body.water

```blood
pub fn Body.water(move shape: Shape, position: math.Vec3) -> Body
```

Water to swim in, which is an area as well.

### Body.with_mass

```blood
pub fn Body.with_mass(move body: Body, mass: f32) -> Body requires mass > 0.0
```

The same body with another mass, spread as evenly as before.

### Body.made_of

```blood
pub fn Body.made_of(move body: Body, surfaces: Surfaces, material: Material) -> Body
```

The same body made of something else: it slides, bounces and weighs like that.

### Body.middle

```blood
pub fn Body.middle(body: Body) -> math.Vec3
```

The point in the world around which it turns. What is loose turns around the middle of its mass, and all
else around its place.

### Body.velocity_at

```blood
pub fn Body.velocity_at(body: Body, at: math.Vec3) -> math.Vec3
```

How fast a point of the body moves that is at `at` in the world.

### Body.to_world

```blood
pub fn Body.to_world(body: Body, point: math.Vec3) -> math.Vec3
```

The place in the world of a point as the body sees it.

### Body.to_body

```blood
pub fn Body.to_body(body: Body, at: math.Vec3) -> math.Vec3
```

The place in the world as the body sees it.

### Body.bounds

```blood
pub fn Body.bounds(body: Body) -> math.Aabb
```

The box around it.

### Body.is_finite

```blood
pub fn Body.is_finite(body: Body) -> bool
```

Whether all about it are numbers that something can be worked out with.

## Meeting

```blood
@derive(Copy)
pub struct Meeting {
    pub a: rubra.core.Entity
    pub b: rubra.core.Entity
    /// Where they touch, in the world.
    pub at: math.Vec3
    /// The way from `a` to `b`.
    pub normal: math.Vec3
    /// How fast they came together, in metres per second.
    pub speed: f32
    /// How hard they pushed in that step, in newton seconds.
    pub push: f32
    /// What each is made of at that place, for sounds, marks and dust.
    pub material_a: Material
    pub material_b: Material
    /// Which part of a compound it was, or which triangle of the ground, from 0.
    pub part_a: u32
    pub part_b: u32
}
```

Two bodies that met or parted.

## Contact

```blood
@derive(Copy)
pub struct Contact {
    pub a: rubra.core.Entity
    pub b: rubra.core.Entity
    pub at: math.Vec3
    /// The way from `a` to `b`.
    pub normal: math.Vec3
    /// How far they are apart there, below 0 when they overlap.
    pub gap: f32
    /// How hard they push, in newton seconds for each step.
    pub push: f32
}
```

Two bodies that touch right now.

## Numbers

```blood
@derive(Copy, Eq, Show)
pub struct Numbers {
    pub bodies: u64
    /// Bodies that move, or may begin to.
    pub awake: u64
    /// Pairs of bodies that touch.
    pub touching: u64
    /// Points at which they do.
    pub contacts: u64
    /// Pairs that are near enough to be looked at.
    pub near: u64
    /// Groups of loose bodies that touch each other, and rest and wake together.
    pub groups: u64
}
```

Numbers about a world, to see what it has to do.

## SOLID

```blood
pub const SOLID: u32 = 1
```

Walls and floors.

## WINDOW

```blood
pub const WINDOW: u32 = 2
```

Glass: shots stop at it, and eyes see through.

## GRATE

```blood
pub const GRATE: u32 = 4
```

Bars and fences: people stop at them, and shots go through.

## WATER

```blood
pub const WATER: u32 = 8
```

Water and other things to swim in.

## PLAYER_WALL

```blood
pub const PLAYER_WALL: u32 = 16
```

Walls that only players meet, to keep them in the game.

## OTHERS_WALL

```blood
pub const OTHERS_WALL: u32 = 32
```

Walls that only others meet, to keep them where they belong.

## AREA

```blood
pub const AREA: u32 = 64
```

Areas that notice who comes.

## HIT_BOX

```blood
pub const HIT_BOX: u32 = 128
```

Where somebody can be hit.

## DEBRIS

```blood
pub const DEBRIS: u32 = 256
```

Bits and pieces that are in nobody's way.

## MOVABLE

```blood
pub const MOVABLE: u32 = 512
```

People and things that can be moved.

## LADDER

```blood
pub const LADDER: u32 = 1024
```

What can be climbed.

## ONE_WAY

```blood
pub const ONE_WAY: u32 = 2048
```

Floors that hold only what comes from above, along their own `y`.

## FIRST_OWN_LAYER

```blood
pub const FIRST_OWN_LAYER: u32 = 65536
```

The first of 16 layers that are left for the game.

## EVERY_LAYER

```blood
pub const EVERY_LAYER: u32 = 0xFFFF_FFFF
```

Everything.

## STOPS_THINGS

```blood
pub const STOPS_THINGS: u32 = SOLID | WINDOW | GRATE | MOVABLE | ONE_WAY
```

All that stops things.

## STOPS_PLAYERS

```blood
pub const STOPS_PLAYERS: u32 = STOPS_THINGS | PLAYER_WALL
```

All that stops players.

## STOPS_OTHERS

```blood
pub const STOPS_OTHERS: u32 = STOPS_THINGS | OTHERS_WALL
```

All that stops others.

## STOPS_SHOTS

```blood
pub const STOPS_SHOTS: u32 = SOLID | WINDOW | MOVABLE | HIT_BOX
```

All that stops shots.

## STOPS_SIGHT

```blood
pub const STOPS_SIGHT: u32 = SOLID | MOVABLE
```

All that nobody can see through.

## own_layer

```blood
pub fn own_layer(number: u32) -> u32 requires number < 16
```

The layer of the game's own with this number, from 0 to 15. Join several with `|`.

## Filter

```blood
@derive(Copy, Eq)
pub struct Filter {
    pub layers: u32 = SOLID
    pub meets: u32 = EVERY_LAYER
    /// Those of the same team go through each other, such as the limbs of one figure. 0 is no team.
    pub team: u32 = 0
    /// Somebody it goes through whatever the layers say.
    pub ignores: Option<rubra.core.Entity> = .None
}
```

Which layers a body is on, and which it meets. Two bodies meet when each is on a layer that the other
meets, unless they are on the same team or one ignores the other.

```blood
Body { filter: rubra.physics.Filter.PLAYER, ..body }
```

### Filter.WORLD

```blood
pub const Filter.WORLD: Filter = Filter {}
```

Ground, walls, and everything that says nothing else.

### Filter.PLAYER

```blood
pub const Filter.PLAYER: Filter = Filter {
```

Somebody who is played.

### Filter.OTHERS

```blood
pub const Filter.OTHERS: Filter = Filter {
```

Somebody who is not.

### Filter.PROP

```blood
pub const Filter.PROP: Filter = Filter {
```

Crates, barrels and the like.

### Filter.DEBRIS

```blood
pub const Filter.DEBRIS: Filter = Filter { layers: DEBRIS, meets: SOLID | WINDOW | AREA | WATER }
```

Splinters and rubble, which are in nobody's way.

### Filter.SHOT

```blood
pub const Filter.SHOT: Filter = Filter { layers: MOVABLE, meets: STOPS_SHOTS | AREA | WATER }
```

A ball or an arrow that was shot.

### Filter.GLASS

```blood
pub const Filter.GLASS: Filter = Filter { layers: WINDOW }
```

A pane of glass.

### Filter.GRATE

```blood
pub const Filter.GRATE: Filter = Filter { layers: GRATE }
```

Bars that let shots through.

### Filter.PLAYER_WALL

```blood
pub const Filter.PLAYER_WALL: Filter = Filter { layers: PLAYER_WALL }
```

A wall for players alone.

### Filter.OTHERS_WALL

```blood
pub const Filter.OTHERS_WALL: Filter = Filter { layers: OTHERS_WALL }
```

A wall for others alone.

### Filter.AREA

```blood
pub const Filter.AREA: Filter = Filter { layers: AREA, meets: MOVABLE | HIT_BOX | DEBRIS }
```

An area.

### Filter.WATER

```blood
pub const Filter.WATER: Filter = Filter { layers: WATER, meets: MOVABLE | HIT_BOX | DEBRIS }
```

Water.

### Filter.LADDER

```blood
pub const Filter.LADDER: Filter = Filter { layers: LADDER, meets: MOVABLE | HIT_BOX }
```

Something to climb.

### Filter.meets_with

```blood
pub fn Filter.meets_with(a: Filter, b: Filter) -> bool
```

Whether two of them meet, but for who ignores whom.

## Search

```blood
@derive(Copy)
pub struct Search {
    /// Only what is on one of these layers.
    pub layers: u32 = EVERY_LAYER
    /// Only what meets one of these, so that a ray can stand for a body.
    pub on: u32 = EVERY_LAYER
    /// Not this one, such as whoever looks.
    pub skip: Option<rubra.core.Entity> = .None
    /// Nor anyone of this team. 0 is no team.
    pub skip_team: u32 = 0
    /// Whether areas and other ghosts are seen as well.
    pub sees_ghosts: bool = false
    /// Whether only what nothing can push is seen.
    pub only_fixed: bool = false
}
```

What a ray or a search sees.

### Search.like

```blood
pub fn Search.like(filter: Filter) -> Search
```

A search that sees what a body with this filter would bump into.

### Search.SHOT

```blood
pub const Search.SHOT: Search = Search { layers: STOPS_SHOTS }
```

A shot, which goes through bars and stops at glass.

### Search.SIGHT

```blood
pub const Search.SIGHT: Search = Search { layers: STOPS_SIGHT }
```

A look, which goes through both.

## Ground

```blood
pub struct Ground { priv made: Made }
```

Ground that is as large as a level. See `of_triangles` and `of_heights`.

### Ground.of_triangles

```blood
pub fn Ground.of_triangles(
    points: Vec<math.Vec3>,
    triangles: Vec<u32>,
    materials: Vec<Material> = [],
) -> Option<Ground>
```

The ground that these triangles make, three numbers of points for each, against the clock as seen from
outside. `materials` has one for each triangle, or none. There is no ground when a number is wrong or
nothing has a size.

```blood
let ground = rubra.physics.Ground.of_triangles(mesh.positions, mesh.triangles)
```

### Ground.of_heights

```blood
pub fn Ground.of_heights(
    heights: Vec<f32>,
    across: u64,
    size: math.Vec3 = math.Vec3.ONE,
    materials: Vec<Material> = [],
) -> Option<Ground>
```

Uneven land from heights, which go across along `x` first, with `across` of them in each row. `size` is
how far apart two of them are and how high 1 is. The middle of the land is where its body is, as for
`land_mesh` of `rubra.draw`. A height that is no number leaves a hole. `materials` has one for each
square, or none.

### Ground.len

```blood
pub fn Ground.len(ground: Ground) -> u64
```

How many triangles it has, holes included.

### Ground.each_triangle

```blood
pub fn Ground.each_triangle(ground: Ground, visit: (math.Vec3, [math.Vec3; 3]) -> ())
```

Shows each triangle: its way out, and its corners against the clock as seen from outside. For a mesh of
it.

## JointKind

```blood
@derive(Copy, Eq, Show)
pub enum JointKind {
    /// Two places stay equally far apart.
    Rod
    /// The same, but it gives way and swings back.
    Spring
    /// Two places come no further apart than it is long.
    Rope
    /// The two turn around one place in any way, such as a trailer behind a car.
    Ball
    /// They turn around a line, such as a door.
    Hinge
    /// One goes along a line of the other and does not turn, such as a drawer.
    Slider
    /// They are as one.
    Weld
    /// One leans away from a line of the other by so much and turns around itself by so much, such as an arm
    /// in its shoulder.
    Shoulder
    /// Each of the six ways to move and to turn has limits of its own.
    Free
    /// One is held or driven to a place and a turn beside the other, no harder than it is told.
    Hold
    /// They go through each other, and that is all.
    Apart
}
```

What a joint lets the two do.

## Play

```blood
@derive(Copy, Eq)
pub struct Play { pub least: f32 = 0.0, pub most: f32 = 0.0 }
```

What a way to move or to turn allows: nothing, some, or everything.

### Play.NONE

```blood
pub const Play.NONE: Play = Play {}
```

It stays where it is.

### Play.ANY

```blood
pub const Play.ANY: Play = Play { least: std.f32.NEG_INFINITY, most: std.f32.INFINITY }
```

Nothing holds it.

### Play.within

```blood
pub fn Play.within(most: f32) -> Play requires most >= 0.0
```

By so much to either side.

## Joint

```blood
@derive(Copy)
pub struct Joint {
    pub kind: JointKind
    pub one: rubra.core.Entity
    pub other: rubra.core.Entity
    /// Where it holds the first and the second, in the world at the moment in which it is put in.
    pub at: math.Vec3 = math.Vec3.ZERO
    pub other_at: math.Vec3 = math.Vec3.ZERO
    /// The same as the bodies see it. When these are given the two above do not count.
    pub on_one: Option<math.Vec3> = .None
    pub on_other: Option<math.Vec3> = .None
    /// The line that a hinge turns around, a slider goes along, and a shoulder leans away from, as the first
    /// body sees it. For a free one it is the first of its three ways.
    pub along: math.Vec3 = math.Vec3.Y
    /// The second of them, for a free one and a shoulder. Any that is across the first, if it is not given.
    pub across: Option<math.Vec3> = .None
    /// How long a rod, a spring or a rope is. As long as at the beginning, if it is not given.
    pub long: Option<f32> = .None
    /// How the second one is turned as seen from the first when all angles are 0. As at the beginning, if it
    /// is not given.
    pub turn: Option<math.Quat> = .None
    /// The least and the most that it may do: how far a hinge turns, up to half a turn to either side, how
    /// long a spring or a rod gets, how far a slider goes along, and how far a shoulder turns around itself.
    pub least: f32 = std.f32.NEG_INFINITY
    pub most: f32 = std.f32.INFINITY
    /// How far a shoulder leans, around the second way and around the third, in radians.
    pub leans: math.Vec2 = math.Vec2 { x: 3.1415927, y: 3.1415927 }
    /// What a free one lets the two do: along each of its ways in metres, and around each in radians.
    pub moves: [Play; 3] = [Play { least: 0.0, most: 0.0 }; 3]
    pub turns: [Play; 3] = [Play { least: 0.0, most: 0.0 }; 3]
    /// How fast a motor turns a hinge or drives a slider, and how strong it is: in newton metres, or in
    /// newtons for a slider. Without strength there is none.
    pub motor_speed: f32 = 0.0
    pub motor_strength: f32 = 0.0
    /// How often it swings in a second when it gives way, and how much of that is lost: at 1 it only just
    /// does not swing over. For a spring that is its spring, for a hinge and a slider one that drives them to
    /// `goal`, and for a shoulder one that drives it back to rest. All others give way with it, and with 0 to
    /// nothing.
    pub hertz: f32 = 0.0
    pub damping: f32 = 1.0
    /// Where the spring of a hinge or a slider wants it, in radians or metres.
    pub goal: f32 = 0.0
    /// Where a hold wants the second body, as the first one sees it. How it wants it turned is `turn`.
    pub place: math.Vec3 = math.Vec3.ZERO
    /// The most that a hold and the springs of the others pull with, in newtons, and turn with, in newton
    /// metres.
    pub strength: f32 = std.f32.INFINITY
    pub twist: f32 = std.f32.INFINITY
    /// It breaks when it has to hold more than this, in newtons and in newton metres. See `World.broken`.
    pub breaks_at: f32 = std.f32.INFINITY
    pub twists_off_at: f32 = std.f32.INFINITY
    /// Whether the two still touch each other.
    pub do_meet: bool = false
}
```

What holds two bodies. Make one with `hinge`, `rope` and so on, and change what should be different:

```blood
Joint { breaks_at: 5000.0, ..rubra.physics.Joint.hinge(wall, door, place, math.Vec3.Y) }
```

### Joint.rod

```blood
pub fn Joint.rod(
    one: rubra.core.Entity,
    at: math.Vec3,
    other: rubra.core.Entity,
    other_at: math.Vec3,
) -> Joint
```

Keeps two places on two bodies as far apart as they are.

### Joint.spring

```blood
pub fn Joint.spring(
    one: rubra.core.Entity,
    at: math.Vec3,
    other: rubra.core.Entity,
    other_at: math.Vec3,
    hertz: f32,
    damping: f32 = 0.1,
) -> Joint requires hertz > 0.0 && damping >= 0.0
```

A spring between two places that swings `hertz` times in a second with what hangs on it.

### Joint.rope

```blood
pub fn Joint.rope(
    one: rubra.core.Entity,
    at: math.Vec3,
    other: rubra.core.Entity,
    other_at: math.Vec3,
    long: Option<f32> = .None,
) -> Joint
```

A rope between two places, which is `long` or as long as they are apart.

### Joint.ball

```blood
pub fn Joint.ball(one: rubra.core.Entity, other: rubra.core.Entity, at: math.Vec3) -> Joint
```

Lets two bodies turn around a place in every way.

### Joint.hinge

```blood
pub fn Joint.hinge(
    one: rubra.core.Entity,
    other: rubra.core.Entity,
    at: math.Vec3,
    along: math.Vec3,
) -> Joint
```

Lets two bodies turn around a line through a place. `along` is that line as the first one sees it.

### Joint.slider

```blood
pub fn Joint.slider(
    one: rubra.core.Entity,
    other: rubra.core.Entity,
    at: math.Vec3,
    along: math.Vec3,
) -> Joint
```

Lets the second body go `along` a line of the first one, through its place.

### Joint.weld

```blood
pub fn Joint.weld(one: rubra.core.Entity, other: rubra.core.Entity, at: math.Vec3) -> Joint
```

Makes two bodies one, until it breaks.

### Joint.shoulder

```blood
pub fn Joint.shoulder(
    one: rubra.core.Entity,
    other: rubra.core.Entity,
    at: math.Vec3,
    along: math.Vec3,
    leans: f32,
    turns: f32,
) -> Joint requires leans >= 0.0 && turns >= 0.0
```

Lets the second body lean away from the line `along` by `leans` to every side, and turn around itself by
`turns` each way. All angles count from how the two are now.

### Joint.free

```blood
pub fn Joint.free(
    one: rubra.core.Entity,
    other: rubra.core.Entity,
    at: math.Vec3,
    moves: [Play; 3],
    turns: [Play; 3],
) -> Joint
```

Lets two bodies do what `moves` and `turns` say, along and around three ways: `along`, `across`, and what
is across both.

### Joint.hold

```blood
pub fn Joint.hold(
    one: rubra.core.Entity,
    other: rubra.core.Entity,
    place: math.Vec3,
    strength: f32,
    twist: f32,
) -> Joint requires strength >= 0.0 && twist >= 0.0
```

Holds or drives the second body to `place` beside the first one, with no more than `strength` newtons and
`twist` newton metres. Change `place` and `turn` with `World.edit_joint` to move it about.

### Joint.apart

```blood
pub fn Joint.apart(one: rubra.core.Entity, other: rubra.core.Entity) -> Joint
```

Lets two bodies go through each other.

### Joint.is_sound

```blood
pub fn Joint.is_sound(joint: Joint) -> bool
```

Whether all about a joint can be worked with.

## Load

```blood
@derive(Copy)
pub struct Load { pub force: math.Vec3, pub twist: math.Vec3 }
```

What a joint has to hold: the force on its second body in newtons, and how it is twisted in newton metres.

## Break

```blood
@derive(Copy)
pub struct Break {
    pub joint: rubra.core.Entity
    pub one: rubra.core.Entity
    pub other: rubra.core.Entity
    pub load: Load
}
```

A joint that broke, and what was too much for it.

## FAR

```blood
pub const FAR: f32 = 1.0e9
```

Nothing is this far away.

## Hit

```blood
@derive(Copy)
pub struct Hit {
    pub entity: rubra.core.Entity
    pub distance: f32
    pub at: math.Vec3
    /// The way out of the surface there.
    pub normal: math.Vec3
    pub material: Material
    pub layers: u32
    pub tag: u64
    /// Which part of a compound it is, or which triangle of the ground, from 0.
    pub part: u32
    /// Whether it began inside. Then the distance is 0, and the normal looks back.
    pub is_inside: bool
}
```

What a ray hit, or a shape that was moved.

## Nearest

```blood
@derive(Copy)
pub struct Nearest {
    pub entity: rubra.core.Entity
    pub at: math.Vec3
    /// The way out of the surface there.
    pub normal: math.Vec3
    /// Below 0 when the point is inside, or when the shape overlaps the body.
    pub distance: f32
    pub material: Material
    pub layers: u32
    /// Which part of a compound it is, or which triangle of the ground, from 0.
    pub part: u32
}
```

A place on a body that is nearest to some point or shape.

## Overlap

```blood
@derive(Copy)
pub struct Overlap {
    pub entity: rubra.core.Entity
    pub at: math.Vec3
    /// The way in which the shape would leave the body.
    pub normal: math.Vec3
    pub depth: f32
    pub material: Material
    pub layers: u32
    /// Which part of a compound it is, or which triangle of the ground, from 0.
    pub part: u32
}
```

A body that a shape overlaps.

## Line

```blood
@derive(Copy, Eq)
pub struct Line {
    pub from: math.Vec3
    pub to: math.Vec3
    pub colour: rubra.core.Colour
}
```

A line to draw.

## Looks

```blood
@derive(Copy)
pub struct Looks {
    pub bodies: bool = true
    pub areas: bool = true
    /// Where things touch, and which way they push.
    pub contacts: bool = true
    /// Lines from the middle of a body to where a joint holds it, and from there to the other one, with the
    /// line that a hinge, a slider or a shoulder goes by.
    pub joints: bool = true
    /// The upright box around each body, in which others are looked for.
    pub rooms: bool = false
    /// How fast each body is, as the way that it goes in a tenth of a second.
    pub speeds: bool = false
    pub fixed: rubra.core.Colour = rubra.core.Colour { r: 120, g: 200, b: 120, a: 255 }
    pub driven: rubra.core.Colour = rubra.core.Colour { r: 120, g: 160, b: 240, a: 255 }
    pub loose: rubra.core.Colour = rubra.core.Colour { r: 240, g: 180, b: 100, a: 255 }
    pub asleep: rubra.core.Colour = rubra.core.Colour { r: 140, g: 140, b: 140, a: 255 }
    pub area: rubra.core.Colour = rubra.core.Colour { r: 200, g: 120, b: 220, a: 255 }
    pub contact: rubra.core.Colour = rubra.core.Colour { r: 240, g: 80, b: 80, a: 255 }
    pub joint: rubra.core.Colour = rubra.core.Colour { r: 240, g: 240, b: 240, a: 255 }
    pub room: rubra.core.Colour = rubra.core.Colour { r: 80, g: 80, b: 110, a: 255 }
}
```

What to show, and in which colours.

## Travel

```blood
@derive(Copy)
pub struct Travel {
    /// Metres per second.
    pub speed: f32 = 1.0
    /// Seconds to stay at each stop.
    pub wait: f32 = 0.0
    /// Once, again from the first stop, or back the way it came.
    pub repeats: rubra.core.Repeat = .Once
}
```

How to go from stop to stop.

## Cloth

```blood
pub struct Cloth {
    /// How many points go across and how many down. A rope has one across.
    pub wide: u64
    pub high: u64
    /// Metres per second, each second, and how strongly it counts.
    pub gravity: math.Vec3 = EARTH
    /// Metres per second, and how much that comes and goes, from 0 to 1.
    pub wind: math.Vec3 = math.Vec3.ZERO
    pub gusts: f32 = 0.3
    /// How much of its speed it loses in a second.
    pub drag: f32 = 0.3
    pub friction: f32 = 0.4
    /// How far it stays away from everything, in metres. Points that are further apart than twice this let
    /// thin things through between them.
    pub thickness: f32 = 0.02
    /// Smaller steps in each step. More of them make it stiffer, and take longer. Leather of many points
    /// needs 30.
    pub small_steps: u64 = 8

}
```

A sheet of cloth, or a rope. Change what should be different, and call `step` right after each step of the
world.

### Cloth.sheet

```blood
pub fn Cloth.sheet(
    corner: math.Vec3,
    across: math.Vec3,
    down: math.Vec3,
    wide: u64,
    high: u64,
    mass: f32,
    stiff: f32 = 0.1,
) -> Cloth requires wide >= 2 && high >= 2 && mass > 0.0 && stiff >= 0.0 && stiff <= 1.0
```

A sheet that begins as a flat piece: from `corner` it goes `across` with `wide` points, and `down` with
`high` of them. `stiff` says how hard it is to fold, from 0 for silk to 1 for leather.

```blood
let flag = rubra.physics.Cloth.sheet(top, math.Vec3.X.scale(1.5), math.Vec3.NEG_Y, 16, 11, 0.3)
```

### Cloth.rope

```blood
pub fn Cloth.rope(
    from: math.Vec3,
    to: math.Vec3,
    count: u64,
    mass: f32,
    radius: f32 = 0.02,
    long: Option<f32> = .None,
    stiff: f32 = 0.0,
) -> Cloth requires count >= 2 && mass > 0.0 && radius > 0.0 && stiff >= 0.0 && stiff <= 1.0
```

A rope with `count` points from one place to another. When it is `long`er than that it sags. `stiff` is as
in `sheet`.

### Cloth.len

```blood
pub fn Cloth.len(cloth: Cloth) -> u64
```

How many points it has. They go row by row, the first one across.

### Cloth.number

```blood
pub fn Cloth.number(cloth: Cloth, x: u64, y: u64) -> u64 requires x < cloth.wide

&& y < cloth.high
```

The number of a point by its place in the sheet.

### Cloth.position

```blood
pub fn Cloth.position(
    cloth: Cloth,
    point: u64,
) -> math.Vec3 requires point < cloth.len()
```

Where a point is.

### Cloth.velocity

```blood
pub fn Cloth.velocity(
    cloth: Cloth,
    point: u64,
) -> math.Vec3 requires point < cloth.len()
```

How fast it is.

### Cloth.positions

```blood
pub fn Cloth.positions(cloth: Cloth) -> [math.Vec3] from { cloth }
```

All points, for a picture.

### Cloth.rope_radius

```blood
pub fn Cloth.rope_radius(cloth: Cloth) -> f32
```

How thick a rope is around its middle, or 0 for a sheet.

### Cloth.push

```blood
pub fn Cloth.push(mut cloth: Cloth, point: u64, impulse: math.Vec3) requires point < cloth.len()
```

Pushes a point, in newton seconds.

### Cloth.pin

```blood
pub fn Cloth.pin(mut cloth: Cloth, point: u64) requires point < cloth.len()
```

Holds a point where it is.

```blood
for x in 0..flag.wide { flag.pin(flag.number(x, 0)) }
```

### Cloth.pin_to

```blood
pub fn Cloth.pin_to(
    mut cloth: Cloth,
    point: u64,
    world: World,
    entity: rubra.core.Entity,
) -> bool requires point < cloth.len()
```

Holds a point at a place of a body, wherever that goes. It is let go when the body is taken out. Returns
whether there is such a body.

### Cloth.hold

```blood
pub fn Cloth.hold(mut cloth: Cloth, point: u64, at: math.Vec3) requires point < cloth.len()
```

Moves a pinned point, or pins it there: such as the hand that holds a curtain.

### Cloth.unpin

```blood
pub fn Cloth.unpin(mut cloth: Cloth, point: u64) -> bool requires point < cloth.len()
```

Lets a point go. Returns whether it was pinned.

### Cloth.is_held

```blood
pub fn Cloth.is_held(cloth: Cloth, point: u64) -> bool requires point < cloth.len()
```

Whether a point is held.

### Cloth.bounds

```blood
pub fn Cloth.bounds(cloth: Cloth) -> math.Aabb
```

The upright box around it.

### Cloth.each_triangle

```blood
pub fn Cloth.each_triangle(cloth: Cloth, visit: (u64, u64, u64) -> ())
```

Shows each triangle of a sheet by the numbers of its points, against the clock as seen from where `across`
× `down` comes from.

### Cloth.normals

```blood
pub fn Cloth.normals(cloth: Cloth, mut out: Vec<math.Vec3>)
```

Which way the sheet looks at each of its points, into `out`, which is emptied before.

### Cloth.outlines

```blood
pub fn Cloth.outlines(
    cloth: Cloth,
    visit: Line -> (),
    colour: rubra.core.Colour = rubra.core.Colour { r: 220, g: 220, b: 160, a: 255 },
)
```

Shows its threads as lines, for whoever looks for what is wrong.

### Cloth.step

```blood
pub fn Cloth.step(
    mut cloth: Cloth,
    world: World,
    seconds: f32,
    filter: Filter = Filter.PROP,
) requires seconds > 0.0 && cloth.small_steps > 0 && cloth.thickness > 0.0
```

Moves it on by `seconds`. It lies on the bodies of `world` where those are now, so call it right after the
step of the world. It lies on whatever is on one of the layers that `filter` meets, but not on its own
team.

```blood
world.step(1.0 / 60.0)
flag.step(world, 1.0 / 60.0)
```

## Bend

```blood
@derive(Copy)
pub enum Bend {
    /// Not at all.
    Stiff
    /// Around a line, such as a knee.
    Hinge { along: math.Vec3, least: f32, most: f32 }
    /// It leans away from a line to every side and turns around itself, such as an arm in its shoulder.
    /// Around `across` it leans by up to `leans.x`, and around what is across both by up to `leans.y`.
    Shoulder { along: math.Vec3, across: math.Vec3, leans: math.Vec2, turns: f32 }
}
```

How a limb moves against the one that it hangs on. All angles are 0 as somebody stands at rest.

## Limb

```blood
pub struct Limb {
    pub name: str
    pub shape: Shape
    /// Kilograms.
    pub mass: f32
    /// Where the shape has 0, and how it is turned, at rest.
    pub position: math.Vec3
    pub rotation: math.Quat = math.Quat.IDENTITY
    /// The number of the limb that it hangs on, which comes before it. The first one hangs on nothing.
    pub on: Option<u64> = .None
    /// Where the two are joined at rest.
    pub joint: math.Vec3 = math.Vec3.ZERO
    pub bend: Bend = .Stiff
}
```

A part of somebody, such as a forearm.

## Limbs

```blood
pub struct Limbs { priv all: Vec<Limb> }
```

All limbs of somebody.

### Limbs.new

```blood
pub fn Limbs.new(all: Vec<Limb>) -> Option<Limbs>
```

These limbs, when they can be: the first hangs on nothing and each other one on one before it, and all
have a size and a mass.

### Limbs.person

```blood
pub fn Limbs.person(height: f32 = 1.8, mass: f32 = 75.0) -> Limbs requires height > 0.1 && mass > 0.0
```

Ten limbs of somebody who stands upright, looks towards `z` and lets the arms hang: `torso`, `head`, and
left and right `upper_arm`, `lower_arm`, `thigh` and `shin`. Hands and feet belong to the last of each.

### Limbs.len

```blood
pub fn Limbs.len(limbs: Limbs) -> u64
```

How many there are.

### Limbs.limb

```blood
pub fn Limbs.limb(limbs: Limbs, i: u64) -> view Limb from { limbs } requires i < limbs.len()
```

One of them, to read.

### Limbs.find

```blood
pub fn Limbs.find(
    limbs: Limbs,
    name: str,
) -> Option<u64>
```

The number of the limb with this name.

### Limbs.at_rest

```blood
pub fn Limbs.at_rest(limbs: Limbs, place: rubra.core.Placing) -> Vec<rubra.core.Placing>
```

Where each limb is while somebody stands at rest at a place. How large the place is does not count.

### Limbs.cast

```blood
pub fn Limbs.cast(
    limbs: Limbs,
    places: [rubra.core.Placing],
    from: math.Vec3,
    direction: math.Vec3,
    far: f32 = FAR,
) -> Option<LimbHit> requires places.len() == limbs.len()
```

The first limb that a ray from `from` in `direction` meets within `far` metres, while they are at
`places`. None of them has to be in a world for that, so they cost nothing while nobody shoots.

```blood
if limbs.cast(places, muzzle, forward, 200.0) is .Some(hit) && hit.limb == head { points += 100 }
```

## LimbHit

```blood
@derive(Copy)
pub struct LimbHit { pub limb: u64, pub distance: f32, pub at: math.Vec3, pub normal: math.Vec3 }
```

Which limb a ray met, and where.

## Ragdoll

```blood
pub struct Ragdoll {
    /// The entity of each limb, in the order of `Limbs`.
    pub entities: Vec<rubra.core.Entity>
}
```

The limbs of somebody as bodies of a world.

### Ragdoll.new

```blood
pub fn Ragdoll.new(
    mut world: World,
    mut entities: rubra.core.Entities,
    limbs: Limbs,
    places: [rubra.core.Placing],
    filter: Filter = Filter.PROP,
) -> Ragdoll requires places.len() == limbs.len()
```

Puts limbs into a world, each at its place. They go through each other, and at first they follow, see
`follow`.

```blood
let doll = rubra.physics.Ragdoll.new(mut world, mut entities, limbs, places)
doll.fall(mut world)
```

### Ragdoll.remove

```blood
pub fn Ragdoll.remove(mut doll: Ragdoll, mut world: World, mut entities: rubra.core.Entities)
```

Takes all limbs out of the world, and gives their entities back.

### Ragdoll.follow

```blood
pub fn Ragdoll.follow(
    mut doll: Ragdoll,
    mut world: World,
    places: [rubra.core.Placing],
    seconds: f32,
) requires seconds > 0.0 && places.len() == doll.entities.len()
```

Brings the limbs to these places with the next step of `seconds`, and lets them push aside what is loose.
Call it before each step. While they get up they come closer to the places from step to step, and while
they fall nothing happens.

### Ragdoll.fall

```blood
pub fn Ragdoll.fall(mut doll: Ragdoll, mut world: World)
```

Lets go of the limbs, with the speed that they have. They hang on each other by their joints.

### Ragdoll.knock

```blood
pub fn Ragdoll.knock(
    mut doll: Ragdoll,
    mut world: World,
    limb: u64,
    push: math.Vec3,
    at: math.Vec3,
) requires limb < doll.entities.len()
```

Lets somebody fall as something hits one of their limbs with `push` newton seconds at a place.

### Ragdoll.rise

```blood
pub fn Ragdoll.rise(mut doll: Ragdoll, mut world: World, seconds: f32 = 0.6) requires seconds > 0.0
```

Lets somebody who lies there come back into a movement within `seconds`. Go on calling `follow` for that.

### Ragdoll.is_falling

```blood
pub fn Ragdoll.is_falling(doll: Ragdoll) -> bool
```

Whether nothing holds the limbs but their joints.

### Ragdoll.is_rising

```blood
pub fn Ragdoll.is_rising(doll: Ragdoll) -> bool
```

Whether somebody is on the way back into a movement.

### Ragdoll.places

```blood
pub fn Ragdoll.places(doll: Ragdoll, world: World, mut out: Vec<rubra.core.Placing>)
```

Where each limb is after the last step, into `out`, which is emptied before.

### Ragdoll.limb_of

```blood
pub fn Ragdoll.limb_of(doll: Ragdoll, entity: rubra.core.Entity) -> Option<u64>
```

Which limb an entity is, such as that of a `Hit`.

## Wheel

```blood
@derive(Copy)
pub struct Wheel {
    /// The middle of the wheel when its spring is pressed together as far as it goes.
    pub at: math.Vec3
    pub radius: f32 = 0.35
    pub width: f32 = 0.25
    /// How far the spring lets it down from there.
    pub travel: f32 = 0.25
    /// How often the vehicle bobs on its springs in a second, and how much of that is lost: at 1 it does not
    /// swing on.
    pub hertz: f32 = 2.2
    pub damping: f32 = 0.55
    /// How far it turns with the steering, as a part of `Vehicle.most_steer`. Below 0 it turns the other way,
    /// as rear wheels do that steer as well.
    pub steers: f32 = 0.0
    /// Its part of the motor's pull, and of the brakes. The hand brake only works on some.
    pub drives: f32 = 0.0
    pub brakes: f32 = 1.0
    pub has_hand_brake: bool = false
    /// How well the tyre holds, beside the friction of the ground: 1 is a road car.
    pub grip: f32 = 1.0
}
```

A wheel, as seen from the body of its vehicle.

## Rolling

```blood
@derive(Copy)
pub struct Rolling {
    /// What it stands on, if it does.
    pub ground: Option<rubra.core.Entity> = .None
    pub material: Material = Material.PLAIN
    /// Where it touches the ground, and the way out of that.
    pub at: math.Vec3 = math.Vec3.ZERO
    pub normal: math.Vec3 = math.Vec3.Y
    /// How far the spring lets it down now.
    pub down: f32 = 0.0
    /// Newtons with which it stands on the ground.
    pub load: f32 = 0.0
    /// Radians, for a picture: how it is steered, and how far it has turned.
    pub steer: f32 = 0.0
    pub turned: f32 = 0.0
    /// Radians per second. Faster than the ground goes by when it spins, and slower when it is locked.
    pub spin: f32 = 0.0
    /// How fast the tyre slides over the ground, in metres per second. For marks, smoke and squealing.
    pub slip: f32 = 0.0
}
```

What a wheel does since the last `drive`.

## Vehicle

```blood
pub struct Vehicle {
    /// Forwards up to 1, and backwards down to -1.
    pub gas: f32 = 0.0
    /// From 0 to 1.
    pub brake: f32 = 0.0
    pub hand_brake: f32 = 0.0
    /// From -1 for right to 1 for left.
    pub steer: f32 = 0.0

    pub wheels: Vec<Wheel>
    /// What each wheel does now, in the same order.
    pub rolling: Vec<Rolling>
    /// The most that the motor pulls with, in newtons, and its power in watts, which counts when it is fast.
    pub pull: f32 = 9000.0
    pub power: f32 = 110_000.0
    /// The most that all brakes together hold with, in newtons, and what rolls out without gas.
    pub stops: f32 = 10_000.0
    pub drag: f32 = 200.0
    /// How far the front wheels turn when it stands, in radians, and at `fast` metres per second and more.
    pub most_steer: f32 = 0.6
    pub fast_steer: f32 = 0.12
    pub fast: f32 = 40.0
    /// How fast they get there, in radians per second.
    pub steer_speed: f32 = 2.5
    /// How much it leans in curves, from 0 for not at all to 1 for as much as it really would.
    pub roll: f32 = 0.4
    /// For what has wheels in one line: how strongly it keeps upright, in newton metres for each radian. It
    /// leans into curves then.
    pub balance: f32 = 0.0
}
```

Something on wheels. Set `gas`, `brake`, `hand_brake` and `steer` as somebody drives, and call `drive`
before each step of the world.

### Vehicle.new

```blood
pub fn Vehicle.new(wheels: Vec<Wheel>) -> Vehicle
```

A vehicle with these wheels.

### Vehicle.car

```blood
pub fn Vehicle.car(half: math.Vec3, radius: f32 = 0.35) -> Vehicle requires half.x > 0.0 && half.y > 0.0

&& half.z > 0.0 && radius > 0.0
```

A car whose body is a box with half of this size. The front wheels steer, and the rear ones drive.

```blood
let half = math.Vec3.new(0.9, 0.35, 2.1)
world.add(car, rubra.physics.Body.loose(.Box(half), place, 1.0).with_mass(1200.0))
let vehicle = rubra.physics.Vehicle.car(half)
```

### Vehicle.drive

```blood
pub fn Vehicle.drive(
    mut car: Vehicle,
    mut world: World,
    entity: rubra.core.Entity,
    seconds: f32,
) -> bool requires seconds > 0.0 && car.rolling.len() == car.wheels.len()
```

Lets a vehicle drive during the next step of `seconds`. `entity` is its loose body. Call it before each
step. Returns whether there is such a body.

### Vehicle.speed

```blood
pub fn Vehicle.speed(car: Vehicle, body: Body) -> f32
```

How fast it goes the way it looks, in metres per second. Below 0 it goes backwards.

### Vehicle.placing

```blood
pub fn Vehicle.placing(
    car: Vehicle,
    wheel: u64,
    body: Body,
) -> rubra.core.Placing requires wheel < car.wheels.len()
```

Where a wheel is, how it is steered and how far it has turned, to draw it with its axle along `x`.

## MOST_HULL_CORNERS

```blood
pub const MOST_HULL_CORNERS: u64 = 64
```

How many corners a hull has at most. Of more points those are kept that make the largest hull.

## Hull

```blood
pub struct Hull { priv made: Box<Making> }
```

A shape with flat sides and no dents, as a cloth pulled tight around some points makes it.

### Hull.around

```blood
pub fn Hull.around(points: Vec<math.Vec3>) -> Option<Hull>
```

The hull around these points, such as the corners of a mesh. There is none when they all lie in a plane.

```blood
let stone = rubra.physics.Hull.around(mesh_points) ?? rubra.physics.Hull.octahedron(0.5)
```

### Hull.wedge

```blood
pub fn Hull.wedge(half: math.Vec3) -> Hull requires half.x > 0.0 && half.y > 0.0 && half.z > 0.0
```

A ramp as large as a box with half of these sizes. It rises towards `-z`, where it is as high as that box.

### Hull.prism

```blood
pub fn Hull.prism(
    count: u64,
    radius: f32,
    half: f32,
) -> Hull requires count >= 3 && radius > 0.0 && half > 0.0
```

A pillar with `count` equal sides, that reaches `half` up and down. Its corners are `radius` from `y`.

### Hull.octahedron

```blood
pub fn Hull.octahedron(radius: f32) -> Hull requires radius > 0.0
```

Eight equal triangles, with corners that are `radius` from the middle.

### Hull.len

```blood
pub fn Hull.len(hull: Hull) -> u64
```

How many corners it has.

### Hull.corner

```blood
pub fn Hull.corner(hull: Hull, i: u64) -> math.Vec3 requires i < hull.len()
```

A corner, as the points were given.

### Hull.sides

```blood
pub fn Hull.sides(hull: Hull) -> u64
```

How many flat sides it has. Triangles that lie in a plane are one.

### Hull.each_side

```blood
pub fn Hull.each_side(hull: Hull, visit: (math.Vec3, Vec<math.Vec3>) -> ())
```

Shows each side: its way out, and its corners against the clock as seen from outside. For a mesh of it.

### Hull.holds

```blood
pub fn Hull.holds(hull: Hull, point: math.Vec3) -> bool
```

Whether a point is inside, or on a side.

## Shape

```blood
@derive(Eq)
pub enum Shape {
    /// With this radius.
    Ball(f32)
    /// With half of the size along each side.
    Box(math.Vec3)
    /// A line along `y` that reaches `half` up and down, with `radius` around it.
    Capsule { half: f32, radius: f32 }
    /// A can that stands along `y` and reaches `half` up and down.
    Cylinder { half: f32, radius: f32 }
    /// As a capsule, with one radius at its top and another one at its bottom, such as an arm or a leg.
    Tapered { half: f32, top: f32, bottom: f32 }
    /// With flat sides and no dents. See `Hull.around`.
    Hull(Hull)
    /// Several shapes that stay together, such as the head and the handle of a hammer.
    Compound(Vec<Part>)
    /// Land and walls made of triangles or heights. Only what does not fall can have it. See `Body.ground`.
    Ground(Ground)
}
```

A shape around the place of its body.

### Shape.is_solid

```blood
pub fn Shape.is_solid(shape: Shape) -> bool
```

Whether each part has a size, so that it can fall and be pushed. Each side is at least a millimetre long.

### Shape.reach

```blood
pub fn Shape.reach(shape: Shape) -> f32
```

From the place of the body to the point that is furthest from it.

### Shape.volume

```blood
pub fn Shape.volume(shape: Shape) -> f32
```

Cubic metres. In a compound a part counts as often as it is denser than others.

### Shape.middle

```blood
pub fn Shape.middle(shape: Shape) -> math.Vec3
```

The point around which it turns when it flies freely, as the body sees it. For balls, boxes, capsules and
cylinders that is the place of the body.

### Shape.axes

```blood
pub fn Shape.axes(shape: Shape) -> math.Quat
```

How the axes are turned around which it spins without wobbling. Only those of hulls and compounds may lie
askew in the body.

### Shape.inertia

```blood
pub fn Shape.inertia(shape: Shape, mass: f32) -> math.Vec3
```

How hard it is to turn around each of its `axes`, with `mass` spread evenly.

### Shape.bounds

```blood
pub fn Shape.bounds(shape: Shape, position: math.Vec3, rotation: math.Quat) -> math.Aabb
```

The box around a shape that is turned and placed.

## Part

```blood
@derive(Eq)
pub struct Part {
    pub shape: Shape
    pub position: math.Vec3 = math.Vec3.ZERO
    pub rotation: math.Quat = math.Quat.IDENTITY
    /// How dense it is beside the other parts: a head of 10 on a handle of 1 is ten times as heavy for its
    /// size.
    pub density: f32 = 1.0
    /// What it is made of, when that is something else than its body.
    pub material: Option<Material> = .None
}
```

One of the shapes of a compound. It may be a compound itself, and is no ground.

## BadSnapshot

```blood
pub struct BadSnapshot { pub why: str }
```

Why bytes are no world.

## MOST_SURFACES

```blood
pub const MOST_SURFACES: u64 = 65535
```

How many kinds of surface there can be.

## Material

```blood
@derive(Copy, Eq, Hash, Show)
pub struct Material { pub number: u16 }
```

Which surface something has, as a number in a list of `Surfaces`.

### Material.PLAIN

```blood
pub const Material.PLAIN: Material = Material { number: 0 }
```

Whatever says nothing else.

### Material.CONCRETE

```blood
pub const Material.CONCRETE: Material = Material { number: 1 }
```

Rough and heavy.

### Material.METAL

```blood
pub const Material.METAL: Material = Material { number: 2 }
```

Smooth and very heavy, such as steel.

### Material.WOOD

```blood
pub const Material.WOOD: Material = Material { number: 3 }
```

Lighter than water.

### Material.DIRT

```blood
pub const Material.DIRT: Material = Material { number: 4 }
```

Swallows most of a hit.

### Material.GRASS

```blood
pub const Material.GRASS: Material = Material { number: 5 }
```

The same, and softer.

### Material.GLASS

```blood
pub const Material.GLASS: Material = Material { number: 6 }
```

Smooth, and breaks.

### Material.FLESH

```blood
pub const Material.FLESH: Material = Material { number: 7 }
```

People and animals.

### Material.WATER

```blood
pub const Material.WATER: Material = Material { number: 8 }
```

Slows down whoever is in it.

### Material.ICE

```blood
pub const Material.ICE: Material = Material { number: 9 }
```

Hardly holds anybody.

### Material.LEAVES

```blood
pub const Material.LEAVES: Material = Material { number: 10 }
```

Leaves and bushes.

### Material.RUBBER

```blood
pub const Material.RUBBER: Material = Material { number: 11 }
```

Holds well and bounces.

## Surface

```blood
@derive(Copy)
pub struct Surface {
    /// How well it holds, from 0 upwards. Two surfaces hold as well as the geometric mean of both.
    pub friction: f32 = 0.5
    /// How much of its speed something keeps that hits it, from 0 to 1. Of two surfaces the higher counts.
    pub bounce: f32 = 0.0
    /// Kilograms per cubic metre.
    pub density: f32 = 1000.0
    /// How much it slows down what is inside of it, per second.
    pub drag: f32 = 0.0
    /// How easily a shot goes through, from 0 to 1.
    pub softness: f32 = 0.0
    pub is_climbable: bool = false
    pub is_slippery: bool = false
    pub is_liquid: bool = false
    pub is_breakable: bool = false
    /// Whether shots leave marks on it.
    pub keeps_marks: bool = true
    /// Whether it is drawn at all.
    pub is_drawn: bool = true
    pub hit_sound: u16 = 0
    pub scrape_sound: u16 = 0
    pub step_sound: u16 = 0
    pub mark: u16 = 0
    /// What a shot or a hit leaves on it looks like, for `rubra.draw.Marks`.
    pub mark_colour: rubra.core.Colour = rubra.core.Colour { r: 40, g: 38, b: 36, a: 200 }
    pub dust: u16 = 0
}
```

How a material behaves. The numbers at the end belong to the game: which sound, which mark, which dust.

## Surfaces

```blood
pub struct Surfaces { priv all: Vec<Surface> }
```

Every kind of surface in a game. It begins with twelve.

### Surfaces.new

```blood
pub fn Surfaces.new() -> Surfaces
```

The twelve usual materials, each with its own number for sounds, marks and dust.

### Surfaces.len

```blood
pub fn Surfaces.len(surfaces: Surfaces) -> u64
```

How many there are.

### Surfaces.add

```blood
pub fn Surfaces.add(mut surfaces: Surfaces, surface: Surface) -> Material requires is_sound(surface)
```

Adds a kind of the game's own, and returns its number.

### Surfaces.of

```blood
pub fn Surfaces.of(surfaces: Surfaces, material: Material) -> Surface
```

How a material behaves. One that nobody added behaves like `PLAIN`.

### Surfaces.set

```blood
pub fn Surfaces.set(
    mut surfaces: Surfaces,
    material: Material,
    surface: Surface,
) requires is_sound(surface)
```

Changes a kind for everything that is made of it from now on.
