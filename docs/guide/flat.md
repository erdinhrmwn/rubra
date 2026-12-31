# A flat game

At the end of this page somebody runs from the left to the right over land that you have drawn with letters, jumps up through platforms, and picks up coins.

Begin it with its own command, and play it:

```bash
rubra new hop --flat
rubra play hop
```

It is divided like [the one in 3D](begin.md#what-is-in-it), and has the same menus. What is different is the stage: `rubra.scene2d`, seen from the side.

- **`y` grows down.** The ground is at 0, and one metre above it is -1.
- **12 metres go from the upper edge to the lower one**, in a window of any size. So everybody sees the same amount.
- **`play.draw` comes last.** The stage and the menu lie on the same sheet, and the menu has to be on top.

## Land made of letters

This goes to the end of `main.blood`. Each letter is a square of one metre:

```blood
priv const LAND: str = """
    ............................
    ..............ooo...........
    .............=====..........
    ....o...o...............o...
    ...===.===.........o...###..
    ..................###.####..
    ############..##############
    ############..##############
    """

/// Puts the land onto the stage, and gives back the coins.
priv fn add_land(mut stage: rubra.scene2d.Stage) -> Vec<rubra.core.Entity> {
    let earth = rubra.core.Colour.new(110, 80, 60)
    stage.add_tile(rubra.scene2d.TileKind { mark: '#', colour: earth, solid: .Full })
    stage.add_tile(rubra.scene2d.TileKind { mark: '=', colour: rubra.core.Colour.WHITE, solid: .Platform })

    // The upper left corner of the land. Its ground is seven rows further down, at 0.
    let corner = math.Vec2.new(-4.0, -6.0)
    let places: Vec<math.Vec2> = []
    let map = stage.read_map(LAND) { mark, at => if mark == 'o' { places.push(at.add(corner)) } }
    stage.add_map(move map, corner)

    let look = rubra.scene2d.Look { shows: .Shape(.Ball(0.25)), colour: rubra.core.Colour.GOLD }
    [ stage.add(rubra.physics2d.Body.area(.Ball(0.4), at), look) for at in places ]
}
```

In `new_game` one line takes the place of the two with `Body.fixed`:

<!-- at hand: mut stage: rubra.scene2d.Stage, add_land: (mut rubra.scene2d.Stage) -> Vec<rubra.core.Entity> -->
```blood
let coins = add_land(mut stage)
```

Give `Game` a field `coins: Vec<rubra.core.Entity>`, and write `coins` into the last line of `new_game`, where the others stand. `#` is solid from all sides. Through `=` one jumps from below, and stands on it from above. Change the land and play again: that is how such levels are made.

## Pick them up

Behind `game.stage.advance` in `frame`. There it is `game.stage` and `game.coins`:

<!-- at hand: mut stage: rubra.scene2d.Stage, mut coins: Vec<rubra.core.Entity> -->
```blood
for i in 0..stage.entered.len() {
    let coin = stage.entered[i].area
    stage.take_away(coin)
    coins.retain({ other => other != coin })
}
```

Whoever falls into the gap has to come back. This goes behind it:

<!-- at hand: mut stage: rubra.scene2d.Stage, hero: rubra.core.Entity -->
```blood
if stage.position(hero) is .Some(place) && place.y > 10.0 { stage.stand(hero, math.Vec2.ZERO) }
```

## Pictures

Put a picture of 16 by 24 dots into `games/hop/pictures/hero.png`, and this into `main`, above the loop:

<!-- at hand: mut window: rubra.macos.Window, mut stage: rubra.scene2d.Stage, hero: rubra.core.Entity; needs: rubra.macos.Host -->
```blood
let assets = rubra.game.Assets.new()
let sharp = rubra.draw2d.Look { is_blocky: true }
let image = assets.picture(mut window.sheet, "pictures/hero.png", sharp)
let picture = rubra.scene2d.Picture { image, size: math.Vec2.new(1.2, 1.8) }
stage.looks.insert(hero, rubra.scene2d.Look { shows: .Picture(picture) })
```

`is_blocky` keeps the dots of small pictures as squares. The size is in metres, and somebody who runs to the left is mirrored by themselves. One that moves its legs needs a row of pictures: [`rubra.scene2d`](../../pkg/scene2d/README.md#let-somebody-run) has that, and tiles with pictures as well. Instead of a row of pictures a figure can have [bones](../../pkg/draw2d/README.md#move-a-figure-with-bones), and [lamps](../../pkg/draw2d/README.md#light-it-with-lamps) throw shadows behind walls: `rubra play tour` shows both in "Paper people".

## Try this

Make the platforms with a lift among them: `stage.send` lets any thing go its way, and [the page of `rubra.scene2d`](../../pkg/scene2d/README.md#send-a-lift) has an example. You see that it is right when the hero stands on it and is taken along, without sliding.
