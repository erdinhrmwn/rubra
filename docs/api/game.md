# rubra.game

Everything that a game can use. How to use it is on [its page](../../pkg/game/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Assets

```blood
pub struct Assets {
    /// What could not be loaded, in the order in which it was asked for.
    pub problems: Vec<rubra.core.FileProblem>
}
```

What a game has loaded so far. Each file is read once, however often it is asked for.

```blood
let assets = rubra.game.Assets.new()
let crate = assets.model(mut window.picture, "models/crate.glb")
let coin = assets.sound(mut window.mixer, "sounds/coin.wav")
for problem in assets.problems { std.sys.Stdio.eprintln("${problem.file}: ${problem.why}") }
```

## Assets.new

```blood
pub fn Assets.new() -> Assets
```

Nothing is loaded yet.

## Assets.is_whole

```blood
pub fn Assets.is_whole(assets: Assets) -> bool
```

Whether everything that was asked for so far is there and whole.

## Assets.model

```blood
pub fn Assets.model(
    mut assets: Assets,
    mut picture: rubra.draw.Picture,
    name: str,
    simpler: [f32] = [],
) -> rubra.draw.ModelId needs { rubra.core.Files }
```

A model from a GLB, a glTF with the files beside it, or an OBJ. A grey crate of one metre stands in for
one that is missing.

`simpler` are parts of its triangles for versions that are shown from further away.

## Assets.read_model

```blood
pub fn Assets.read_model(
    mut assets: Assets,
    name: str,
) -> Option<rubra.model.Model> needs { rubra.core.Files }
```

What is in the file of a model, for its figure and movements. It is read each time. Nothing comes back
when it is missing or damaged, which is noted.

```blood
let hero = assets.read_model("models/hero.glb")
```

## Assets.texture

```blood
pub fn Assets.texture(
    mut assets: Assets,
    mut picture: rubra.draw.Picture,
    name: str,
) -> rubra.draw.ImageId needs { rubra.core.Files }
```

A picture that lies on something in 3D, from PNG, JPEG, WebP or KTX2. Checks stand in for one that is
missing.

## Assets.picture

```blood
pub fn Assets.picture(
    mut assets: Assets,
    mut sheet: rubra.draw2d.Sheet,
    name: str,
    look: rubra.draw2d.Look = rubra.draw2d.Look {},
) -> rubra.draw2d.ImageId needs { rubra.core.Files }
```

A flat picture, from PNG, JPEG or WebP. Checks stand in for one that is missing.

## Assets.sound

```blood
pub fn Assets.sound(
    mut assets: Assets,
    mut mixer: rubra.audio.Mixer,
    name: str,
) -> rubra.audio.Sound needs { rubra.core.Files }
```

A sound, from WAV, FLAC, QOA, Ogg Vorbis or MP3. Silence stands in for one that is missing.

## Assets.music

```blood
pub fn Assets.music(
    mut assets: Assets,
    mut mixer: rubra.audio.Mixer,
    name: str,
) -> rubra.audio.Music needs { rubra.core.Files }
```

Music, which is read from its file while it plays. A moment of silence stands in for a piece that is
missing.

## Assets.font

```blood
pub fn Assets.font(
    mut assets: Assets,
    mut sheet: rubra.draw2d.Sheet,
    name: str,
) -> rubra.draw2d.FontsId needs { rubra.core.Files }
```

A font, from TrueType, a collection or CFF. The font of `rubra.draw2d` stands in for one that is missing.

## Assets.text

```blood
pub fn Assets.text(mut assets: Assets, name: str) -> str needs { rubra.core.Files }
```

A text, such as a level or a table. It is read each time, and is empty when it is missing.
