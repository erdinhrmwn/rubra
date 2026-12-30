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
whole. When this fails, the last good save can still be loaded.

A value that could not be read again, such as one with a number that is none, is refused in place of kept.

## load

```blood
pub fn load<T: std.Json>(name: str, version: u64) -> Loaded<T> needs { rubra.core.Files } fails { Refused }
```

Reads what was saved under this name. When the newest save is damaged, it takes the one before, and `lost`
says why. It fails with `NoSave` when nothing was ever saved, and with `OtherVersion` when a whole save is
there that has to be read with the struct of its version.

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
