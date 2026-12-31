# rubra.macos

Everything that a game can use. How to use it is on [its page](../../pkg/macos/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Cocoa

```blood
pub extern service Cocoa { .. }
```

Apple's AppKit and what it stands on.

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

What the player is asked for.

## FilePanels

```blood
pub extern service FilePanels { .. }
```

What AppKit has for files.

## Window.ask_for_files

```blood
pub fn Window.ask_for_files(mut w: Window, question: FileQuestion = FileQuestion {}) -> bool needs { Host }
```

Asks the player to choose files that are there. Returns false when a dialog is open already.

```blood
if window.input.shortcut(.O) { let _ = window.ask_for_files() }
if window.chosen() is .Some(paths) { .. }
```

## Window.ask_where_to_save

```blood
pub fn Window.ask_where_to_save(
    mut w: Window,
    question: FileQuestion = FileQuestion {},
) -> bool needs { Host }
```

Asks the player where to save a file. macOS asks by itself before one is replaced. Returns false when a
dialog is open already.

## Window.is_asking

```blood
pub fn Window.is_asking(w: Window) -> bool
```

Whether a dialog is open.

## Window.chosen

```blood
pub fn Window.chosen(mut w: Window) -> Option<Vec<str>> needs { Host }
```

The paths that the player chose, once, when the dialog has just been closed. There are none in it when the
player wanted nothing. Look in every frame.

## Dropped

```blood
pub struct Dropped {
    /// Its name without the folders, such as "first.level".
    pub name: str
    /// Where it lies, such as to save it there again.
    pub path: str
}
```

A file that was dropped onto the window. What is in it comes from outside, so look at it with care.

## Drops

```blood
pub extern service Drops { .. }
```

What AppKit has for dropping.

## Window.dropped

```blood
pub fn Window.dropped(mut w: Window) -> Vec<Dropped>
```

The files that were dropped onto the window since the game last asked, in the order in which they came.
They wait until it does, and come only once.

```blood
for file in window.dropped() { open_level(file.name, file.read()?) }
```

## Dropped.read

```blood
pub fn Dropped.read(
    file: Dropped,
) -> Vec<u8> needs { std.sys.Fs } fails { rubra.core.FileProblem }
```

What is in the file. It fails for a folder, for one that is gone by now, and for more than 512 MB.

## Folders

```blood
pub struct Folders {
    /// What came with the game. Nothing is ever written there.
    pub game: str
    /// What the game keeps. It is made when something is kept for the first time, and empty when this Mac has
    /// no place for it.
    pub data: str
    /// Where a file of the game is looked for when it is not in `game`, or nothing.
    pub ready: str = ""
}
```

Where the files of a game are.

## folders

```blood
pub fn folders() -> Folders needs { std.sys.Fs, std.sys.Env, std.sys.Process }
```

Where the files of this game are, such as for a line that tells the player where the saves lie.

What came with it lies in the folder that `RUBRA_GAME` names, or else inside of the `.app`, or else beside
the program. What it keeps lies in `~/Library/Application Support/NAME`, with the name of that folder, of
the `.app` or of the program.

## Surroundings

```blood
pub shareable service Surroundings {
    /// The folder that `RUBRA_GAME` names.
    fn game() -> Option<str>
    /// The folder of the player.
    fn home() -> Option<str>
    /// The folder that `RUBRA_READY` names.
    fn ready() -> Option<str>
}
```

What the program was started with. Blood's own service for that stays on one thread, and files are read
by helpers too.

## Started

```blood
pub shareable extern service Started { .. }
```

Reading it is safe on any thread, as nothing in a game ever changes it.

## AsStarted

```blood
pub layer AsStarted: Surroundings needs { Started } {
    fn game() -> Option<str> { Started.named(c"RUBRA_GAME") }
    fn home() -> Option<str> { Started.named(c"HOME") }
    fn ready() -> Option<str> { Started.named(c"RUBRA_READY") }
}
```

The real ones. They are a part of `Host`.

## GameFiles

```blood
pub layer GameFiles: rubra.core.Files needs {
    std.sys.Fs, std.sys.Process, std.sys.Stdio, Surroundings
} {
    let own: Folders = own_folders()
    fn read(name: str) -> Vec<u8> fails { rubra.core.FileProblem } { read_in(folder_with(own, name), name)? }
    fn stamp(name: str) -> u64 { stamp_in(folder_with(own, name), name) }
    fn list(folder: str) -> Vec<str> { list_both(own, folder) }
    fn recall(name: str) -> Option<Vec<u8>> fails { rubra.core.FileProblem } { recall_in(own.data, name)? }
    fn keep(name: str, bytes: [u8]) fails { rubra.core.FileProblem } { keep_in(own.data, name, bytes)? }
    fn forget(name: str) fails { rubra.core.FileProblem } { forget_in(own.data, name)? }
}
```

The service for files on a Mac, for this game. It is a part of `Host`.

## FilesIn

```blood
pub layer FilesIn(own: Folders): rubra.core.Files needs { std.sys.Fs, std.sys.Stdio } {
    fn read(name: str) -> Vec<u8> fails { rubra.core.FileProblem } { read_in(folder_with(own, name), name)? }
    fn stamp(name: str) -> u64 { stamp_in(folder_with(own, name), name) }
    fn list(folder: str) -> Vec<str> { list_both(own, folder) }
    fn recall(name: str) -> Option<Vec<u8>> fails { rubra.core.FileProblem } { recall_in(own.data, name)? }
    fn keep(name: str, bytes: [u8]) fails { rubra.core.FileProblem } { keep_in(own.data, name, bytes)? }
    fn forget(name: str) fails { rubra.core.FileProblem } { forget_in(own.data, name)? }
}
```

The same with folders that a program chooses, such as a test with one that it throws away.

```blood
let folders = rubra.macos.Folders { game: "games/coins", data: throw_away }
provide { rubra.macos.FilesIn(folders) } { play() }
```

## Links

```blood
pub extern service Links { .. }
```

What AppKit has for opening pages.

## Window.open_link

```blood
pub fn Window.open_link(mut w: Window, address: str) -> bool needs { Host }
```

Opens an address in the browser, or a letter to somebody in the program for mail. Returns whether it did.

It only takes what `rubra.core.is_link` allows, and only within a second after the player pressed a key or
a button in this window, once for each time. So no level opens pages by itself.

```blood
if is_clicked { let _ = window.open_link("https://example.org/coins") }
```

## Gamepads

```blood
pub extern service Gamepads { .. }
```

Apple's GameController.

## Problem

```blood
pub struct Problem { pub why: str }
```

Why something is not possible, in words for a person.

## Shaking

```blood
pub extern service Shaking { .. }
```

Apple's CoreHaptics.

## Loudspeaker

```blood
pub extern service Loudspeaker { .. }
```

Apple's AudioQueue.

## Window.target

```blood
pub fn Window.target(
    mut w: Window,
    wide: u64,
    high: u64,
    kind: rubra.draw2d.TargetKind = rubra.draw2d.TargetKind {},
) -> rubra.draw2d.Target needs { Host } fails { Problem }
```

Makes a picture of so many dots to draw into, such as a mirror or a map in the corner. It lasts until
`drop_target`.

```blood
let map = window.target(200, 200)?
let on_sheet = window.sheet.keep_target(map)
```

## Window.paint_into

```blood
pub fn Window.paint_into(
    mut w: Window,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
) needs { Host } fails { Problem }
```

Draws a 3D picture into a target at once, in the place of what was there. Where nothing is it can be seen
through when `picture.sky` is a plain colour that is not solid.

## Window.paint_sheet_into

```blood
pub fn Window.paint_sheet_into(
    mut w: Window,
    target: rubra.draw2d.Target,
    sheet: rubra.draw2d.Sheet,
) needs { Host } fails { Problem }
```

The same with a sheet. Where nothing is it can be seen through.

## Window.paint_both_into

```blood
pub fn Window.paint_both_into(
    mut w: Window,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
) needs { Host } fails { Problem }
```

The same with a 3D picture and a sheet over it.

## Window.read_target

```blood
pub fn Window.read_target(
    mut w: Window,
    target: rubra.draw2d.Target,
) -> rubra.draw.Shot needs { Host } fails { Problem }
```

What is in a target now, as a picture for a file.

## Window.has_target

```blood
pub fn Window.has_target(w: Window, target: rubra.draw2d.Target) -> bool
```

Whether a target is still there.

## Window.drop_target

```blood
pub fn Window.drop_target(mut w: Window, target: rubra.draw2d.Target) -> bool needs { Host }
```

Lets go of a target, which no sheet may show any more. Returns whether it was there.

## Window.catch

```blood
pub fn Window.catch(mut w: Window, room: rubra.draw.SurroundingsId) needs { Host } fails { Problem }
```

Catches what stands around a room of `picture`, so that mirrors, wet ground and all else that is smooth in
it show that. What is in `picture` now is what will be seen: put everything in but the mirrors themselves,
catch it, and go on with them. Do it again when something moved that has to be seen. It takes as long as
six pictures with few dots.

```blood
if window.picture.keep_surroundings(room) is .Some(hall) { window.catch(hall)? }
```

## Classes

```blood
pub extern service Classes { .. }
```

Classes that are made while the game runs.

## CAN_QUIT

```blood
pub const CAN_QUIT: bool = true
```

Whether a game can end itself here, for `rubra.game.Play.can_quit`. As a page in a browser it is false.

## Host

```blood
pub bundle Host = {
    std.sys.Host, rubra.metal.Metal, Cocoa, Classes, Loudspeaker, Gamepads, Shaking, FilePanels
    Drops, Links, Started, AsStarted, GameFiles
}
```

Everything that a game with a window needs of the computer. `main` provides it.

## Window

```blood
pub struct Window {
    /// What the player did since the last frame.
    pub input: rubra.input.Input
    /// What is seen. It is empty again in each frame, but for the meshes that it keeps.
    pub picture: rubra.draw.Picture
    /// What lies flat over that, such as the score, or a whole flat game. It is empty again in each frame as
    /// well, and always as large as the window.
    pub sheet: rubra.draw2d.Sheet
    /// What is heard. Add sounds to it once, and play them.
    pub mixer: rubra.audio.Mixer
    /// Seconds since the last frame.
    pub seconds: f32
    /// The size of the inside in points, which are the same on every display.
    pub wide: f32
    pub high: f32
    /// How many dots a point has along each side: 2 on a sharp display.
    pub sharpness: f32
    /// Whether the size or the sharpness changed since the last frame.
    pub was_resized: bool
    /// Whether anything of the window can be seen, and whether keys go to it.
    pub is_seen: bool
    pub is_in_front: bool
    /// The time since the window was opened, and how many frames there are in a second.
    pub clock: rubra.core.Clock
}
```

An open window: what the player does, what is seen, and what is heard.

## open

```blood
pub fn open(title: str, wide: f32 = 1280.0, high: f32 = 800.0) -> Option<Window> needs { Host }
```

Opens a window of so many points. Nothing comes back only when there can be no window, and then it is
printed why. Without a loudspeaker the game goes on in silence, which is printed as well.

## Window.next_frame

```blood
pub fn Window.next_frame(mut w: Window) -> bool needs { Host }
```

Begins the next frame, and waits for it when the window cannot be seen. Returns false once the player
closed the window. The loop then ends by itself, so that a game can still save.

## Window.wants_close

```blood
pub fn Window.wants_close(w: Window) -> bool
```

Whether the player wants to close the window. It closes with the next frame, unless `stay` is called.

```blood
if window.wants_close() && !is_saved { window.stay() }
```

## Window.stay

```blood
pub fn Window.stay(mut w: Window)
```

Keeps the window open that the player wanted to close, for a question such as "Quit without saving?".

## Window.quit

```blood
pub fn Window.quit(mut w: Window)
```

Closes the window with the next frame, as when the player chose "Quit" in a menu.

## Window.show

```blood
pub fn Window.show(mut w: Window) needs { Host }
```

Shows the picture. It waits until the screen takes the next picture, so that a
game goes on exactly as fast as that.

## Window.shoot

```blood
pub fn Window.shoot(mut w: Window) -> rubra.draw.Shot needs { Host } fails { Problem }
```

The picture of this frame with every dot, such as for a file.

## Window.card_seconds

```blood
pub fn Window.card_seconds(w: Window) -> f64
```

Seconds that the graphics card worked on one of the last pictures.

## Window.set_title

```blood
pub fn Window.set_title(w: Window, title: str) needs { Host }
```

Gives the window another title.

## Window.set_size

```blood
pub fn Window.set_size(w: Window, wide: f32, high: f32) needs { Host } requires wide >= 1.0 && high >= 1.0
```

Makes the inside this large, in points.

## Window.is_full_screen

```blood
pub fn Window.is_full_screen(w: Window) -> bool needs { Host }
```

Whether the window fills the whole screen.

## Window.set_full_screen

```blood
pub fn Window.set_full_screen(w: Window, yes: bool) needs { Host }
```

Lets the window fill the whole screen, or be a window again. macOS takes a moment for it.

## Window.close

```blood
pub fn Window.close(move w: Window) needs { Host }
```

Closes the window and lets go of everything. The mouse gets its pointer back.

## Window.clipboard

```blood
pub fn Window.clipboard(_: Window) -> Option<str> needs { Cocoa }
```

The text in the clipboard, or nothing when there is none. The clipboard belongs to the whole computer, and
is asked of the window so that a game does it in the same way in a test.

## Window.set_clipboard

```blood
pub fn Window.set_clipboard(_: Window, text: str) -> bool needs { Cocoa }
```

Puts a text into the clipboard. Returns whether macOS took it.

## clipboard

```blood
pub fn clipboard() -> Option<str> needs { Cocoa }
```

The text in the clipboard, or nothing when there is none.

## set_clipboard

```blood
pub fn set_clipboard(text: str) -> bool needs { Cocoa }
```

Puts a text into the clipboard. Returns whether macOS took it.
