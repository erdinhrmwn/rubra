# rubra.saves

Turns what a game remembers into bytes that survive a crash, an old version and a broken disk, and into short codes to share. A game that remembers nothing does not need it.

## Smallest example

Progress becomes bytes, and progress again. It prints `Level 3, 12 coins`.

```blood
namespace remembered

@derive(std.Json)
priv struct Progress { level: u64, coins: u64 = 0 }

pub fn main() needs { std.sys.Stdio } fails { rubra.saves.Refused, std.sys.IoError } {
    let bytes = rubra.saves.pack(Progress { level: 3, coins: 12 }, 1)
    let progress = rubra.saves.unpack<Progress>(bytes, 1)?
    std.sys.Stdio.write_out("Level ${progress.level}, ${progress.coins} coins\n")?
}
```

## What it can do

### Save a game, and go on the next time

`save` keeps a value under a name, and `load` reads it. Whatever has `@derive(std.Json)` can be saved. Where it lies is up to the service `Files` of [`rubra.core`](../core/README.md), which the package for each system brings.

```blood
@derive(std.Json)
priv struct Progress { level: u64, coins: u64 = 0 }

priv const VERSION: u64 = 1

priv fn remember(progress: Progress) needs { rubra.core.Files } fails { rubra.core.FileProblem } {
    rubra.saves.save("progress", progress, VERSION)?
}

/// The progress to go on with, and a sentence for the player when there is something to tell.
priv fn go_on() -> (Progress, str) needs { rubra.core.Files } {
    let found = rubra.saves.load<Progress>("progress", VERSION) catch {
        rubra.saves.Refused.NoSave => return (Progress { level: 1 }, "")
        why => return (Progress { level: 1 }, "Your game could not be loaded: ${why.text()}.")
    }
    let .Some(why) = found.lost else { return (found.value, "") }
    (found.value, "Your last save could not be used, as ${why.text()}. This is the one before it.")
}
```

The save before the newest stays beside it, as `progress.before`. When the computer stops in the middle of writing, that one is used, and `lost` says why. A damaged save never pushes out the good one before it. Nor does an older build of the game, which cannot read what a later one saved, push out the last of that.
Things of a level are saved by their id, such as `quay`, and never by an entity, whose number is another one the next time.

A game that has a usual value for the first time needs only one call. It never fails, and `lost` is there whenever a save could not be used:

<!-- at hand: mut says: str; needs: rubra.core.Files -->
```blood
let best = rubra.saves.load_or<u64>("best", 1, 0)
if best.lost is .Some(why) { says = "Your last save could not be used, as ${why.text()}." }
let points = best.value
```

### Change what is saved in a later version of the game

A new field with a usual value, such as `coins` above, needs nothing. When old saves would mean something else, raise the version, and keep the older struct to read them with.

```blood
@derive(std.Json)
priv struct Old { stage: u64 }

@derive(std.Json)
priv struct Now { level: u64, lives: u64 }

priv fn load_any() -> Now needs { rubra.core.Files } fails { rubra.saves.Refused } {
    let found = rubra.saves.load<Now>("progress", 2) catch {
        rubra.saves.Refused.OtherVersion(1) => {
            let old = rubra.saves.load<Old>("progress", 1)?.value
            return Now { level: old.stage + 1, lives: 3 }
        }
        why => fail why
    }
    found.value
}
```

For bytes from elsewhere, `version_of` tells the version, once it has made sure that they are whole.

### Let the player choose among several games

A name goes down through folders with `/`. `names` has all of them in order, and `forget` takes one away together with the one before it.

```blood
priv fn worlds() -> Vec<str> needs { rubra.core.Files } fails { rubra.saves.Refused } {
    [ name.clone() for name in rubra.saves.names()? if name.starts_with("worlds/") ]
}

priv fn delete_world(name: str) needs { rubra.core.Files } fails { rubra.core.FileProblem } {
    rubra.saves.forget("worlds/$name")?
}
```

### Send something to a friend

`to_code` makes text of a save, with a word of the game before it: `coins-AgEJ16EkAOAFUzP3`. It has only letters, digits, `-` and `_`, so it fits into a link and a line of a chat.

```blood
priv const MOST_BYTES: u64 = 100

priv fn code_of(meadow: u64, milliseconds: u64) -> str {
    let sent: Vec<u64> = [meadow, milliseconds]
    rubra.saves.to_code("coins", rubra.saves.pack(sent, 1))
}

priv fn read_code(text: str) -> Vec<u64> fails { rubra.saves.Refused } {
    let bytes = rubra.saves.from_code("coins", text, MOST_BYTES)?
    let sent = rubra.saves.unpack<Vec<u64>>(bytes, 1)?
    // Whoever made the code may have put anything into it.
    if sent.len() != 2 { fail rubra.saves.Refused.Damaged("it has to have two numbers") }
    sent
}
```

- **It comes from a stranger.** The last number says how many bytes there may be once it is unpacked. More is refused before anything is unpacked.
- **Mistakes in typing are found:** each single wrong letter, and whatever is changed or swapped among four letters in a row. Of all other mistakes, one in four thousand million slips through.
- **Spaces and line breaks** around a code, or in it behind the word, do no harm.
- **To keep it short,** send a list of numbers, as above: two digits take one byte. With the names of a struct in it, a code is two to three times as long.
- A whole level can be sent the same way, as `pack(text, 1)`.

`value_to_code` and `value_from_code` do both steps at once:

```blood
priv fn sent_back(meadow: u64) -> Vec<u64> fails { rubra.saves.Refused } {
    let code = rubra.saves.value_to_code<Vec<u64>>("coins", [meadow, 0], 1)
    rubra.saves.value_from_code<Vec<u64>>("coins", code, 1, 100)?
}
```

### Save bytes of your own

`pack_bytes` and `unpack_bytes` are for a game that has bytes already, such as a small picture. They get the same version, sum and packing, and can become a code as well.

```blood
priv fn there_and_back(picture: Vec<u8>) -> Vec<u8> fails { rubra.saves.Refused } {
    let bytes = rubra.saves.pack_bytes(picture, 1)
    rubra.saves.unpack_bytes(bytes, 1, 1_000_000)?
}
```

### Read and write what other programs use

Blood brings all of that. A game calls it directly, and the tests here show that it gives what the standards say.

| What | To write it | To read it |
|---|---|---|
| deflate | `std.compress.deflate.deflate`, or `deflate_level` from 0 to 9 | `std.compress.deflate.inflate_raw(bytes, most)` |
| zlib | `std.compress.deflate.deflate_zlib`, or `deflate_zlib_level` | `std.compress.deflate.inflate_zlib(bytes, Options { max_out: most })` |
| zstd | `std.compress.zstd.compress` | `std.compress.zstd.decompress(bytes, most)` |
| base64 for links | `std.enc.base64_str(bytes, .UrlNoPad)` | `std.enc.base64_decode_vec(letters, .UrlNoPad)`, and `base64_decode_vec_with(…, .Url, .Lenient)` when there may be `=` at the end |
| SHA-256 | `std.crypto.sha256(bytes)`, and `std.enc.hex_str` of that for text | |
| A save with a version and a sum | `rubra.saves.pack`, `pack_bytes` | `rubra.saves.unpack`, `unpack_bytes`, `version_of` |
| A code to share | `rubra.saves.to_code` | `rubra.saves.from_code` |

### Save a large world in parts

`Parts` is a saved game of many parts, such as one for each square of a large world. `save` writes only the parts that changed, each to a file of its own, and last the list that names them. So when the power goes in the middle of it, the game that was saved
before is still there as a whole, or the new one is. A part that is damaged is told by its key, and all others load. A part with a number that is none makes `save` fail, and the game saved before stays.

```blood
priv fn keep_coins(taken: Vec<str>) needs { rubra.core.Files } fails { rubra.saves.Refused, rubra.core.FileProblem } {
    let saved = rubra.saves.Parts.open("island", 1)?
    saved.put("x0_z1", taken)
    saved.save()?
}
```

## Limits

- **The sum finds damage, and not cheating.** Who wants to can change a save or make up a code with a sum that fits. Do not trust one for anything that matters to others.
- A save has at most 64 MB once it is unpacked, or as much as the last value of `unpack` says. The values made of it can take more memory than its bytes, as an empty thing in a list is only 3 bytes long.
- A number that is none, such as `0.0 / 0.0` or infinity, cannot be read again. `save` refuses it and keeps the save that is there. `pack` does not notice.
- More than 128 things within one another are refused.
- `std.Map` becomes slow when a stranger chooses its keys on purpose. Leave it out of what is read from codes.
- `save` writes two files each time, and two more for a new name, as the list for `names` is a save of its own. It is no work for every frame.
- Names have up to 193 bytes. `rubra.saves` and names that end with `.before` are taken.
- When the list for `names` is damaged twice, it is begun anew, and has each name again once something is saved under it. `load` finds the others all the same.
- Codes begin with a word of 1 to 20 letters and digits. Large and small letters are different ones, so a code is better copied than read aloud.

## How fast it is

Not measured yet.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`saves.blood`](saves.blood): what a game remembers as bytes, and codes to share.
2. [`body.blood`](body.blood): what saves and codes are made of.
3. [`slots.blood`](slots.blood): saved games by their name.

## What it needs

[`rubra.core`](../core/README.md).

## What is missing

Nothing that is planned.
