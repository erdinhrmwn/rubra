# rubra.physics2d

Everything that a game can use. How to use it is on [its page](../../packages/physics2d/index.md).


## Visit

```blood
@derive(Copy, Eq, Hash, Show)
pub struct Visit { pub area: rubra.core.Entity, pub guest: rubra.core.Entity }
```

Somebody in an area.

## World

```blood
pub struct World {
    /// Metres per second, each second. `y` grows down, so things fall towards it. May be changed at any time.
    pub gravity: math.Vec2
    /// The materials of this world.
    pub surfaces: Surfaces
    /// Whether what has come to rest is left alone, which saves most of the work. Turn it off where slow
    /// things should drift on for ever.
    pub may_sleep: bool
    /// For how long it has to lie still before that.
    pub seconds_to_sleep: f32
    /// Slower than this, two bodies only touch and do not hit each other. See `hits`.
    pub hit_speed: f32
    /// Smaller steps in each step. More of them make stacks and joints stiffer, and take longer.
    pub small_steps: u64
    /// How stiff contacts are, as how often they would swing in a second, and how strongly that is damped.
    /// With this much damping they creep back and never swing. Softer ones give way more under a load, and
    /// stiffer ones than usual need more small steps to be steady.
    pub contact_hertz: f32
    pub contact_damping: f32
    /// Contacts are found so far ahead, before two touch. Further takes longer, and nearer lets slow things
    /// sink in for a moment. What is fast is looked for further ahead by itself.
    pub look_ahead: f32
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
    /// Joints that had to hold too much in the last step, and are gone.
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
pub fn World.push(mut world: World, entity: rubra.core.Entity, impulse: math.Vec2) -> bool
```

Pushes a loose body once, with `impulse` in newton seconds, in its middle. Returns whether there is one.

### World.push_at

```blood
pub fn World.push_at(
    mut world: World,
    entity: rubra.core.Entity,
    impulse: math.Vec2,
    at: math.Vec2,
) -> bool
```

The same at the place `at` in the world. Off its middle that also makes it spin.

### World.turn

```blood
pub fn World.turn(mut world: World, entity: rubra.core.Entity, impulse: f32) -> bool
```

Turns a loose body once, with `impulse` in newton metre seconds. Above 0 that is from `x` towards `y`.

### World.pull

```blood
pub fn World.pull(mut world: World, entity: rubra.core.Entity, force: math.Vec2) -> bool
```

Pulls a loose body during the next step, with `force` in newtons, in its middle. For a rocket that burns
on call it before every step.

### World.pull_at

```blood
pub fn World.pull_at(
    mut world: World,
    entity: rubra.core.Entity,
    force: math.Vec2,
    at: math.Vec2,
) -> bool
```

The same at the place `at` in the world.

### World.twist

```blood
pub fn World.twist(mut world: World, entity: rubra.core.Entity, torque: f32) -> bool
```

Twists a loose body during the next step, with `torque` in newton metres.

### World.join

```blood
pub fn World.join(mut world: World, entity: rubra.core.Entity, joint: Joint) -> bool
```

Puts a joint into the world that belongs to `entity`, in place of the one that it had. Returns whether
both of its bodies are there.

```blood
world.join(pin, rubra.physics2d.Joint.hinge(wall, door, math.Vec2.new(2.0, -1.0)))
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
pub fn World.edit_joint(mut world: World, entity: rubra.core.Entity, change: (mut Joint) -> ()) -> bool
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

### World.raycast

```blood
pub fn World.raycast(
    world: World,
    from: math.Vec2,
    direction: math.Vec2,
    far: f32 = FAR,
    search: Search = Search {},
) -> Option<Hit>
```

The first thing that a ray from `from` in `direction` hits within `far` metres.

```blood
let shot = world.raycast(muzzle, forward, 200.0, rubra.physics2d.Search.SHOT)
```

### World.raycast_all

```blood
pub fn World.raycast_all(
    world: World,
    mut hits: Vec<Hit>,
    from: math.Vec2,
    direction: math.Vec2,
    far: f32 = FAR,
    search: Search = Search {},
)
```

Everything that a ray hits, the nearest first, into `hits`, which is emptied before. Each body is in it
once, where the ray hits it first.

### World.slide

```blood
pub fn World.slide(
    world: World,
    shape: Shape,
    from: math.Vec2,
    angle: f32,
    velocity: math.Vec2,
    seconds: f32,
    how: Moving = Moving {},
) -> Moved
```

Moves a shape for some seconds, and does the same with everything that it meets.

```blood
let now = world.slide(shape, position, 0.0, velocity, seconds)
```

### World.slide_with

```blood
pub fn World.slide_with(
    world: World,
    mut met: Vec<Met>,
    shape: Shape,
    from: math.Vec2,
    angle: f32,
    velocity: math.Vec2,
    seconds: f32,
    answer: Hit -> Answer,
    how: Moving = Moving {},
) -> Moved
```

The same, and asks about each thing that it meets what to do. `met` is emptied before, and then has all
that it met in the order in which it did.

### World.in_box

```blood
pub fn World.in_box(
    world: World,
    area: rubra.core.Rect,
    visit: rubra.core.Entity -> (),
    search: Search = Search {},
)
```

Shows everyone of whom a piece touches a rectangle with its own, which is quick and a little generous.

### World.in_shape

```blood
pub fn World.in_shape(
    world: World,
    shape: Shape,
    position: math.Vec2,
    angle: f32,
    visit: Overlap -> (),
    search: Search = Search {},
)
```

Shows everyone who overlaps a shape at `position`, with the way out and how deep it is.

### World.around

```blood
pub fn World.around(
    world: World,
    middle: math.Vec2,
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
    point: math.Vec2,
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
    position: math.Vec2,
    angle: f32,
    far: f32,
    search: Search = Search {},
) -> Option<Nearest>
```

The place on any body that is nearest to a shape that stands at `position`, within `far` metres.

### World.contents

```blood
pub fn World.contents(
    world: World,
    point: math.Vec2,
    search: Search = Search { sees_ghosts: true },
) -> u32
```

What is at a point, as the layers of everything there together: 0 for air, `WATER` in water, and so on.

```blood
let swims = world.contents(eyes) & rubra.physics2d.WATER != 0
```

### World.sweep

```blood
pub fn World.sweep(
    world: World,
    shape: Shape,
    from: math.Vec2,
    angle: f32,
    direction: math.Vec2,
    far: f32,
    search: Search = Search {},
) -> Option<Hit>
```

The first thing that a shape hits when it is moved from `from` in `direction`, within `far` metres. The
distance is how far it gets. One that overlaps something from the start gets nowhere, unless it goes out.

### World.sweep_all

```blood
pub fn World.sweep_all(
    world: World,
    mut hits: Vec<Hit>,
    shape: Shape,
    from: math.Vec2,
    angle: f32,
    direction: math.Vec2,
    far: f32,
    search: Search = Search {},
)
```

Everything that a shape hits when it is moved like that and goes through it all, the nearest first, into
`hits`, which is emptied before. Each body is in it once.

### World.outlines

```blood
pub fn World.outlines(world: World, visit: Outline -> (), looks: Looks = Looks {})
```

Shows the world as lines and circles.

```blood
world.outlines({ outline => draw(outline) })
```

### World.send

```blood
pub fn World.send(
    mut world: World,
    entity: rubra.core.Entity,
    move stops: Vec<math.Vec2>,
    how: Travel = Travel {},
) -> bool requires is_travel(how)
```

Sends a driven body from stop to stop, whatever is in its way. It begins where it is. Returns whether
there is such a body.

```blood
world.send(lift, [low, high].to_vec(), rubra.physics2d.Travel { speed: 2.0, repeats: .ToAndFro })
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

### World.drop

```blood
pub fn World.drop(
    mut world: World,
    entity: rubra.core.Entity,
    seconds: f32 = SECONDS_TO_DROP,
) -> bool requires seconds > 0.0
```

Lets a body fall through the platforms that it stands on, and through all others that it meets within
`seconds`, or a quarter of one. Once it is on its way through one it falls out below. Returns whether
there is such a body.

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
pub fn World.wake_in(mut world: World, area: rubra.core.Rect)
```

Wakes everything that touches a rectangle, such as around an explosion.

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

### World.step

```blood
pub fn World.step(mut world: World, seconds: f32) requires seconds > 0.0
```

Moves everything on by `seconds`, best the same each time and no more than 1/30.

### World.gap

```blood
pub fn World.gap(world: World, one: rubra.core.Entity, other: rubra.core.Entity) -> Option<Gap>
```

How far two bodies are apart, or nothing when one of them has no body.

### World.new

```blood
pub fn World.new(metre: f32 = 1.0) -> World requires metre > 0.0
```

A world without bodies, where things fall as on Earth. `metre` is how many units a metre has. For a game
that counts in dots it is about half as many as a figure is high, and then all lengths and speeds are in
dots.

### World.metre

```blood
pub fn World.metre(world: World) -> f32
```

How many units a metre has.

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
pub fn World.add(mut world: World, entity: rubra.core.Entity, body: Body)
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
world.edit(ball, { mut b => b.velocity.y = -5.0 })
```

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
    pub turn: bool = false
}
```

Directions in which a body cannot be moved, and whether it cannot be turned.

### Locks.UPRIGHT

```blood
pub const Locks.UPRIGHT: Locks = Locks { turn: true }
```

It never falls over, whatever pushes it. For figures that walk.

## Body

```blood
pub struct Body {
    pub kind: Kind
    pub shape: Shape
    pub position: math.Vec2
    /// From `x` towards `y`. After a step it is from -π to π.
    pub angle: f32 = 0.0
    /// Metres per second, of the point around which it turns. See `Body.middle`.
    pub velocity: math.Vec2 = math.Vec2.ZERO
    /// Radians per second.
    pub spin: f32 = 0.0
    /// Kilograms. Only what is loose has a mass that counts.
    pub mass: f32 = 0.0
    /// How hard it is to turn. `Shape.inertia` works it out.
    pub inertia: f32 = 0.0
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
    /// Whether it may be left alone when it has come to rest, together with all that it touches.
    pub may_sleep: bool = true
    /// Whatever the game wants to find again when it meets this body.
    pub tag: u64 = 0
}
```

A solid thing. Make one with `fixed`, `driven`, `loose` or `area`, and change what should be different:

```blood
Body { bounce: 0.6, ..rubra.physics2d.Body.loose(.Ball(0.5), math.Vec2.NEG_Y, 300.0) }
```

### Body.fixed

```blood
pub fn Body.fixed(move shape: Shape, position: math.Vec2) -> Body
```

Something that nothing can push, such as the ground.

### Body.driven

```blood
pub fn Body.driven(
    move shape: Shape,
    position: math.Vec2,
    velocity: math.Vec2 = math.Vec2.ZERO,
) -> Body
```

Something that goes its way with `velocity`, such as a lift. See also `World.send`.

### Body.loose

```blood
pub fn Body.loose(
    move shape: Shape,
    position: math.Vec2,
    density: f32,
) -> Body requires density > 0.0
```

Something that falls and can be pushed. `density` is in kilograms per square metre: 1,000 is water that is
a metre deep.

### Body.ground

```blood
pub fn Body.ground(move chain: Chain, position: math.Vec2 = math.Vec2.ZERO) -> Body
```

Ground made of lines. See `Chain`.

```blood
let hills = rubra.physics2d.Body.ground(.open([left, top, right].to_vec()))
```

### Body.platform

```blood
pub fn Body.platform(half: math.Vec2, position: math.Vec2) -> Body
```

A floor to jump up through and stand on, with half of its size along each side. `World.drop` lets somebody
down.

### Body.area

```blood
pub fn Body.area(move shape: Shape, position: math.Vec2) -> Body
```

A place that everything goes through, and that notices who does. It tells about what is loose or driven,
on layers that it meets.

### Body.water

```blood
pub fn Body.water(move shape: Shape, position: math.Vec2) -> Body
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
pub fn Body.middle(body: Body) -> math.Vec2
```

The point in the world around which it turns. What is loose turns around the middle of its mass, and all
else around its place.

### Body.velocity_at

```blood
pub fn Body.velocity_at(body: Body, at: math.Vec2) -> math.Vec2
```

How fast a point of the body moves that is at `at` in the world.

### Body.to_world

```blood
pub fn Body.to_world(body: Body, point: math.Vec2) -> math.Vec2
```

The place in the world of a point as the body sees it.

### Body.to_body

```blood
pub fn Body.to_body(body: Body, at: math.Vec2) -> math.Vec2
```

The place in the world as the body sees it.

### Body.bounds

```blood
pub fn Body.bounds(body: Body) -> rubra.core.Rect
```

The rectangle around it.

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
    pub at: math.Vec2
    /// The way from `a` to `b`.
    pub normal: math.Vec2
    /// How fast they came together, in metres per second.
    pub speed: f32
    /// How hard they pushed in that step, in newton seconds.
    pub push: f32
    /// What each is made of at that place, for sounds, marks and dust.
    pub material_a: Material
    pub material_b: Material
    /// Which piece of each it was, from 0: a part of a compound, or a line of a chain.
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
    pub at: math.Vec2
    /// The way from `a` to `b`.
    pub normal: math.Vec2
    /// How far they are apart there, below 0 when they overlap.
    pub gap: f32
    /// How hard they push, in newton seconds for each step.
    pub push: f32
    /// How hard friction holds both of their spots together, in newton seconds for each step.
    pub rub: f32
    /// Which piece of each it is, from 0: a part of a compound, or a line of a chain.
    pub part_a: u32
    pub part_b: u32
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
    /// Pairs of pieces that touch.
    pub touching: u64
    /// Points at which they do.
    pub contacts: u64
    /// Pairs that are near enough to be looked at.
    pub near: u64
    /// Groups of loose bodies that touch each other, and rest and wake together.
    pub groups: u64
    /// Who is in some area, for each area.
    pub visits: u64
    pub joints: u64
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

Floors that hold only what comes from above, which is where `-y` of the body points.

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
Body { filter: rubra.physics2d.Filter.PLAYER, ..body }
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

### Filter.PLATFORM

```blood
pub const Filter.PLATFORM: Filter = Filter { layers: ONE_WAY }
```

A floor to jump up through and stand on.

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
    /// Whether a shape that is moved goes down through platforms as well.
    pub falls_through: bool = false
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
    /// The two turn around one place, such as a door.
    Hinge
    /// One goes along a line of the other and does not turn, such as a drawer.
    Slider
    /// They are as one.
    Weld
    /// One turns around a place that goes up and down on a spring, such as the wheel of a car.
    Wheel
    /// One is held or driven to a place and an angle beside the other, no harder than it is told.
    Hold
    /// They go through each other, and that is all.
    Apart
}
```

What a joint lets the two do.

## Joint

```blood
@derive(Copy)
pub struct Joint {
    pub kind: JointKind
    pub one: rubra.core.Entity
    pub other: rubra.core.Entity
    /// Where it holds the first and the second, in the world at the moment in which it is put in.
    pub at: math.Vec2 = math.Vec2.ZERO
    pub other_at: math.Vec2 = math.Vec2.ZERO
    /// The same as the bodies see it. When these are given the two above do not count.
    pub on_one: Option<math.Vec2> = .None
    pub on_other: Option<math.Vec2> = .None
    /// Which way a slider goes and a wheel gives way, as the first body sees it.
    pub along: math.Vec2 = math.Vec2.Y
    /// How long a rod, a spring or a rope is. As long as at the beginning, if it is not given.
    pub long: Option<f32> = .None
    /// How far the second is turned from the first when a weld, a slider or a hinge is at rest. As at the
    /// beginning, if it is not given.
    pub angle: Option<f32> = .None
    /// The least and the most that it may do: how far a hinge turns, how long a spring gets, and how far a
    /// slider and a wheel go along. Angles count from `angle` and
    /// are no further from it than half a turn, and ways count from where the two places are one.
    pub least: f32 = std.f32.NEG_INFINITY
    pub most: f32 = std.f32.INFINITY
    /// How fast a motor turns a hinge or a wheel or drives a slider, and how strong it is: in newton metres,
    /// or in newtons for a slider. Without strength there is none.
    pub motor_speed: f32 = 0.0
    pub motor_strength: f32 = 0.0
    /// How often it swings in a second when it gives way, and how much of that is lost: at 1 it only just
    /// does not swing over. For a spring and a wheel that is their spring, and for a hinge and a slider one
    /// that brings them back to rest. All others give way with it, and with 0 to nothing.
    pub hertz: f32 = 0.0
    pub damping: f32 = 1.0
    /// Where a hold wants the second body, as the first one sees it. The angle it wants is `angle`.
    pub place: math.Vec2 = math.Vec2.ZERO
    /// The most that a hold pulls with, in newtons, and turns with, in newton metres.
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
Joint { breaks_at: 5000.0, ..rubra.physics2d.Joint.hinge(wall, sign, place) }
```

### Joint.rod

```blood
pub fn Joint.rod(
    one: rubra.core.Entity,
    at: math.Vec2,
    other: rubra.core.Entity,
    other_at: math.Vec2,
) -> Joint
```

Keeps two places on two bodies as far apart as they are.

### Joint.spring

```blood
pub fn Joint.spring(
    one: rubra.core.Entity,
    at: math.Vec2,
    other: rubra.core.Entity,
    other_at: math.Vec2,
    hertz: f32,
    damping: f32 = 0.1,
) -> Joint requires hertz > 0.0 && damping >= 0.0
```

A spring between two places that swings `hertz` times in a second with what hangs on it.

### Joint.rope

```blood
pub fn Joint.rope(
    one: rubra.core.Entity,
    at: math.Vec2,
    other: rubra.core.Entity,
    other_at: math.Vec2,
    long: Option<f32> = .None,
) -> Joint
```

A rope between two places, which is `long` or as long as they are apart.

### Joint.hinge

```blood
pub fn Joint.hinge(one: rubra.core.Entity, other: rubra.core.Entity, at: math.Vec2) -> Joint
```

Lets two bodies turn around a place.

### Joint.slider

```blood
pub fn Joint.slider(
    one: rubra.core.Entity,
    other: rubra.core.Entity,
    at: math.Vec2,
    along: math.Vec2,
) -> Joint
```

Lets the second body go `along` a line of the first one, through its place.

### Joint.weld

```blood
pub fn Joint.weld(one: rubra.core.Entity, other: rubra.core.Entity, at: math.Vec2) -> Joint
```

Makes two bodies one, until it breaks.

### Joint.wheel

```blood
pub fn Joint.wheel(
    car: rubra.core.Entity,
    wheel: rubra.core.Entity,
    at: math.Vec2,
    hertz: f32 = 4.0,
    damping: f32 = 0.7,
) -> Joint requires hertz > 0.0 && damping >= 0.0
```

Puts a wheel on a car, with a spring that gives way along `y` of the car.

### Joint.hold

```blood
pub fn Joint.hold(
    one: rubra.core.Entity,
    other: rubra.core.Entity,
    place: math.Vec2,
    strength: f32,
    twist: f32,
) -> Joint requires strength >= 0.0 && twist >= 0.0
```

Holds or drives the second body to `place` beside the first one, with no more than `strength` newtons and
`twist` newton metres. Change `place` and `angle` with `World.edit_joint` to move it about.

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
pub struct Load { pub force: math.Vec2, pub twist: f32 }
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
    pub at: math.Vec2
    /// The way out of the surface there.
    pub normal: math.Vec2
    pub material: Material
    pub layers: u32
    pub tag: u64
    /// Which piece of the body it is, from 0: a part of a compound, or a line of a chain.
    pub part: u32
    /// Whether it began inside. Then the distance is 0. The normal of a ray looks back then, and that of a
    /// shape is the way out.
    pub is_inside: bool
}
```

What a ray hit, or a shape that was moved.

## Answer

```blood
@derive(Copy, Eq, Show)
pub enum Answer {
    /// It goes on along the surface.
    Slide
    /// It stays there.
    Stop
    /// It goes through, and only tells that it met it.
    Pass
    /// It comes back like a ball.
    Bounce
}
```

What a shape does with something that it meets.

## Moving

```blood
@derive(Copy)
pub struct Moving {
    /// Which way is up, for whoever walks. Any direction will do, and none when nothing is ground, as in a
    /// game that is seen from above.
    pub up: math.Vec2 = math.Vec2.NEG_Y
    /// Ground that is steeper than this, in radians, is a wall. 50 degrees.
    pub steepest: f32 = 0.87
    /// What it does with everything that it meets.
    pub answer: Answer = .Slide
    /// How much of its speed it keeps when it bounces, from 0 to 1.
    pub bounce: f32 = 1.0
    /// What it meets. For somebody with a body of its own leave that out with `skip`.
    pub search: Search = Search {}
}
```

How a shape is moved.

## Met

```blood
@derive(Copy)
pub struct Met {
    pub hit: Hit
    pub answer: Answer
    /// How fast the shape was when it got there.
    pub velocity: math.Vec2
}
```

Something that a shape met on its way.

## Moved

```blood
@derive(Copy)
pub struct Moved {
    pub position: math.Vec2
    /// How fast it is now, without what went into walls and the ground.
    pub velocity: math.Vec2
    /// What it stands on, if anything. The distance is how far below that is.
    pub ground: Option<Hit>
    /// Whether it is caught in something that it could not be pushed out of.
    pub is_stuck: bool
}
```

What became of a shape that was moved.

## Nearest

```blood
@derive(Copy)
pub struct Nearest {
    pub entity: rubra.core.Entity
    pub at: math.Vec2
    /// The way out of the surface there.
    pub normal: math.Vec2
    /// Below 0 when the point is inside, or when the shape overlaps the body.
    pub distance: f32
    pub material: Material
    pub layers: u32
    /// Which piece of the body it is, from 0: a part of a compound, or a line of a chain.
    pub part: u32
}
```

A place on a body that is nearest to some point or shape.

## Overlap

```blood
@derive(Copy)
pub struct Overlap {
    pub entity: rubra.core.Entity
    pub at: math.Vec2
    /// The way in which the shape would leave the body.
    pub normal: math.Vec2
    pub depth: f32
    pub material: Material
    pub layers: u32
    /// Which piece of the body it is, from 0: a part of a compound, or a line of a chain.
    pub part: u32
}
```

A body that a shape overlaps.

## Outline

```blood
@derive(Copy, Eq)
pub enum Outline {
    /// From one place to another.
    Line { from: math.Vec2, to: math.Vec2, colour: rubra.core.Colour }
    /// Around a place.
    Circle { middle: math.Vec2, radius: f32, colour: rubra.core.Colour }
}
```

Something to draw.

## Looks

```blood
@derive(Copy)
pub struct Looks {
    pub bodies: bool = true
    pub areas: bool = true
    /// Where things touch, and which way they push.
    pub contacts: bool = true
    /// Lines from the middle of a body to where a joint holds it, and from there to the other one.
    pub joints: bool = true
    /// The rectangles in which something is looked for around each piece.
    pub rooms: bool = false
    /// How fast each body is, as the way that it goes in a tenth of a second.
    pub speeds: bool = false
    pub fixed: rubra.core.Colour = rubra.core.Colour { r: 120, g: 200, b: 120, a: 255 }
    pub driven: rubra.core.Colour = rubra.core.Colour { r: 120, g: 160, b: 240, a: 255 }
    pub loose: rubra.core.Colour = rubra.core.Colour { r: 240, g: 180, b: 100, a: 255 }
    pub asleep: rubra.core.Colour = rubra.core.Colour { r: 140, g: 140, b: 140, a: 255 }
    pub area: rubra.core.Colour = rubra.core.Colour { r: 200, g: 120, b: 220, a: 255 }
    pub platform: rubra.core.Colour = rubra.core.Colour { r: 220, g: 220, b: 100, a: 255 }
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

## Build

```blood
@derive(Copy)
pub struct Build {
    /// From the soles to the top of the head, and the same while ducking.
    pub height: f32 = 1.75
    pub ducked_height: f32 = 1.0
    pub wide: f32 = 0.6
    /// How round the corners are: 0 for a box, and half of `wide` for a capsule.
    pub round: f32 = 0.05
    /// Kilograms.
    pub mass: f32 = 75.0
    /// Newtons with which loose things are pushed at most.
    pub strength: f32 = 600.0
    /// Metres per second. Only `steer` decides how fast somebody goes. This is there to be passed to it.
    pub run_speed: f32 = 6.0
    /// How fast the speed changes on the ground, in metres per second each second: towards what is wanted,
    /// and when it brakes or turns. With `INFINITY` it does so at once.
    pub grip: f32 = 50.0
    pub brake: f32 = 70.0
    /// The same in the air. With 0 as brake somebody flies on who does not steer.
    pub air_grip: f32 = 35.0
    pub air_brake: f32 = 15.0
    /// Whether they are as fast along a slope as on level ground. Else they are as fast as seen from above.
    pub is_even: bool = true
    /// Steeper ground than this does not hold, in radians. 50 degrees.
    pub steepest: f32 = 0.87
    /// What is no higher than this is run up and down without a jump.
    pub stair: f32 = 0.2
    /// Heads and feet that hit a corner by less than this are moved past it.
    pub corner: f32 = 0.15

    /// How strongly the gravity of the world pulls them. A jump feels better when it is over sooner than
    /// that of a stone.
    pub weightiness: f32 = 2.0
    /// How much more it does so on the way down, and on the way up when the button was let go.
    pub fall_weight: f32 = 1.4
    pub let_go_weight: f32 = 3.0
    /// For somebody who should float at the top of a jump: slower than `top_speed`, up or down, gravity
    /// counts `top_weight` times.
    pub top_speed: f32 = 0.0
    pub top_weight: f32 = 0.5
    /// Nobody falls faster than this.
    pub fall_speed: f32 = 18.0

    /// How high a jump comes while the button is held.
    pub jump_height: f32 = 2.2
    /// How fast it begins, when that should not follow from the height.
    pub jump_speed: Option<f32> = .None
    /// Jumps that are left in the air.
    pub air_jumps: u32 = 0
    /// Seconds after the edge of the ground, or after a wall, in which a jump still works, and seconds
    /// before them in which it is remembered.
    pub late_jump: f32 = 0.1
    pub early_jump: f32 = 0.12

    /// How fast somebody slides down a wall towards which they steer. `INFINITY` for no hold at all.
    pub wall_speed: f32 = 2.0
    /// How high a jump off a wall comes, and how fast it leads away from there. With 0 there is none.
    pub wall_jump_height: f32 = 2.0
    pub wall_jump_speed: f32 = 6.0
    /// Seconds after it in which steering back to the wall does nothing.
    pub wall_jump_seconds: f32 = 0.15

    /// Which way is up. When nothing is said that is where the gravity of the world does not pull to, so a
    /// game may turn that. Else gravity counts as strongly, towards the other way.
    pub up: Option<math.Vec2> = .None
    pub filter: Filter = Filter.PLAYER
}
```

How somebody is made. As it is, 1.75 m high, in a world that counts in metres. See `Build.scaled`.

### Build.scaled

```blood
pub fn Build.scaled(build: Build, metre: f32) -> Build requires metre > 0.0
```

The same somebody for a world with `metre` units in a metre.

```blood
let build = rubra.physics2d.Build {}.scaled(16.0)
```

### Build.body_at

```blood
pub fn Build.body_at(build: Build, feet: math.Vec2) -> Body requires is_possible(build)
```

The body of somebody who stands at `feet`.

### Build.speed_to_jump

```blood
pub fn Build.speed_to_jump(build: Build, gravity: f32) -> f32
```

How fast a jump has to begin to come as high as `jump_height` where things fall with `gravity`.

## Ground

```blood
@derive(Copy)
pub struct Ground {
    pub entity: rubra.core.Entity
    pub at: math.Vec2
    pub normal: math.Vec2
    pub material: Material
    pub tag: u64
    /// Which piece of the body it is, from 0: a part of a compound, or a line of a chain.
    pub part: u32
    /// How fast it goes along under them.
    pub velocity: math.Vec2
    /// Whether it gives way when somebody stands on it.
    pub is_loose: bool
    pub is_slippery: bool
    /// Whether `drop` leads down through it.
    pub is_platform: bool
}
```

What somebody stands on.

## Wall

```blood
@derive(Copy)
pub struct Wall {
    pub entity: rubra.core.Entity
    /// 1 when it is on the right hand of who looks at the screen with their head up, and -1 on the left.
    pub side: f32
    pub at: math.Vec2
    pub normal: math.Vec2
    pub material: Material
    pub tag: u64
    /// How fast it moves.
    pub velocity: math.Vec2
    /// Whether it is as smooth as ice, so that nobody can hold on to it.
    pub is_slippery: bool
}
```

A wall beside somebody that is upright, or nearly so.

## Bump

```blood
@derive(Copy)
pub struct Bump {
    pub hit: Hit
    /// How fast they came towards it.
    pub speed: f32
    /// Whether they were not at it a step before, such as for a sound.
    pub is_new: bool
}
```

Something that somebody ran, fell or jumped against.

## Way

```blood
@derive(Copy, Eq, Show)
pub enum Way {
    /// On the ground, also when they stand.
    Running
    /// In the air, also on the way up.
    Falling
    /// Slowly down along a wall. See `Runner.wall`.
    Hanging
    /// Down a slope that is too steep to stand on.
    Sliding
    /// With a velocity of the game's own. See `Runner.fly`.
    Flying
}
```

How somebody gets along.

## Jump

```blood
@derive(Copy, Eq, Show)
pub enum Jump {
    FromGround
    FromWall
    InAir
}
```

Where a jump began.

## Runner

```blood
@derive(Copy)
pub struct Runner {
    pub build: Build



}
```

Somebody who runs, with what they want and what came of it. It has all that is remembered about them, so
a copy of it goes with a snapshot of the world.

### Runner.new

```blood
pub fn Runner.new(build: Build) -> Runner requires is_possible(build)
```

Somebody who stands still and looks to the right.

### Runner.steer

```blood
pub fn Runner.steer(mut runner: Runner, speed: f32)
```

Goes to the right with `speed` in metres per second, or to the left below 0, until told otherwise. Right
is that of somebody whose head is up on the screen. They look there as well, unless `look` said
otherwise.

### Runner.look

```blood
pub fn Runner.look(mut runner: Runner, side: f32) requires side != 0.0
```

Looks to the right with 1 or to the left with -1 from now on, whatever way they go.

### Runner.jump

```blood
pub fn Runner.jump(mut runner: Runner)
```

Jumps: off the ground, off a wall, or in the air where the build has jumps for that. Also a moment after
they left the ground or the wall, or a moment before they get there. Call it when the button is pressed.

### Runner.end_jump

```blood
pub fn Runner.end_jump(mut runner: Runner)
```

Lets go of the button, which makes the jump lower.

### Runner.duck

```blood
pub fn Runner.duck(mut runner: Runner, wants: bool)
```

Ducks, or stands up again as soon as there is room for the head.

### Runner.drop

```blood
pub fn Runner.drop(mut runner: Runner)
```

Falls through the platform that they stand on. On other ground nothing happens.

### Runner.fly

```blood
pub fn Runner.fly(mut runner: Runner, velocity: math.Vec2)
```

Goes with just this velocity in the next step: nothing speeds up, slows down or falls. Walls still stop
them, and they slide along these. Call it before each step in which that should be so, for a dash, a
ladder, for swimming, or for a game that has rules of its own. Afterwards they go on from that velocity.

### Runner.launch

```blood
pub fn Runner.launch(mut runner: Runner, velocity: math.Vec2, seconds: f32 = 0.0)
```

Sends them off with this velocity, off the ground as well, such as from a spring or from a hit. For so
many `seconds` in the air steering does nothing.

### Runner.way

```blood
pub fn Runner.way(runner: Runner) -> Way
```

How they get along right now.

### Runner.ground

```blood
pub fn Runner.ground(runner: Runner) -> Option<Ground>
```

What they stand on, if they do.

### Runner.is_standing

```blood
pub fn Runner.is_standing(runner: Runner) -> bool
```

Whether they stand or run on something. A bump of a few hundredths of a second does not count as falling.

### Runner.landed

```blood
pub fn Runner.landed(runner: Runner) -> Option<f32>
```

How hard they came down on the ground, in metres per second, when that was in the last call of `run`.

### Runner.jumped

```blood
pub fn Runner.jumped(runner: Runner) -> Option<Jump>
```

Where they jumped from, when they did so in the last call of `run`.

### Runner.wall

```blood
pub fn Runner.wall(runner: Runner) -> Option<Wall>
```

The wall that they are at. In the air also one that they only pass, and on the ground one that they run
against. Whether they hold on to it says `way`.

### Runner.facing

```blood
pub fn Runner.facing(runner: Runner) -> f32
```

Which way they look: 1 to the right, and -1 to the left.

### Runner.velocity

```blood
pub fn Runner.velocity(runner: Runner) -> math.Vec2
```

How fast they are in the world, with what carries them.

### Runner.bumps

```blood
pub fn Runner.bumps(runner: Runner, visit: Bump -> ())
```

Shows what they ran, fell or jumped against in the last call of `run`: walls, ceilings, and loose things
ahead of them. Ground is told by `landed`.

### Runner.is_ducking

```blood
pub fn Runner.is_ducking(runner: Runner) -> bool
```

Whether they duck, also when they only have no room to get up.

### Runner.is_crushed

```blood
pub fn Runner.is_crushed(runner: Runner) -> bool
```

Whether they are caught between things that leave no room for them, such as a lift and a ceiling. They
stay where they are, and the game decides what that does to them.

### Runner.height

```blood
pub fn Runner.height(runner: Runner) -> f32
```

From the soles to the top of the head, which is less while ducking.

### Runner.feet

```blood
pub fn Runner.feet(runner: Runner, body: Body) -> math.Vec2
```

Where the soles of a runner are whose body is this one.

## run

```blood
pub fn run(
    mut runners: rubra.core.Store<Runner>,
    mut world: World,
    seconds: f32,
) requires seconds > 0.0
```

Moves everyone who runs. Call it right before each step of the world, with the same seconds.

## Chain

```blood
pub struct Chain {
    pub points: Vec<math.Vec2>
    /// Whether the last point is joined to the first one.
    pub is_closed: bool = false
    /// Whether it also stops what comes from behind.
    pub has_two_sides: bool = false
    /// Whether it holds only who comes from its front. See `World.drop`.
    pub is_one_way: bool = false
    /// What each of its lines is made of, from the first point on. Where there is none, it is what the body
    /// is made of.
    pub materials: Vec<Material> = []
}
```

Lines from point to point, for ground that does not move. A line has no inside: it stops what comes to
it, and nothing else.

Its front is on the left hand of whoever walks along the points, seen as on a screen: over a floor the
points go from left to right. A closed chain that goes round as the hands of a clock is a hill, and one
that goes the other way is a room.

### Chain.open

```blood
pub fn Chain.open(move points: Vec<math.Vec2>) -> Chain
```

Lines from the first point to the last.

### Chain.closed

```blood
pub fn Chain.closed(move points: Vec<math.Vec2>) -> Chain
```

Lines all around, from the last point back to the first.

### Chain.len

```blood
pub fn Chain.len(chain: Chain) -> u64
```

How many lines it has.

### Chain.is_sound

```blood
pub fn Chain.is_sound(chain: Chain) -> bool
```

Whether it has enough points, and none lies on the one before.

## Polygon

```blood
@derive(Copy)
pub struct Polygon { priv core: Core }
```

A shape without dents. Make one with `around`, `regular` or `rounded_box`.

### Polygon.around

```blood
pub fn Polygon.around(points: Vec<math.Vec2>, radius: f32 = 0.0) -> Option<Polygon> requires radius >= 0.0
```

The polygon that a string around all of these points makes, with `radius` around it for round edges. There
is none when they lie in one line, or when more than `MOST_CORNERS` of them are corners.

```blood
let ramp = rubra.physics2d.Polygon.around([low, right, high].to_vec())
```

### Polygon.regular

```blood
pub fn Polygon.regular(count: u64, size: f32, radius: f32 = 0.0) -> Polygon requires count >= 3
&& count <= 8 && size > 0.0 && radius >= 0.0
```

A polygon with `count` equal sides, whose corners are `size` from its middle.

### Polygon.rounded_box

```blood
pub fn Polygon.rounded_box(half: math.Vec2, radius: f32) -> Polygon requires radius >= 0.0 && radius < half.x
&& radius < half.y
```

A box with half of its size along each side, whose corners are round by `radius`.

### Polygon.len

```blood
pub fn Polygon.len(polygon: Polygon) -> u64
```

How many corners it has.

### Polygon.corner

```blood
pub fn Polygon.corner(polygon: Polygon, i: u64) -> math.Vec2 requires i < polygon.core.count
```

One of its corners, without what is round about it. They go round from `x` towards `y`, which is as the
hands of a clock do.

### Polygon.radius

```blood
pub fn Polygon.radius(polygon: Polygon) -> f32
```

How round its edges are.

## Shape

```blood
pub enum Shape {
    /// With this radius.
    Ball(f32)
    /// With half of the size along each side.
    Box(math.Vec2)
    /// A line along `y` that reaches `half` up and down, with `radius` around it.
    Capsule { half: f32, radius: f32 }
    /// Up to eight corners, and edges that may be round. See `Polygon.around`.
    Polygon(Polygon)
    /// Several shapes that stay together, such as the head and the handle of a hammer.
    Compound(Vec<Part>)
    /// Ground made of lines. Only what does not fall can have it.
    Chain(Chain)
}
```

A shape around the place of its body.

### Shape.is_solid

```blood
pub fn Shape.is_solid(shape: Shape) -> bool
```

Whether each part has a size, so that it can fall and be pushed.

### Shape.area

```blood
pub fn Shape.area(shape: Shape) -> f32
```

Square metres. In a compound a part counts as often as it is denser than others, and lines have none.

### Shape.middle

```blood
pub fn Shape.middle(shape: Shape) -> math.Vec2
```

The point around which it turns when it flies freely, as the body sees it. For balls, boxes and capsules
that is the place of the body.

### Shape.inertia

```blood
pub fn Shape.inertia(shape: Shape, mass: f32) -> f32
```

How hard it is to turn around its middle, with `mass` spread evenly.

### Shape.reach

```blood
pub fn Shape.reach(shape: Shape) -> f32
```

From the place of the body to the point that is furthest from it.

### Shape.bounds

```blood
pub fn Shape.bounds(shape: Shape, position: math.Vec2, angle: f32) -> rubra.core.Rect
```

The rectangle around a shape that is turned and placed.

### Shape.gap

```blood
pub fn Shape.gap(
    shape: Shape,
    position: math.Vec2,
    angle: f32,
    other: Shape,
    other_position: math.Vec2,
    other_angle: f32,
) -> Gap
```

How far two shapes are apart that lie anywhere, without any world. The first place, angle and shape are
for `at` of the outcome.

## Part

```blood
pub struct Part {
    pub shape: Shape
    pub position: math.Vec2 = math.Vec2.ZERO
    pub angle: f32 = 0.0
    /// How dense it is beside the other parts: a head of 10 on a handle of 1 is ten times as heavy for its
    /// size.
    pub density: f32 = 1.0
    /// What it is made of, when that is something else than its body.
    pub material: Option<Material> = .None
}
```

One of the shapes of a compound. It may be a compound itself, up to fifteen in each other.

## Tile

```blood
@derive(Copy, Eq)
pub enum Tile {
    /// Nothing does.
    Empty
    /// It is full, and made of this.
    Full(Material)
    /// A floor along its upper side, to jump up through and stand on.
    Platform(Material)
}
```

What stands on a tile of a map.

## Tiles

```blood
pub struct Tiles {
    pub wide: u64
    pub high: u64
    /// How long a side of a tile is.
    pub size: f32
    pub all: Vec<Tile>
}
```

A map of square tiles, row by row from the upper left.

### Tiles.new

```blood
pub fn Tiles.new(wide: u64, high: u64, size: f32) -> Tiles requires size > 0.0
```

A map without any tiles yet.

### Tiles.at

```blood
pub fn Tiles.at(tiles: Tiles, x: u64, y: u64) -> Tile
```

The tile at a place in the map. All around it there is nothing.

### Tiles.set

```blood
pub fn Tiles.set(mut tiles: Tiles, x: u64, y: u64, tile: Tile) requires x < tiles.wide && y < tiles.high
```

Puts another tile there. The body that was made of the map stays as it was: give it the new shape.

### Tiles.chains

```blood
pub fn Tiles.chains(tiles: Tiles) -> Vec<Chain>
```

The outlines of all tiles as chains. Its upper left corner is at 0, and each line is made of what the
tiles behind it are made of.

### Tiles.shape

```blood
pub fn Tiles.shape(tiles: Tiles) -> Option<Shape>
```

The whole map as the shape of one body, or nothing when no tile stands there.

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
    /// Kilograms per square metre, for things that are a metre deep.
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

## MOST_CORNERS

```blood
pub const MOST_CORNERS: u64 = 8
```

How many corners a polygon may have.

## Gap

```blood
@derive(Copy)
pub struct Gap {
    /// Below 0 when they overlap: how far one has to go out along `normal`.
    pub distance: f32
    /// On the first and on the second of them, in the world.
    pub at: math.Vec2
    pub other_at: math.Vec2
    /// The way from the first to the second.
    pub normal: math.Vec2
}
```

The two places at which two things are nearest to each other. When they overlap these are the ones that
are deepest in each other.
