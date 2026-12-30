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
