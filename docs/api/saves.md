# rubra.saves

Everything that a game can use. How to use it is on [its page](../../pkg/saves/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## to_code

```blood
pub fn to_code(word: str, bytes: [u8]) -> str requires is_word(word)
```

Turns the bytes of a save into a code with a word of the game before it, such as `coins`. The word has 1
to 20 letters and digits, and the code no other signs than letters, digits, `-` and `_`.

`bytes` have to come from `pack` or `pack_bytes`. A list of numbers makes the shortest code: a number of
the largest kind and a time in milliseconds stay within 40 signs.

## from_code

```blood
pub fn from_code(word: str, text: str, most: u64) -> Vec<u8> fails { Refused } requires is_word(word)
```

Turns a code back into the bytes of a save, for `unpack`, `unpack_bytes` and `version_of`. Spaces and line
breaks that a chat has put around it, or in it behind the word, do no harm.

More than `most` unpacked bytes are refused, and nothing is unpacked here. A mistake in one letter is
always found, and so are any changes among four letters in a row.

## value_to_code

```blood
pub fn value_to_code<T: std.Json>(word: str, value: T, version: u64) -> str requires is_word(word)
```

A value as a code, in one call for `pack` and `to_code`. A list of numbers makes the shortest one.

```blood
let code = rubra.saves.value_to_code<Vec<u64>>("coins", [meadow, milliseconds], 1)
```

## value_from_code

```blood
pub fn value_from_code<T: std.Json>(
    word: str,
    text: str,
    version: u64,
    most: u64,
) -> T fails { Refused } requires is_word(word)
```

The value of such a code, in one call for `from_code` and `unpack`. More than `most` unpacked bytes are
refused. Look at what comes out as well, as whoever made the code may have put anything into it.

## Parts

```blood
pub struct Parts {
}
```

A saved game in parts.

## Parts.open

```blood
pub fn Parts.open(name: str, version: u64) -> Parts needs { rubra.core.Files } fails { Refused }
```

The saved game of this name, such as `"worlds/first"`. There is nothing in it when it was never saved. It
fails when the list of its parts cannot be used.

## Parts.keys

```blood
pub fn Parts.keys(parts: Parts) -> Vec<str>
```

The keys of all parts, saved or waiting to be, in order.

## Parts.load

```blood
pub fn Parts.load<T: std.Json>(
    mut parts: Parts,
    key: str,
) -> Option<T> needs { rubra.core.Files } fails { Refused }
```

A part, or nothing when there is none of this key. A part that is damaged or gone fails, and says which
it is; all other parts can still be loaded.

## Parts.put

```blood
pub fn Parts.put<T: std.Json>(mut parts: Parts, key: str, value: T)
```

Says what a part is from now on. It is written by the next `save`, when it is another one than before.
A value that could not be read again, such as one with a number that is none, makes `save` fail until
this part is put anew or removed.

## Parts.remove

```blood
pub fn Parts.remove(mut parts: Parts, key: str)
```

Takes a part out of the saved game, by the next `save`.

## Parts.save

```blood
pub fn Parts.save(mut parts: Parts) needs { rubra.core.Files } fails { rubra.core.FileProblem }
```

Writes what changed since the last time. When it fails, the game that was saved before is whole, and
calling it again writes the same once more.

## MOST_BYTES

```blood
pub const MOST_BYTES: u64 = 64 << 20
```

The most bytes that a save has once it is unpacked, unless a game asks for something else. 64 MB is far
more than a game remembers, and less than any computer has.

## Refused

```blood
@derive(Eq, Show)
pub enum Refused {
    /// Nothing was saved, or what is there is something else.
    NoSave
    /// A text is no code, or that of another game.
    NoCode
    /// It is cut short or was changed, or what is in it does not fit. The text says what was noticed.
    Damaged(str)
    /// It is whole, but of this version and not of the one that was asked for.
    OtherVersion(u64)
    /// Unpacked it would have more than this many bytes, which is the most that the game allows.
    TooLarge(u64)
}
```

Why a save or a code is not used.

## Refused.text

```blood
pub fn Refused.text(why: Refused) -> str
```

The reason as the rest of a sentence for a player, such as "it is damaged: its sum does not fit".

## pack

```blood
pub fn pack<T: std.Json>(value: T, version: u64) -> Vec<u8>
```

Turns whatever has `@derive(std.Json)` into the bytes of a save. Raise `version` when old saves would mean
something else. A new field with a usual value does not need that.

A number that is none, such as 0.0 / 0.0, cannot be read again. `save` notices that, and `pack` does not.

## unpack

```blood
pub fn unpack<T: std.Json>(bytes: [u8], version: u64, most: u64 = MOST_BYTES) -> T fails { Refused }
```

Reads what `pack` made, when it is whole and has this version. For an older one ask with the older struct
and its version, and carry over what was in it. More than `most` bytes are refused before they are
unpacked.

## version_of

```blood
pub fn version_of(bytes: [u8]) -> u64 fails { Refused }
```

Which version a save has, after making sure that it is whole. It is not unpacked for that.

## pack_bytes

```blood
pub fn pack_bytes(bytes: [u8], version: u64) -> Vec<u8>
```

The same as `pack` for a game that has made bytes of its own, such as a picture or a level.

## unpack_bytes

```blood
pub fn unpack_bytes(bytes: [u8], version: u64, most: u64 = MOST_BYTES) -> Vec<u8> fails { Refused }
```

Reads what `pack_bytes` made. More than `most` bytes are refused before they are unpacked.

## Loaded

```blood
pub struct Loaded<T> {
    pub value: T
    /// Why the newest save could not be used, when this is the one before it. Tell the player.
    pub lost: Option<Refused>
}
```

A saved game that was read.

## save

```blood
pub fn save<T: std.Json>(
    name: str,
    value: T,
    version: u64,
) needs { rubra.core.Files } fails { rubra.core.FileProblem }
```

Keeps a value under a name, such as `"worlds/first"`. The save before stays beside it, as long as it is
whole, and one of a later version of the game is not pushed out by an older one. When this fails, the last
good save can still be loaded.

A value that could not be read again, such as one with a number that is none, is refused in place of kept.

## load

```blood
pub fn load<T: std.Json>(name: str, version: u64) -> Loaded<T> needs { rubra.core.Files } fails { Refused }
```

Reads what was saved under this name. When the newest save is damaged, it takes the one before, and `lost`
says why. It fails with `NoSave` when nothing was ever saved, and with `OtherVersion` when a whole save is
there that has to be read with the struct of its version.

## load_or

```blood
pub fn load_or<T: std.Json>(
    name: str,
    version: u64,
    move usual: T,
) -> Loaded<T> needs { rubra.core.Files }
```

The same with a value for the first time, when nothing was saved yet. It never fails: when something was
saved and none of it can be used, the usual value comes back, and `lost` says why. So whoever shows `lost`
to the player has told everything.

```blood
let best = rubra.saves.load_or<Best>("best", 1, Best {})
if best.lost is .Some(why) { says = "The best times are lost: ${why.text()}" }
```

## names

```blood
pub fn names() -> Vec<str> needs { rubra.core.Files } fails { Refused }
```

The names of all saves in order, such as for a menu. Nothing when nothing was saved yet.

## forget

```blood
pub fn forget(name: str) needs { rubra.core.Files } fails { rubra.core.FileProblem }
```

Forgets a save and the one before it. It is no mistake when there was none.
