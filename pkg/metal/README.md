# rubra.metal

Draws with Metal for `rubra.macos` and `rubra.ios`, and makes pictures without a window.

**When to leave it out:** A game with a window never names it. The package for the system brings it.

## Smallest example

It is on [the page of `rubra.draw`](../draw/README.md), as every picture is made there.

## What it can do

### Make a picture for a file or a test

<!-- at hand: mut card: rubra.metal.Card, picture: rubra.draw.Picture; needs: rubra.metal.Metal -->
```blood
let .Ok(shot) = try card.shoot(picture, 640, 360) else { return }
let middle = shot.at(320, 180)
let .Ok(file) = try shot.to_png() else { return }
```

### Draw many pictures without a window

A `Canvas` keeps its room, and the card works on up to two pictures at once.

<!-- at hand: mut card: rubra.metal.Card, picture: rubra.draw.Picture; needs: rubra.metal.Metal -->
```blood
let .Ok(canvas) = try card.canvas(1280, 720) else { return }
for _ in 0..100 {
    let .Ok(_) = try card.paint(mut canvas, picture) else { return }
}
let .Ok(last) = try card.read(canvas) else { return }
canvas.close()
```

`card.seconds()` is how long the card itself worked on the last one.

### Put a picture into a window

`screen` makes a layer for a window, and `show` draws on it. The package for a system does that, and gives the colours a name, so that they look the same on every screen.

### When shaders are made

The card makes what nearly every game needs as it is opened, and what a picture holds, such as water, grass, shaders of the game and figures with bones, with the first picture that
it draws after that was kept, all of it at once on all cores. So a game that keeps what it needs while it loads waits for no shader later. What a game keeps in the middle of its
play, and effects and kinds of flat things that are drawn for the first time, are still made in that frame, which can then take some hundred milliseconds in a program that was just
built. Metal keeps what it has made, so later starts take a few milliseconds.

## Limits

A picture and a texture have at most 16,384 dots along each side. Edges are smooth by 4 samples for each dot. Meshes that were not drawn for 60 pictures are taken off the card, and
textures after 3,600. Pictures in BC3, BC7 and ASTC go to the card as they are, with all their sizes, and a card that lacks the form gets them unpacked. It was tried on a Mac with an M5
alone, which takes all three.

## How fast it is

The hall of [`bench`](../../bench/README.md), with 400 boxes, 100 figures with bones, 30 lamps, two layers of shadows and 5,000 sparks in 2560 by 1440 dots, takes 2.38 ms for each frame.
Bevy 0.20.1 takes 4.20 ms at its fastest. Measured on 1 January 2027 on a MacBook with an M5, with Blood 0.0.30.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`card.blood`](card.blood): the graphics card, and what is kept for it.
2. [`whole.blood`](whole.blood): the order in which a whole picture comes to be.
3. [`seen.blood`](seen.blood): what the eye sees.
4. [`flat.blood`](flat.blood): what lies on the sheet.
5. [`pipelines.blood`](pipelines.blood): the shaders, one for each way of drawing.

`rubra.web` and `rubra.headless` have files of the same names for the same jobs.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.shader`](../shader/README.md) and [`rubra.draw`](../draw/README.md). Of Blood's own packages: `math`, and `image` for PNG files.
