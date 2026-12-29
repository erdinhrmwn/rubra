# rubra.saves

> **Not built yet.** Its first stage is 6. The page follows [the outline for packages](../../docs/package-page.md), and grows with the package.

Turns a game into bytes that survive a crash, an old version and a broken disk, and into short codes to share.

**When to leave it out:** A game that remembers nothing does not need it.

## Smallest example

Progress becomes bytes, and progress again. It prints `Level 3, 12 coins`. It was compiled against a stand-in, and is marked as text until the package is there.

```text
namespace remembered

@derive(std.Json)
priv struct Progress { level: u64, coins: u64 = 0 }

pub fn main() needs { std.sys.Stdio } fails { rubra.saves.Refused, std.sys.IoError } {
    let bytes = rubra.saves.pack(Progress { level: 3, coins: 12 }, 1)
    let progress = rubra.saves.unpack<Progress>(bytes, 1)?
    std.sys.Stdio.write_out("Level ${progress.level}, ${progress.coins} coins\n")?
}
```

## How it is meant

- **Whatever has `@derive(std.Json)` can be saved.** The number behind it is the version, which goes up when old saves would mean something else. A new field with a usual value, such as `coins` above,
  does not need that.
- **Bytes and no files.** `rubra.core` says what a game needs of files, the package for each system does it, and [`rubra.game`](../game/README.md) puts both together. So the same save works in a browser.
- **`unpack` says why it refuses:** damaged, or of another version, and which. A game with an older struct can then read that one and carry it over.
- **A crash while writing costs nothing.** The new save is written beside the old one, and takes its place when it is whole. The one before is kept, and used when the newest is damaged.
- **The sum finds damage, and not cheating.** Who wants to can change a save. Do not trust one for anything that matters to others.
- **Codes to share** are the same bytes as text that fits into a link. They come from strangers, so a game says how large the unpacked thing may be, and whatever is larger is refused before it is unpacked.
- **Things of a level are named by their id**, `quay` or `k3f9a2mx/bulb`, and never by an entity, whose number is another one the next time.

**Needs, once complete:** [`rubra.core`](../core/README.md).

## What is missing

Everything. Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 6 | `core.codes`, `game.saves` |
| 18 | `game.saves-parts` |
