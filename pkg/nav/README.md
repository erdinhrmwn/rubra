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

## Limits

A map of cells has at most 16,777,216 of them. A search over cells and a flow go from one thread.

## What it needs

[`rubra.core`](../core/README.md).

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 9 | `nav.flocks`, `nav.mesh`, `nav.path` |
| 18 | `nav.parts` |
