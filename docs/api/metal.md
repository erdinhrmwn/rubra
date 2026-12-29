# rubra.metal

Everything that a game can use. How to use it is on [its page](../../pkg/metal/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Obj

```blood
@derive(Copy)
pub struct Obj { priv raw: u64 }
```

An object of Apple's.

## Problem

```blood
pub struct Problem { pub why: str }
```

Why the card cannot do something.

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

## Card.shoot

```blood
pub fn Card.shoot(
    mut card: Card,
    picture: rubra.draw.Picture,
    wide: u64,
    high: u64,
) -> Shot needs { Metal } fails { Problem }
```

Draws a picture without a window, and waits until it is there.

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
