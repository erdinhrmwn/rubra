# rubra.nav

Finds a way for one or for hundreds, wide enough for who walks it, and keeps them clear of each other. It needs no physics and no picture.
When everyone walks straight at the player, a game does not need it.

## Smallest example

```blood
namespace ways

pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host } {
        let cells = rubra.nav.Cells.new(8, 8)
        for y in 0..7 { cells.set(4, y, rubra.nav.WALL) }

        let finder = rubra.nav.CellFinder.new()
        let way: Vec<rubra.nav.Cell> = []
        let from = rubra.nav.Cell { x: 0, y: 0 }
        let to = rubra.nav.Cell { x: 7, y: 0 }
        if finder.find(cells, from, to, .Slanted, mut way) {
            std.sys.Stdio.write_out("${way.len()} cells around the wall\n")?
        }
    }
}
```

## What it can do

### Find a way over a grid

`Cells` is a map of square cells. Each costs 1 to 255 to cross, or is a `WALL`. A `CellFinder` finds the cheapest way, to the four cells beside or also slanted, never past the corner of
a wall. Keep the finder and the list: the next search then asks for no memory.

### Lead many to the same place

One `Flow` holds the way from every cell to the nearest of its goals, so that a hundred walkers cost no more searches than one. `way_at` gives the direction at a place in the world.

<!-- at hand: cells: rubra.nav.Cells, place: math.Vec2 -->
```blood
let goals = [rubra.nav.Cell { x: 7, y: 7 }]
let flow = rubra.nav.Flow.build(cells, goals, math.Vec2.ZERO, 1.0)
let way = flow.way_at(place) ?? math.Vec2.ZERO
```

### Move as a flock

`seek`, `flee`, `arrive`, `chase` and `dodge` say how one should change its speed, and `limit` cuts that to what it is strong enough for. A `Flock` keeps its `Boid`s apart, alike and
together. What it is wished to do can be a `Flow`, the wind or the player.

<!-- at hand: mut boids: Vec<rubra.nav.Boid> -->
```blood
let flock = rubra.nav.Flock.new()
flock.step(mut boids, 1.0 / 60.0, { _ => math.Vec2.X })
```

### Make a map of a world

`Map.of_triangles` looks at any triangles, counter-clockwise as seen from outside, and keeps where somebody of a given `Who` can walk: flat enough, high enough above, no step higher than
a stair, and no closer to a wall than their radius. Bridges and storeys are fine. Each triangle may have a kind, such as water or mud.

<!-- at hand: points: Vec<math.Vec3>, triangles: Vec<u32>, door: math.Aabb -->
```blood
let outcome = try rubra.nav.Map.of_triangles(points, triangles, rubra.nav.Who { radius: 0.4 })
let .Ok(map) = outcome else { return }
map.block(door)
map.unblock(door)
map.set_kind(door, 2u8)
```

`block` closes an area, such as a door, and `unblock` opens it again. `each_rect` shows the map, to draw it. `height_at` and `nearest` say where one is on it.

### Find a way over a map

<!-- at hand: map: rubra.nav.Map, from: math.Vec3, to: math.Vec3 -->
```blood
let finder = rubra.nav.Finder.new()
let way = rubra.nav.Way {}
let costs = rubra.nav.Costs.new()
costs.set(2u8, 3.0)
if finder.find(map, from, to, mut way, costs) && !way.reached {
    // It ends as close to `to` as one can come.
}
let seen = map.ray(from, to)
let pushed = map.slide(from, to)
```

A way bends only at corners. `ray` says how far one gets in a straight line, and `slide` goes on along a wall.

### Let a crowd walk

A `Crowd` follows ways, and each of it keeps clear of the others and of walls. Who has arrived steps aside for those who still walk. `step` moves them. A game that moves them itself
calls `steer`, reads `wanted`, and says with `put` where they got to. At most 40 search for their way in one step: of a crowd that is sent off together, the others set off in the
steps after it. Searches go in turn, so that those who find no way do not keep the rest standing.

<!-- at hand: map: rubra.nav.Map, door: math.Vec3 -->
```blood
let crowd = rubra.nav.Crowd.new()
let who = crowd.add(math.Vec3.ZERO)
crowd.send(who, door)
crowd.step(map, 1.0 / 60.0)
if crowd.is_there(who) { crowd.stop(who) }
```

With `rubra.scene`, `stage.make_ways` and `stage.send` do all of this for the walkers of a stage.

### Take in a large world part by part

`Map.empty` is a map without anything on it. `make_part` makes the map of one square from its triangles and those of a margin around it, and is a plain function for a helper. `add_part` sews it to the squares beside it, and `drop_part` lets it go. `Finder` and `Crowd` work on it as on any map, and
whoever is on the way looks again only when something changed where they are going. To a place with no part a way leads to the border of what is there, by the gates between squares that were seen before, and is found anew from there.

```blood
priv fn take_in(mut map: rubra.nav.Map, points: [math.Vec3], triangles: [u32]) fails { rubra.nav.BadMap } {
    let square = rubra.core.Square { x: 1, z: 0 }
    let part = rubra.nav.make_part(square, 128.0, points, triangles, rubra.nav.Who {}, 0.5)?
    let _ = map.add_part(move part)
}
```

- Every part of a map is made for the same size of squares, the same cell and the same walker.
- `coarse_way` gives the places through which one gets from one square to another, also across squares that are gone.

## Limits

- A map of cells has at most 16,777,216 of them, and a map of triangles at most 256,000,000 columns. A column is `radius / 2.5` wide when nobody says.
- Beside a slanted wall, up to two and a half columns more than the radius are left free.
- Two large streams that meet head on in a narrow gate get stuck in each other.
- A crowd keeps clear of its own members only, not of somebody whom the game steers.
- Who is sent at the same time searches in the same step, and `block`, `unblock` and `set_kind` make all rectangles anew. Neither was timed on a large world.
- Inside of a closed solid that reaches below the ground there is floor, which nobody can get to from outside.
- Everything goes from one thread.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`making/map.blood`](making/map.blood): where one can walk, and how it is made from triangles.
2. [`ways.blood`](ways.blood): a way over a map.
3. [`corners.blood`](corners.blood): how its corners are cut.
4. [`walking/crowd.blood`](walking/crowd.blood): people who walk their ways and keep clear of each other.

The folders:

- [`making/`](making/): the three steps to a map (`building`, `floors`, `rects`), maps in parts, and what a game changes on a map.
- [`cells/`](cells/): worlds of square cells, and one map of ways for many walkers.
- [`walking/`](walking/): crowds, flocks and steering.

## What it needs

[`rubra.core`](../core/README.md).

## What is missing

Nothing that is planned.

