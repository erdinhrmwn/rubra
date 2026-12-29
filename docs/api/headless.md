# rubra.headless

Everything that a game can use. How to use it is on [its page](../../pkg/headless/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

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
