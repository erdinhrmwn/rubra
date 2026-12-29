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

## Card.finish

```blood
pub fn Card.finish(mut card: Card, canvas: Canvas) needs { Metal } fails { Problem }
```

Waits until the card has drawn everything on a canvas.

## Card.read

```blood
pub fn Card.read(mut card: Card, canvas: Canvas) -> Shot needs { Metal } fails { Problem }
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
) -> Shot needs { Metal } fails { Problem }
```

Draws a single picture without a window, and waits until it is there.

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
    wide: u64,
    high: u64,
) -> bool needs { Metal } fails { Problem }
```

Draws a picture with so many dots, and puts it on the screen as soon as that is ready for it. So the game
goes on as fast as the screen shows pictures. Returns whether there was a screen to draw on: there is none
while the window cannot be seen.

## Screen.close

```blood
pub fn Screen.close(move screen: Screen) needs { Metal }
```

Lets go of a screen.

## Shot

```blood
pub struct Shot { pub wide: u64, pub high: u64, pub dots: Vec<u8> }
```

The dots of a picture, row after row from the top, with red, green, blue and how solid each is.

## Shot.at

```blood
pub fn Shot.at(shot: Shot, x: u64, y: u64) -> rubra.core.Colour requires x < shot.wide && y < shot.high
```

The colour of a dot, from 0 to 255 for each part.

## Shot.to_png

```blood
pub fn Shot.to_png(shot: Shot) -> Vec<u8> fails { Problem }
```

The picture as a PNG file.
