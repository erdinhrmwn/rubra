# rubra.headless

Everything that a game can use. How to use it is on [its page](../../pkg/headless/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Painter.catch

```blood
pub fn Painter.catch(
    mut painter: Painter,
    mut picture: rubra.draw.Picture,
    room: rubra.draw.SurroundingsId,
) fails { Problem }
```

Looks from the middle of a room to all sides, so that everything smooth in it shows what stands around.
What is in `picture` now is what will be seen, so leave the mirrors themselves out, or they stand in the
way. Do it again when something moved that has to be seen. It takes as long as six pictures with few dots.

```blood
if window.picture.keep_surroundings(room) is .Some(hall) { window.catch(hall)? }
```

## Dropped

```blood
pub struct Dropped {
    /// Its name without the folders, such as "first.level".
    pub name: str
    /// Where it would lie.
    pub path: str
}
```

A file that was dropped onto the window.

## FileQuestion

```blood
pub struct FileQuestion {
    /// A sentence above the files, such as "Which level do you want to play?".
    pub text: str = ""
    /// Which files can be chosen, by the end of their names, such as "png". Without any it is every file.
    pub endings: Vec<str> = []
    /// Where the dialog begins, or where the player was before.
    pub folder: str = ""
    /// The name that stands there when a file is saved.
    pub name: str = ""
    /// Whether several can be chosen at once.
    pub is_many: bool = false
    /// Whether a folder is wanted, and no file.
    pub is_folder: bool = false
}
```

What the game asks the player for, as in `rubra.macos.FileQuestion`.

## Window.drop_file

```blood
pub fn Window.drop_file(mut w: Window, name: str, bytes: [u8])
```

Drops a file onto the window, as the player would. The game finds it in the next frame.

```blood
window.drop_file("first.level", bytes)
assert window.next_frame()
```

## Window.dropped

```blood
pub fn Window.dropped(mut w: Window) -> Vec<Dropped>
```

The files that were dropped onto the window since the game last asked, in the order in which they came.
They wait until it does, and come only once.

## Dropped.read

```blood
pub fn Dropped.read(file: Dropped) -> Vec<u8> fails { rubra.core.FileProblem }
```

What is in the file. With a real window this can fail, so a game is written for that. Here it never does.

## Window.ask_for_files

```blood
pub fn Window.ask_for_files(mut w: Window, question: FileQuestion = FileQuestion {}) -> bool
```

Asks the player to choose files that are there. Returns false when a dialog is open already. The test is
the player, and answers with `choose`.

## Window.ask_where_to_save

```blood
pub fn Window.ask_where_to_save(mut w: Window, question: FileQuestion = FileQuestion {}) -> bool
```

Asks the player where to save a file. Returns false when a dialog is open already.

## Window.is_asking

```blood
pub fn Window.is_asking(w: Window) -> bool
```

Whether a dialog is open.

## Window.chosen

```blood
pub fn Window.chosen(mut w: Window) -> Option<Vec<str>>
```

The paths that the player chose, once, when the dialog has just been closed. There are none in it when the
player wanted nothing.

## Window.question

```blood
pub fn Window.question(w: Window) -> Option<FileQuestion>
```

What the open dialog asks for, so that a test sees it.

## Window.choose

```blood
pub fn Window.choose(mut w: Window, paths: Vec<str>) -> bool
```

Answers the open dialog as the player would, with paths, or with none of them for "Cancel". Returns false
when none is open.

## Window.open_link

```blood
pub fn Window.open_link(mut w: Window, address: str) -> bool
```

Takes an address as a real window would, and opens nothing: it goes to the end of `links`. Returns whether
a browser would have opened it.

It only takes what `is_link` allows, and only within a second after the player pressed a key or a button,
once for each time.

## Problem

```blood
pub struct Problem { pub why: str }
```

Why something is not possible, in words for a person.

## Painter

```blood
pub struct Painter {
}
```

Draws the same pictures as a graphics card, but on the CPU. Make one and keep it, as it holds the shaders
and pictures that it has seen.

## Painter.new

```blood
pub fn Painter.new() -> Painter fails { Problem }
```

Something that draws on the CPU.

## Painter.target

```blood
pub fn Painter.target(
    mut painter: Painter,
    wide: u64,
    high: u64,
    kind: rubra.draw2d.TargetKind = rubra.draw2d.TargetKind {},
) -> rubra.draw2d.Target fails { Problem }
```

Makes a picture of so many dots to draw into. It is empty and seen through at first, and lasts until
`drop_target`.

## Painter.has_target

```blood
pub fn Painter.has_target(painter: Painter, target: rubra.draw2d.Target) -> bool
```

Whether a target is still there.

## Painter.drop_target

```blood
pub fn Painter.drop_target(mut painter: Painter, target: rubra.draw2d.Target) -> bool
```

Lets go of a target. A sheet that still shows it cannot be drawn. Returns whether it was there.

## Painter.paint_into

```blood
pub fn Painter.paint_into(
    mut painter: Painter,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
) fails { Problem }
```

Draws a 3D picture into a target, in the place of what was there. Where nothing is it can be seen through
when `picture.sky` is a plain colour that is not solid, such as `Colour.BLANK`.

## Painter.paint_sheet_into

```blood
pub fn Painter.paint_sheet_into(
    mut painter: Painter,
    target: rubra.draw2d.Target,
    sheet: rubra.draw2d.Sheet,
) fails { Problem }
```

Draws a sheet into a target, in the place of what was there. Where nothing is it can be seen through. The
sheet may show the target itself, as it was before, to go on with that.

## Painter.paint_both_into

```blood
pub fn Painter.paint_both_into(
    mut painter: Painter,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
) fails { Problem }
```

Draws a 3D picture into a target with a sheet over it, which may have effects.

## Painter.read_target

```blood
pub fn Painter.read_target(
    painter: Painter,
    target: rubra.draw2d.Target,
) -> rubra.draw.Shot fails { Problem }
```

What is in a target now, as a picture for a test. Light beyond white becomes white.

## Window.target

```blood
pub fn Window.target(
    mut w: Window,
    wide: u64,
    high: u64,
    kind: rubra.draw2d.TargetKind = rubra.draw2d.TargetKind {},
) -> rubra.draw2d.Target fails { Problem }
```

Makes a picture to draw into, as a real window does.

## Window.paint_into

```blood
pub fn Window.paint_into(
    mut w: Window,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
) fails { Problem }
```

Draws a 3D picture into a target. It is worked out at once, which takes a while for a large one.

## Window.paint_sheet_into

```blood
pub fn Window.paint_sheet_into(
    mut w: Window,
    target: rubra.draw2d.Target,
    sheet: rubra.draw2d.Sheet,
) fails { Problem }
```

The same with a sheet.

## Window.paint_both_into

```blood
pub fn Window.paint_both_into(
    mut w: Window,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
) fails { Problem }
```

The same with a 3D picture and a sheet over it.

## Window.read_target

```blood
pub fn Window.read_target(w: Window, target: rubra.draw2d.Target) -> rubra.draw.Shot fails { Problem }
```

What is in a target now.

## Window.has_target

```blood
pub fn Window.has_target(w: Window, target: rubra.draw2d.Target) -> bool
```

Whether a target is still there.

## Window.drop_target

```blood
pub fn Window.drop_target(mut w: Window, target: rubra.draw2d.Target) -> bool
```

Lets go of a target. Returns whether it was there.

## Window.catch

```blood
pub fn Window.catch(mut w: Window, room: rubra.draw.SurroundingsId) fails { Problem }
```

Catches what stands around a room of `picture`, so that mirrors, wet ground and all else that is smooth in
it show that. What is in `picture` now is what will be seen: put everything in but the mirrors themselves,
catch it, and go on with them. Do it again when something moved that has to be seen. It takes as long as
six pictures with few dots.

```blood
if window.picture.keep_surroundings(room) is .Some(hall) { window.catch(hall)? }
```

## Painter.shoot

```blood
pub fn Painter.shoot(
    mut painter: Painter,
    picture: rubra.draw.Picture,
    wide: u64,
    high: u64,
) -> rubra.draw.Shot fails { Problem }
```

Draws a picture with so many dots.

```blood
let shot = painter.shoot(picture, 128, 128)?
assert shot.at(64, 64) == rubra.core.Colour.RED
```

## Painter.shoot_both

```blood
pub fn Painter.shoot_both(
    mut painter: Painter,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
    wide: u64,
    high: u64,
) -> rubra.draw.Shot fails { Problem }
```

Draws a picture with a sheet over it.

## Painter.shoot_sheet

```blood
pub fn Painter.shoot_sheet(
    mut painter: Painter,
    sheet: rubra.draw2d.Sheet,
    wide: u64,
    high: u64,
) -> rubra.draw.Shot fails { Problem }
```

Draws a sheet alone, on black, with so many dots.

## Window

```blood
pub struct Window {
    /// What the player did since the last frame. Press keys here before `next_frame`.
    pub input: rubra.input.Input
    /// What is seen. It is empty again in each frame, but for the meshes that it keeps.
    pub picture: rubra.draw.Picture
    /// What lies flat over that. It is empty again in each frame, and as large as the window.
    pub sheet: rubra.draw2d.Sheet
    /// What would be heard. It plays into nothing, for as long as each frame takes.
    pub mixer: rubra.audio.Mixer
    /// Seconds since the last frame. As with a real window, none have passed in the first one.
    pub seconds: f32
    /// The size of the inside in points, and how many dots a point has along each side.
    pub wide: f32
    pub high: f32
    pub sharpness: f32
    /// Whether the size changed since the last frame.
    pub was_resized: bool
    /// These always hold.
    pub is_seen: bool
    pub is_in_front: bool
    /// The time since the window was opened, and how many frames there are in a second.
    pub clock: rubra.core.Clock
    /// Seconds that pass from each frame to the next. A test may change it at any time.
    pub step: f32
    /// What the player does at the beginning of each frame, by its number from 1 on. It is for games that
    /// have the loop in their own hands.
    pub player: fn(mut rubra.input.Input, u64) -> ()
    pub title: str
    /// The pages that the game wanted to open, the last one at the end. Nothing opens them.
    pub links: Vec<str>
    /// What a game finds in the clipboard, and what it left there.
    pub clipboard: Option<str>
}
```

A window that nobody sees, with the names and the rhythm of `rubra.macos.Window`. The test is the player,
and says how fast time passes.

## open

```blood
pub fn open(
    title: str,
    wide: f32 = 1280.0,
    high: f32 = 800.0,
    step: f32 = USUAL_STEP,
) -> Window requires wide >= 1.0 && high >= 1.0 && step >= 0.0
```

Opens a window of so many points that nobody sees. It needs neither a screen nor a graphics card.

## Window.next_frame

```blood
pub fn Window.next_frame(mut w: Window) -> bool
```

Begins the next frame, `step` seconds after the last one. Returns false once the window was closed, with
`quit` or with Command and Q.

```blood
window.input.press(.Space)
assert window.next_frame()
game.play(mut window)
window.show()
```

## Window.wants_close

```blood
pub fn Window.wants_close(w: Window) -> bool
```

Whether the player wants to close the window. It closes with the next frame, unless `stay` is called.

## Window.stay

```blood
pub fn Window.stay(mut w: Window)
```

Keeps the window open that the player wanted to close.

## Window.quit

```blood
pub fn Window.quit(mut w: Window)
```

Closes the window with the next frame.

## Window.show

```blood
pub fn Window.show(mut w: Window)
```

Ends the frame: the sound goes on by as long as it took. Nothing is drawn, as nobody looks. `shoot` does
that.

## Window.shoot

```blood
pub fn Window.shoot(mut w: Window) -> rubra.draw.Shot fails { Problem }
```

The picture of this frame, drawn on the CPU with every dot.

## Window.clipboard

```blood
pub fn Window.clipboard(w: Window) -> Option<str>
```

The text in the clipboard, which is the field `clipboard` here. The call is the same as in a real window.

## Window.set_clipboard

```blood
pub fn Window.set_clipboard(mut w: Window, text: str) -> bool
```

Puts a text into the clipboard. It always works here.

## Window.set_title

```blood
pub fn Window.set_title(mut w: Window, title: str)
```

Gives the window another title.

## Window.set_size

```blood
pub fn Window.set_size(mut w: Window, wide: f32, high: f32) requires wide >= 1.0 && high >= 1.0
```

Makes the inside this large, in points.

## Window.close

```blood
pub fn Window.close(move w: Window)
```

Closes the window.
