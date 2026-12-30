# rubra.metal

Everything that a game can use. How to use it is on [its page](../../pkg/metal/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Obj

```blood
@derive(Copy)
pub struct Obj { priv raw: u64 }
```

An object of Apple's.

## Obj.is_same

```blood
pub fn Obj.is_same(a: Obj, b: Obj) -> bool
```

Whether two are the same object.

## Metal

```blood
pub extern service Metal { .. }
```

Apple's Metal. The `main` of a game provides it, or the package for its system does.

## Problem

```blood
pub struct Problem { pub why: str }
```

Why the card cannot do something.

## Canvas

```blood
pub struct Canvas {
}
```

Something to draw on that nobody sees, for files, tests and measurements. Keep it for as long as
pictures of this size are drawn.

## Card.canvas

```blood
pub fn Card.canvas(card: Card, wide: u64, high: u64) -> Canvas needs { Metal } fails { Problem }
```

A canvas with so many dots.

## Card.paint

```blood
pub fn Card.paint(
    mut card: Card,
    mut canvas: Canvas,
    picture: rubra.draw.Picture,
) needs { Metal } fails { Problem }
```

Draws a picture, in the place of what was there. It does not wait until the card is done with it, but for
the picture before the last one.

## Card.paint_both

```blood
pub fn Card.paint_both(
    mut card: Card,
    mut canvas: Canvas,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
) needs { Metal } fails { Problem }
```

Draws a picture with a sheet over it, such as the score.

## Card.paint_sheet

```blood
pub fn Card.paint_sheet(
    mut card: Card,
    mut canvas: Canvas,
    sheet: rubra.draw2d.Sheet,
) needs { Metal } fails { Problem }
```

Draws a sheet alone, on black.

## Card.finish

```blood
pub fn Card.finish(mut card: Card, canvas: Canvas) needs { Metal } fails { Problem }
```

Waits until the card has drawn everything on a canvas.

## Card.read

```blood
pub fn Card.read(mut card: Card, canvas: Canvas) -> rubra.draw.Shot needs { Metal } fails { Problem }
```

What is on a canvas now.

## Canvas.close

```blood
pub fn Canvas.close(move canvas: Canvas) needs { Metal }
```

Lets go of a canvas.

## Card.shoot

```blood
pub fn Card.shoot(
    mut card: Card,
    picture: rubra.draw.Picture,
    wide: u64,
    high: u64,
) -> rubra.draw.Shot needs { Metal } fails { Problem }
```

Draws a single picture without a window, and waits until it is there.

## Card.shoot_both

```blood
pub fn Card.shoot_both(
    mut card: Card,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
    wide: u64,
    high: u64,
) -> rubra.draw.Shot needs { Metal } fails { Problem }
```

Draws a single picture with a sheet over it, and waits until it is there.

## Card.shoot_sheet

```blood
pub fn Card.shoot_sheet(
    mut card: Card,
    sheet: rubra.draw2d.Sheet,
    wide: u64,
    high: u64,
) -> rubra.draw.Shot needs { Metal } fails { Problem }
```

Draws a sheet alone on black, with so many dots, and waits until it is there. `Sheet.sharpness` says how
many dots a point has.

## Card

```blood
pub struct Card {
}
```

The graphics card, ready to draw. Open it once and keep it.

## open

```blood
pub fn open() -> Card needs { Metal } fails { Problem }
```

Opens the graphics card of this computer.

## Card.close

```blood
pub fn Card.close(move card: Card) needs { Metal }
```

Lets go of the card and of everything on it.

## Card.seconds

```blood
pub fn Card.seconds(card: Card) -> f64
```

Seconds that the card itself worked on the last picture.

## Card.catch

```blood
pub fn Card.catch(
    mut card: Card,
    mut picture: rubra.draw.Picture,
    room: rubra.draw.SurroundingsId,
) needs { Metal } fails { Problem }
```

Looks from the middle of a room to all sides, so that everything smooth in it shows what stands around.
What is in `picture` now is what will be seen, so leave the mirrors themselves out, or they stand in the
way. Do it again when something moved that has to be seen. It takes as long as six pictures with few dots.

```blood
if window.picture.keep_surroundings(room) is .Some(hall) { window.catch(hall)? }
```

## Screen

```blood
pub struct Screen {
    pub layer: Obj
}
```

The part of a window that is drawn on. The package for a system puts its `layer` into the window.

## Card.screen

```blood
pub fn Card.screen(card: Card) -> Screen needs { Metal }
```

Something to draw on for a window.

## Card.show

```blood
pub fn Card.show(
    mut card: Card,
    mut screen: Screen,
    picture: rubra.draw.Picture,
    sheet: rubra.draw2d.Sheet,
    wide: u64,
    high: u64,
) -> bool needs { Metal } fails { Problem }
```

Draws a picture with a sheet over it, with so many dots, and puts it on the screen as soon as that is
ready for it. So the game goes on as fast as the screen shows pictures. Returns whether there was a screen
to draw on: there is none while the window cannot be seen.

## Screen.close

```blood
pub fn Screen.close(move screen: Screen) needs { Metal }
```

Lets go of a screen.

## Card.target

```blood
pub fn Card.target(
    mut card: Card,
    wide: u64,
    high: u64,
    kind: rubra.draw2d.TargetKind = rubra.draw2d.TargetKind {},
) -> rubra.draw2d.Target needs { Metal } fails { Problem }
```

Makes a picture of so many dots to draw into. It is empty and seen through at first, and lasts until
`drop_target`.

```blood
let map = card.target(200, 200)?
card.paint_into(map, seen_from_above)?
let on_sheet = sheet.keep_target(map)
```

## Card.has_target

```blood
pub fn Card.has_target(card: Card, target: rubra.draw2d.Target) -> bool
```

Whether a target is still there.

## Card.drop_target

```blood
pub fn Card.drop_target(mut card: Card, target: rubra.draw2d.Target) -> bool needs { Metal }
```

Lets go of a target. A sheet that still shows it cannot be drawn. Returns whether it was there.

## Card.paint_into

```blood
pub fn Card.paint_into(
    mut card: Card,
    target: rubra.draw2d.Target,
    picture: rubra.draw.Picture,
) needs { Metal } fails { Problem }
```

Draws a 3D picture into a target, in the place of what was there. Where nothing is it can be seen through
when `picture.sky` is a plain colour that is not solid, such as `Colour.BLANK`.

## Card.paint_sheet_into

```blood
pub fn Card.paint_sheet_into(
    mut card: Card,
    target: rubra.draw2d.Target,
    sheet: rubra.draw2d.Sheet,
) needs { Metal } fails { Problem }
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
) needs { Metal } fails { Problem }
```

Draws a 3D picture into a target with a sheet over it, which may have effects.

## Card.read_target

```blood
pub fn Card.read_target(
    mut card: Card,
    target: rubra.draw2d.Target,
) -> rubra.draw.Shot needs { Metal } fails { Problem }
```

What is in a target now, as a picture for a file or a test. Light beyond white becomes white.
