# rubra.web

Everything that a game can use. How to use it is on [its page](../../pkg/web/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Browser

```blood
pub shareable extern service Browser { .. }
```

What only a browser can do. Things on the card are known by numbers, and 0 is the picture of the screen.

## Console

```blood
pub layer Console: std.sys.Stdio needs { Browser } {
    fn read_in(mut _: std.bytes.Bytes) -> u64 fails { std.sys.IoError } { 0 }
    fn write_out(bytes: [u8]) fails { std.sys.IoError } { Browser.say(bytes) }
    fn write_err_bytes(bytes: [u8]) fails { std.sys.IoError } { Browser.say(bytes) }
    fn eprintln(text: str) { Browser.say(std.bytes.of_str(text)) }
    fn is_tty(_: i32) -> bool { false }
}
```

The console of the browser, for everything that a program prints.

## PageClock

```blood
pub layer PageClock: std.sys.Clock needs { Browser } {
    fn now() -> u64 { (Browser.now() * 1.0e6).to_u64() }
    fn wall() -> std.time.Timestamp { std.time.Timestamp { ns: (Browser.wall() * 1.0e6).to_i64() } }
    fn zone_offset(_: std.time.Timestamp) -> i64 fails { std.sys.IoError } { 0 }
    fn sleep(_: std.time.Duration) {}
}
```

The clock of the browser. Nothing can sleep there but in `next_frame`.

## GameFiles

```blood
pub layer GameFiles: rubra.core.Files needs { Browser } {
    fn read(name: str) -> Vec<u8> fails { rubra.core.FileProblem } {
        rubra.core.check_name(name)?
        let .Some(bytes) = file_of_page(name) else {
            fail rubra.core.FileProblem { file: name.clone(), why: "there is no such file beside the game" }
        }
        bytes
    }
    fn stamp(name: str) -> u64 { if Browser.file_size(std.bytes.of_str(name)) < 0 { 0 } else { 1 } }
    fn list(folder: str) -> Vec<str> {
        let all = std.text.from_utf8(file_of_page("") ?? []) ?? ""
        let begin = "$folder/"
        [ name.clone() for name in all.lines() if name.starts_with(begin) ]
    }
    fn recall(name: str) -> Option<Vec<u8>> fails { rubra.core.FileProblem } {
        rubra.core.check_name(name)?
        file_of_page("$KEPT_NAMES$name")
    }
    fn keep(name: str, bytes: [u8]) fails { rubra.core.FileProblem } {
        rubra.core.check_name(name)?
        judge_keeping(name, Browser.keep(std.bytes.of_str(name), bytes))?
    }
    fn forget(name: str) fails { rubra.core.FileProblem } {
        rubra.core.check_name(name)?
        judge_keeping(name, Browser.forget(std.bytes.of_str(name)))?
    }
}
```

The files beside the game. The page has fetched all of them before the game begins.

## Host

```blood
pub bundle Host = { Browser, Console, PageClock, GameFiles }
```

Everything that a game on a page needs of the browser. `main` provides it.

## Card

```blood
pub struct Card {
}
```

The graphics card of a browser, ready to draw. A window has one.

## Card.shoot

```blood
pub fn Card.shoot(
    mut card: Card,
    picture: rubra.draw.Picture,
    wide: u64,
    high: u64,
) -> rubra.draw.Shot needs { Browser } fails { Problem }
```

Draws a single picture for itself, and returns its dots.

## Card.shoot_both

```blood
pub fn Card.shoot_both(
    mut card: Card,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
    wide: u64,
    high: u64,
) -> rubra.draw.Shot needs { Browser } fails { Problem }
```

Draws a single picture with a sheet over it.

## Card.shoot_sheet

```blood
pub fn Card.shoot_sheet(
    mut card: Card,
    sheet: rubra.draw2d.Sheet,
    wide: u64,
    high: u64,
) -> rubra.draw.Shot needs { Browser } fails { Problem }
```

Draws a sheet alone on black.

## Card.close

```blood
pub fn Card.close(move card: Card) needs { Browser }
```

Lets go of everything that is on the card. The page keeps the card itself.

## Card.catch

```blood
pub fn Card.catch(
    mut card: Card,
    mut picture: rubra.draw.Picture,
    room: rubra.draw.SurroundingsId,
) needs { Browser } fails { Problem }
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
    /// By what `read` finds it on this page. A browser does not say where a file really lies.
    pub path: str
}
```

A file that was dropped onto the page. What is in it comes from outside, so look at it with care.

## FileQuestion

```blood
pub struct FileQuestion {
    /// Browsers show no sentence of a game beside the files.
    pub text: str = ""
    /// Which files can be chosen, by the end of their names, such as "png". Without any it is every file.
    pub endings: Vec<str> = []
    /// These two mean nothing to a browser.
    pub folder: str = ""
    pub name: str = ""
    /// Whether several can be chosen at once.
    pub is_many: bool = false
    /// Whether a folder is wanted. A page cannot ask for one.
    pub is_folder: bool = false
}
```

What the player is asked for.

## Window.dropped

```blood
pub fn Window.dropped(mut w: Window) -> Vec<Dropped>
```

The files that were dropped onto the page since the game last asked. They come only once.

## Dropped.read

```blood
pub fn Dropped.read(file: Dropped) -> Vec<u8> needs { Browser } fails { rubra.core.FileProblem }
```

What is in the file. The page has read it already.

## Window.ask_for_files

```blood
pub fn Window.ask_for_files(
    mut w: Window,
    question: FileQuestion = FileQuestion {},
) -> bool needs { Host }
```

Asks the player to choose files. Returns false when that is open already, or when the browser refuses it:
it has to be right after a click or a key.

## Window.ask_where_to_save

```blood
pub fn Window.ask_where_to_save(
    mut _: Window,
    question: FileQuestion = FileQuestion {},
) -> bool needs { Host }
```

A page has no place where it could save a file, so this always returns false. What a player shall take
along can be a code for the clipboard.

## Window.is_asking

```blood
pub fn Window.is_asking(w: Window) -> bool
```

Whether the player is still choosing.

## Window.chosen

```blood
pub fn Window.chosen(mut w: Window) -> Option<Vec<str>> needs { Host }
```

What the player chose, once. There is nothing in it when the player wanted nothing. `Dropped` reads such a
file: `Dropped { name: path, path }.read()`.

## Window.clipboard

```blood
pub fn Window.clipboard(_: Window) -> Option<str> needs { Browser }
```

The text in the clipboard. When it was not pasted with the keys for that, the browser asks the player
first, and the game waits for the answer.

## Window.set_clipboard

```blood
pub fn Window.set_clipboard(_: Window, text: str) -> bool needs { Browser }
```

Puts a text into the clipboard. Browsers allow it right after a click or a key. Returns whether this one
has a clipboard at all, as it only says later whether it took the text.

## clipboard

```blood
pub fn clipboard() -> Option<str> needs { Browser }
```

The same as `Window.clipboard` without a window.

## set_clipboard

```blood
pub fn set_clipboard(text: str) -> bool needs { Browser }
```

The same as `Window.set_clipboard` without a window.

## Window.open_link

```blood
pub fn Window.open_link(mut w: Window, address: str) -> bool needs { Host }
```

Opens an address in a new page. It only takes what `rubra.core.is_link` allows, and only within a second
after the player pressed a key or a button, once for each time. Returns whether it did.

## Card.target

```blood
pub fn Card.target(
    mut card: Card,
    wide: u64,
    high: u64,
    kind: rubra.draw2d.TargetKind = rubra.draw2d.TargetKind {},
) -> rubra.draw2d.Target needs { Browser } fails { Problem }
```

Makes a picture of so many dots to draw into. It is empty and seen through at first, and lasts until
`drop_target`.

## Card.has_target

```blood
pub fn Card.has_target(card: Card, target: rubra.draw2d.Target) -> bool
```

Whether a target is still there.

## Card.drop_target

```blood
pub fn Card.drop_target(mut card: Card, target: rubra.draw2d.Target) -> bool needs { Browser }
```

Lets go of a target. A sheet that still shows it cannot be drawn. Returns whether it was there.

## Card.paint_into

```blood
pub fn Card.paint_into(
    mut card: Card,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
) needs { Browser } fails { Problem }
```

Draws a 3D picture into a target, in the place of what was there. Where nothing is it can be seen through
when `picture.sky` is a plain colour that is not solid, such as `Colour.BLANK`.

## Card.paint_sheet_into

```blood
pub fn Card.paint_sheet_into(
    mut card: Card,
    target: rubra.draw2d.Target,
    sheet: rubra.draw2d.Sheet,
) needs { Browser } fails { Problem }
```

Draws a sheet into a target, in the place of what was there. Where nothing is it can be seen through. The
sheet may show the target itself, as it was before, to go on with that.

## Card.paint_both_into

```blood
pub fn Card.paint_both_into(
    mut card: Card,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
) needs { Browser } fails { Problem }
```

Draws a 3D picture into a target with a sheet over it, which may have effects.

## Card.read_target

```blood
pub fn Card.read_target(
    mut card: Card,
    target: rubra.draw2d.Target,
) -> rubra.draw.Shot needs { Browser } fails { Problem }
```

What is in a target now, as a picture for a file or a test. Light beyond white becomes white.

## Window.target

```blood
pub fn Window.target(
    mut w: Window,
    wide: u64,
    high: u64,
    kind: rubra.draw2d.TargetKind = rubra.draw2d.TargetKind {},
) -> rubra.draw2d.Target needs { Host } fails { Problem }
```

Makes a picture of so many dots to draw into, such as a map or the screen of a television. It lasts until
`drop_target`.

```blood
let map = window.target(200, 200)?
window.paint_into(map, seen_from_above)?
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

Draws a sheet into a target at once, in the place of what was there.

## Window.paint_both_into

```blood
pub fn Window.paint_both_into(
    mut w: Window,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
) needs { Host } fails { Problem }
```

Draws a 3D picture into a target at once, with a sheet over it.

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

## CAN_QUIT

```blood
pub const CAN_QUIT: bool = false
```

Whether a game can end itself here, for `rubra.game.Play.can_quit`. A page cannot.

## Problem

```blood
pub struct Problem { pub why: str }
```

Why something could not be done.

## Window

```blood
pub struct Window {
    /// What the player did since the last frame.
    pub input: rubra.input.Input
    /// What is seen. It is empty again in each frame, but for the meshes that it keeps.
    pub picture: rubra.draw.Picture
    /// What lies flat over that. It is empty again in each frame, and as large as the page.
    pub sheet: rubra.draw2d.Sheet
    /// What is heard.
    pub mixer: rubra.audio.Mixer
    /// Seconds since the last frame.
    pub seconds: f32
    /// The size of the page in points, which are the same on every display.
    pub wide: f32
    pub high: f32
    /// How many dots a point has along each side: 2 on a sharp display.
    pub sharpness: f32
    /// Whether the size or the sharpness changed since the last frame.
    pub was_resized: bool
    /// Whether anything of the page can be seen, and whether keys go to it.
    pub is_seen: bool
    pub is_in_front: bool
    /// The time since the page was opened, and how many frames there are in a second.
    pub clock: rubra.core.Clock
}
```

The page: what the player does, what is seen, and what is heard. It has the names of a window of
`rubra.macos`.

## open

```blood
pub fn open(title: str, wide: f32 = 1280.0, high: f32 = 800.0) -> Option<Window> needs { Host }
```

Takes the page for a game. The size is that of the page, whatever is asked for. Nothing comes back only
when nothing can be drawn there, and then the page says why.

## Window.next_frame

```blood
pub fn Window.next_frame(mut w: Window) -> bool needs { Host }
```

Begins the next frame. The browser puts the program aside until that is due, and while nobody sees the
page. Returns false once the game wanted to end.

## Window.wants_close

```blood
pub fn Window.wants_close(w: Window) -> bool
```

Whether the game wants to end after this frame.

## Window.stay

```blood
pub fn Window.stay(mut w: Window)
```

Goes on after all.

## Window.quit

```blood
pub fn Window.quit(mut w: Window)
```

Ends the game with the next frame. The page stays, with its last picture.

## Window.show

```blood
pub fn Window.show(mut w: Window) needs { Host }
```

Draws the picture onto the page, and mixes what is heard next.

## Window.shoot

```blood
pub fn Window.shoot(mut w: Window) -> rubra.draw.Shot needs { Host } fails { Problem }
```

The picture of this frame as dots, for tests and for pictures that a player keeps.

## Window.card_seconds

```blood
pub fn Window.card_seconds(_: Window) -> f64
```

A browser does not tell how long the graphics card worked, so this is always 0.

## Window.set_size

```blood
pub fn Window.set_size(_: Window, wide: f32, high: f32) requires wide >= 1.0 && high >= 1.0
```

The page is as large as the browser has it, so this changes nothing.

## Window.set_title

```blood
pub fn Window.set_title(_: Window, title: str) needs { Host }
```

Writes something else above the page.

## Window.is_full_screen

```blood
pub fn Window.is_full_screen(w: Window) -> bool
```

Whether the page fills the whole screen.

## Window.set_full_screen

```blood
pub fn Window.set_full_screen(w: Window, yes: bool) needs { Host }
```

Lets the page fill the whole screen, or no longer. A browser refuses it unless the player has just clicked
or pressed a key, and Escape always ends it.

## Window.close

```blood
pub fn Window.close(move w: Window) needs { Host }
```

Lets go of the page. Nothing more is drawn on it.
