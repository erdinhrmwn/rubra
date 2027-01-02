# rubra.nav

Everything that a game can use. How to use it is on [its page](../../pkg/nav/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Steps

```blood
@derive(Copy, Eq)
pub enum Steps {
    /// Only to the four cells beside.
    Straight
    /// Also to the four at the corners, but never past the corner of a wall.
    Slanted
}
```

How one may go from a cell to the next.

## CellFinder

```blood
pub struct CellFinder {
}
```

What a search needs. Kept and used again, so that the next search asks for no memory.

## CellFinder.new

```blood
pub fn CellFinder.new() -> CellFinder
```

A finder. It grows with the largest map that it has seen.

## CellFinder.find

```blood
pub fn CellFinder.find(
    mut finder: CellFinder,
    cells: Cells,
    from: Cell,
    to: Cell,
    steps: Steps,
    mut way: Vec<Cell>,
) -> bool
```

Puts the cells of the cheapest way into `way`, with both ends. False, and nothing in it, when there is
none.

## WALL

```blood
pub const WALL: u8 = 0
```

What a cell costs that nobody can enter.

## Cell

```blood
@derive(Copy, Eq)
pub struct Cell { pub x: u64, pub y: u64 }
```

One cell, counted from the corner of the map.

## Cells

```blood
pub struct Cells {
}
```

A rectangle of cells. Each has a cost from 1 to 255 for how hard it is to cross, or is a wall.

## Cells.new

```blood
pub fn Cells.new(wide: u64, high: u64) -> Cells
requires wide > 0 && high > 0 && wide <= MOST_CELLS && high <= MOST_CELLS / wide
```

A map of `wide` by `high` cells, all free with a cost of 1.

## Cells.wide

```blood
pub fn Cells.wide(cells: Cells) -> u64
```

How many cells it has from left to right.

## Cells.high

```blood
pub fn Cells.high(cells: Cells) -> u64
```

How many cells it has from the first row to the last.

## Cells.at

```blood
pub fn Cells.at(cells: Cells, x: u64, y: u64) -> u8
```

What it costs to cross a cell. Beyond the map is wall.

## Cells.set

```blood
pub fn Cells.set(mut cells: Cells, x: u64, y: u64, cost: u8) requires x < cells.wide && y < cells.high
```

Says what a cell costs, or that it is a `WALL`.

## Cells.is_free

```blood
pub fn Cells.is_free(cells: Cells, x: u64, y: u64) -> bool
```

Whether one can be in a cell.

## Map.coarse_way

```blood
pub fn Map.coarse_way(map: Map, from: math.Vec3, to: math.Vec3) -> Option<Vec<math.Vec3>>
```

The places through which one comes from `from` to `to` across the squares that were ever in the map,
the gates on the way, with `to` at the end. Nothing when none are known to lead there.

## Flow

```blood
pub struct Flow {
}
```

For each cell the price to the nearest goal, and which way to go on.

## Flow.build

```blood
pub fn Flow.build(
    cells: Cells,
    goals: [Cell],
    corner: math.Vec2 = math.Vec2.ZERO,
    size: f32 = 1.0,
) -> Flow requires size > 0.0 && size < std.f32.INFINITY
```

The ways over `cells` to the nearest of `goals`. In the world, the first cell begins at `corner` and each
is `size` long. Goals in a wall do not count.

## Flow.build_again

```blood
pub fn Flow.build_again(mut flow: Flow, cells: Cells, goals: [Cell])
```

The same for other goals or a changed map, in the room that the flow has.

## Flow.cost_at

```blood
pub fn Flow.cost_at(flow: Flow, cell: Cell) -> Option<f32>
```

The price from a cell to the nearest goal, where 1 is a step to the side over ground that costs 1. Nothing
when no goal can be reached from there.

## Flow.way_at

```blood
pub fn Flow.way_at(flow: Flow, place: math.Vec2) -> Option<math.Vec2>
```

Which way to go from a place in the world, smooth between the cells, with a length of 1. Zero at a goal,
and nothing where no goal can be reached from.

## Who

```blood
@derive(Copy)
pub struct Who {
    /// Half of how wide, and how tall, in metres.
    pub radius: f32 = 0.3
    pub height: f32 = 1.75
    /// What is no higher than this is walked up like a stair.
    pub stair: f32 = 0.32
    /// Steeper ground than this does not hold, in radians.
    pub steepest: f32 = 0.87
}
```

Who is to walk on a map. The words mean the same as for a walker.

## BadMap

```blood
pub struct BadMap { pub why: str }
```

Why there is no map.

## Map

```blood
pub struct Map {
}
```

Everywhere that somebody of one size can walk, on any number of storeys. A whole one is made by
`Map.of_triangles`, one that comes in parts by `Map.empty`.

## Map.of_triangles

```blood
pub fn Map.of_triangles(
    points: [math.Vec3],
    triangles: [u32],
    who: Who = Who {},
    kinds: [u8] = [],
    cell: f32 = 0.0,
) -> Map fails { BadMap }
```

The map of a world of triangles, each three numbers in `triangles` and counter-clockwise as seen from
where it is solid from outside. `kinds` has a number for each triangle, such as one for mud, and may be
left out. `cell` is how finely it is looked at, in metres; 0 takes what suits the size of who walks.

## Map.who

```blood
pub fn Map.who(map: Map) -> Who
```

For whom the map was made.

## Map.len

```blood
pub fn Map.len(map: Map) -> u64
```

How many rectangles it is made of.

## Map.is_empty

```blood
pub fn Map.is_empty(map: Map) -> bool
```

Whether there is nowhere to walk.

## Map.each_rect

```blood
pub fn Map.each_rect(map: Map, visit: ([math.Vec3; 4], u8) -> ())
```

Shows every rectangle for drawing: its four corners in order, and its kind.

## Map.set_kind

```blood
pub fn Map.set_kind(mut map: Map, area: math.Aabb, kind: u8)
```

Says what kind of ground an area is from now on.

## Map.block

```blood
pub fn Map.block(mut map: Map, area: math.Aabb)
```

Closes an area, as a shut door or a fallen tree does: nobody comes closer to it than their radius. Open it
again with `unblock` and the same area.

## Map.unblock

```blood
pub fn Map.unblock(mut map: Map, area: math.Aabb)
```

Opens what `block` closed.

## Map.height_at

```blood
pub fn Map.height_at(map: Map, place: math.Vec3) -> Option<f32>
```

How high the floor is under or over a place, the one closest to its height. Nothing where nobody can walk.

## Map.nearest

```blood
pub fn Map.nearest(map: Map, place: math.Vec3) -> Option<math.Vec3>
```

The closest place on the map. Nothing when there is nowhere to walk.

## Part

```blood
pub struct Part {
}
```

The map of one square, made by `make_part` and taken in by `Map.add_part`.

## make_part

```blood
pub fn make_part(
    square: rubra.core.Square,
    size: f32,
    points: [math.Vec3],
    triangles: [u32],
    who: Who,
    cell: f32,
    kinds: [u8] = [],
) -> Part fails { BadMap }
```

The map of one square of `size` metres, from the triangles of the square and of a margin around it, so
that the radius of who walks is kept at the sides as well. It is a plain function, which a helper can run.
`cell` is how finely it is looked at, in metres, and every part of a map has to have the same.

## Map.empty

```blood
pub fn Map.empty(who: Who, cell: f32, size: f32) -> Map requires cell > 0.0 && size >= cell
```

A map without any part, for squares of `size` metres that are looked at in cells of `cell` metres.

## Map.has_part

```blood
pub fn Map.has_part(map: Map, square: rubra.core.Square) -> bool
```

Whether the part of this square is in the map.

## Map.add_part

```blood
pub fn Map.add_part(mut map: Map, move part: Part) -> bool
```

Takes in the part of a square, in place of the one that was there, and opens the sides to those beside it.
A part for another size of squares, or other cells, is refused.

## Map.drop_part

```blood
pub fn Map.drop_part(mut map: Map, square: rubra.core.Square) -> bool
```

Lets the part of a square go. Where one got from there to the next stays known, so that ways can still be
found across it. Returns whether it was there.

## Map.square_size

```blood
pub fn Map.square_size(map: Map) -> f32
```

How wide the squares of a map in parts are, or 0 for a whole one.

## Map.revision

```blood
pub fn Map.revision(map: Map) -> u64
```

Goes up whenever a part comes or goes.

## Reach

```blood
@derive(Copy)
pub struct Reach {
    /// Where one ends up.
    pub point: math.Vec3
    /// The wall or edge that stopped one, as the direction away from it. Nothing when one got there.
    pub wall: Option<math.Vec3>
}
```

How far one gets in a straight line.

## Map.ray

```blood
pub fn Map.ray(map: Map, from: math.Vec3, to: math.Vec3) -> Option<Reach>
```

Goes from `from` straight towards `to` for as long as there is floor. Heights follow the floors, so only
where `to` is on the ground counts. Nothing when there is nowhere to walk.

## Map.slide

```blood
pub fn Map.slide(map: Map, from: math.Vec3, to: math.Vec3) -> Option<math.Vec3>
```

Like `ray`, but goes on along what is in the way, as a character does who is pushed against a wall.

## Crowd

```blood
pub struct Crowd {
}
```

Many who go to their goals over one map. It keeps the room that its searches and steps need.

## Crowd.new

```blood
pub fn Crowd.new() -> Crowd
```

Nobody is in it yet.

## Crowd.set_costs

```blood
pub fn Crowd.set_costs(mut crowd: Crowd, move costs: Costs)
```

What the kinds of ground cost for all of them.

## Crowd.add

```blood
pub fn Crowd.add(mut crowd: Crowd, place: math.Vec3, radius: f32 = 0.3, speed: f32 = 1.4) -> u64
requires radius > 0.0 && speed >= 0.0
```

Somebody at `place`, with their feet there, who walks `speed` metres a second. The number stays theirs
until they are removed.

## Crowd.remove

```blood
pub fn Crowd.remove(mut crowd: Crowd, who: u64)
```

Takes somebody out.

## Crowd.put

```blood
pub fn Crowd.put(mut crowd: Crowd, who: u64, place: math.Vec3, velocity: math.Vec2)
```

Says where somebody is and how fast they are, when something else than the crowd moves them.

## Crowd.send

```blood
pub fn Crowd.send(mut crowd: Crowd, who: u64, goal: math.Vec3)
```

Sends somebody to a place. They find their way at the next step, or, when more than 40 search at once,
one of the steps after it, and stand until then.

## Crowd.look_again

```blood
pub fn Crowd.look_again(mut crowd: Crowd, who: u64)
```

Lets somebody find their way anew at the next step, as after the map has changed.

## Crowd.stop

```blood
pub fn Crowd.stop(mut crowd: Crowd, who: u64)
```

Lets somebody stand where they are. They still make room for others.

## Crowd.place

```blood
pub fn Crowd.place(crowd: Crowd, who: u64) -> math.Vec3 requires who < crowd.people.len()
```

Where somebody is.

## Crowd.wanted

```blood
pub fn Crowd.wanted(crowd: Crowd, who: u64) -> math.Vec2 requires who < crowd.people.len()
```

How somebody moves, or wants to move when the game moves them.

## Crowd.is_there

```blood
pub fn Crowd.is_there(crowd: Crowd, who: u64) -> bool
```

Whether somebody is at their goal, or as close to it as others let them.

## Crowd.step

```blood
pub fn Crowd.step(mut crowd: Crowd, map: Map, seconds: f32)
```

Moves everybody on by `seconds`: `steer`, and then each as far as the map lets them.

## Crowd.steer

```blood
pub fn Crowd.steer(mut crowd: Crowd, map: Map, seconds: f32)
```

Works out what everybody wants to do in the next `seconds`, to be read with `wanted`. For a game that
moves them itself and tells with `put` where they got to.

## Boid

```blood
@derive(Copy, Eq)
pub struct Boid {
    pub place: math.Vec2
    pub velocity: math.Vec2 = math.Vec2.ZERO
}
```

One of a flock.

## Flock

```blood
pub struct Flock {
    /// How much each keeps away from who is closer than `room`.
    pub apart: f32 = 2.5
    /// How much each takes on the speed of its neighbours.
    pub alike: f32 = 1.0
    /// How much each goes towards the middle of its neighbours.
    pub together: f32 = 0.8
    /// How much the wish from outside counts.
    pub wish: f32 = 1.0
    /// How close is too close, in metres.
    pub room: f32 = 1.2
    /// How far one sees its neighbours.
    pub sight: f32 = 4.0
    /// How many of the nearest count.
    pub nearest: u64 = 7
    /// The top speed, and how much it can change in a second.
    pub fastest: f32 = 4.0
    pub strength: f32 = 12.0
}
```

How a flock behaves, and the room that a step needs. Change what is different in your game.

## Flock.new

```blood
pub fn Flock.new() -> Flock
```

A flock with the usual ways. Set what is different: `flock.apart = 4.0`.

## Flock.step

```blood
pub fn Flock.step(mut flock: Flock, mut boids: Vec<Boid>, seconds: f32, wished: math.Vec2 -> math.Vec2)
```

Moves all of them on by `seconds`. `wished` says for a place which way all there would like to go, with a
length of 1 at the most: a `Flow`, the wind, the player. Zero for no wish.

## limit

```blood
pub fn limit(change: math.Vec2, most: f32) -> math.Vec2
```

The same direction, but `most` long at the most: a change of speed as far as a mover is strong.

## seek

```blood
pub fn seek(place: math.Vec2, velocity: math.Vec2, target: math.Vec2, fastest: f32) -> math.Vec2
```

Towards a place, as fast as it goes.

## flee

```blood
pub fn flee(place: math.Vec2, velocity: math.Vec2, threat: math.Vec2, fastest: f32) -> math.Vec2
```

Away from a place, as fast as it goes.

## arrive

```blood
pub fn arrive(
    place: math.Vec2,
    velocity: math.Vec2,
    target: math.Vec2,
    fastest: f32,
    slowing: f32,
) -> math.Vec2
```

Towards a place and to a stop there: from `slowing` away it gets slower the closer it is.

## chase

```blood
pub fn chase(
    place: math.Vec2,
    velocity: math.Vec2,
    their_place: math.Vec2,
    their_velocity: math.Vec2,
    fastest: f32,
) -> math.Vec2
```

Towards where somebody who moves will be, when both keep their speed.

## dodge

```blood
pub fn dodge(
    place: math.Vec2,
    velocity: math.Vec2,
    their_place: math.Vec2,
    their_velocity: math.Vec2,
    fastest: f32,
) -> math.Vec2
```

Away from where somebody who moves will be.

## Costs

```blood
pub struct Costs { priv factors: Vec<f32> }
```

What each kind of ground costs to cross, as a factor on the length.

## Costs.new

```blood
pub fn Costs.new() -> Costs
```

Every kind costs its length.

## Costs.set

```blood
pub fn Costs.set(mut costs: Costs, kind: u8, factor: f32) requires factor >= 0.0 && factor < 1.0e6
```

Says what a kind costs for each metre: 3 for mud that one wades through, 0 where nobody may go.

## Way

```blood
pub struct Way {
    /// From where one is to where one gets, corner by corner.
    pub points: Vec<math.Vec3> = []
    /// Whether it ends where it was meant to. When not, it ends as close to there as one can come.
    pub reached: bool = false
    /// Its length, each metre times the factor of its ground.
    pub cost: f32 = 0.0
}
```

A way to walk.

## Finder

```blood
pub struct Finder {
}
```

What a search needs. Kept and used again, so that the next search asks for no memory.

## Finder.new

```blood
pub fn Finder.new() -> Finder
```

A finder. It grows with the largest map that it has seen.

## Finder.find

```blood
pub fn Finder.find(
    mut finder: Finder,
    map: Map,
    from: math.Vec3,
    to: math.Vec3,
    mut way: Way,
    how: Costs,
) -> bool
```

Writes the way from `from` to `to` into `way`. Both are moved onto the map first. False when there is no
map to walk on, and nothing is in the way then. Whether it gets all the way is in `way.reached`.
