# Text and menus

At the end of this page your game writes points and a bar over the picture, asks for a level in a menu of its own, and has a page for having won.

This goes on from a game that `rubra new` has written, as in [Begin](begin.md). It has a first menu, a pause and settings already, all in `game.play`. In the pieces here `play` stands for that.

## Write over the picture

`window.sheet` is as large as the window, lies over the picture, and is empty again in each frame. This goes into the loop, above `window.show()`:

<!-- at hand: mut window: rubra.macos.Window, play: rubra.game.Play<u8>, points: u64, health: f32; needs: rubra.macos.Host -->
```blood
if play.is_playing() {
    let white = rubra.core.Colour.WHITE
    window.sheet.label("$points points", .UpperLeft, 26.0, white)
    window.sheet.bar(window.sheet.spot(.UpperRight, 200.0, 16.0), health)
    window.sheet.label("Find the door", .Lower, 20.0, white)
}
```

- `label` puts a text into a corner, to an edge or into the middle: `.UpperLeft`, `.Upper`, `.Middle` and so on. The number is how high its letters are.
- `bar` is full at 1.0 and empty at 0.0.
- **Ask `is_playing` first**, as whatever comes later lies on top, and so would lie over the menu.

White letters on a white wall cannot be read. Put something dark below them:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
let dark = rubra.core.Colour.BLACK.with_alpha(120)
window.sheet.area(rubra.draw2d.Area.new(0.0, 0.0, window.sheet.wide, 56.0), dark)
```

`with_alpha` says how solid a colour is, from 0 for nothing to 255.

## Another key for jumping

A key that the game names in its code cannot be changed by players. An act can. Give your game a list of them:

```blood
@derive(Copy, Eq)
priv enum Act { Jump, Use }

priv fn new_play() -> rubra.game.Play<Act> needs { rubra.core.Files } {
    let controls: rubra.input.Controls<Act> = rubra.input.Controls.new()
    controls.bind(.Jump, .Key(.Space))
    controls.bind(.Jump, .Button(.South))
    controls.bind(.Use, .Key(.E))
    let play = rubra.game.Play.new("First", move controls)
    play.name_act(.Jump, "Jump")
    play.name_act(.Use, "Use")
    play
}
```

In `Game` it is `rubra.game.Play<Act>` then, and `frame` asks `game.play.pressed(input, .Jump)` in place of `input.was_pressed(.Space)`. Now look into the settings: there is a page for keys, and it remembers what was chosen there. `.South` is the lower button of a gamepad.

## A page of your own

Pages of the game have numbers, which it gives them. This one lets the player choose a level. The first two lines go above the loop, and the rest right behind `play.begin`:

<!-- at hand: mut window: rubra.macos.Window, mut play: rubra.game.Play<u8>, mut level: u64; needs: rubra.macos.Host -->
```blood
let levels: u64 = 1
play.plays = .Own(levels)

if play.shows(levels) {
    play.ui.window("Which level?", 320.0)
    for i in 1u64..=3 {
        if play.ui.button("Level $i") {
            level = i
            play.open(.Playing)
        }
    }
    play.end_page(mut window.sheet)
}
```

`play.plays` is what "Play" opens. With a page there, no `.Start` comes, so begin your level where the button is asked. A button is asked for in every frame, and says in the one in which it was pressed that it was. All of it works with mouse, keys and gamepad, without another line.

## Won

<!-- at hand: mut window: rubra.macos.Window, mut play: rubra.game.Play<u8>, points: u64, is_won: bool; needs: rubra.macos.Host -->
```blood
let won: u64 = 2
if is_won && play.is_playing() { play.open(.Own(won)) }

if play.shows(won) {
    play.ui.window("All coins picked up", 320.0)
    play.ui.label("$points points")
    if play.ui.button("Levels") { play.open(.Own(1)) }
    play.end_page(mut window.sheet)
}
```

The time of the game stands still meanwhile, as `play.seconds` is 0 while a page is open. What else can stand on a page, such as sliders and lists, is on [the page of `rubra.ui`](../../pkg/ui/README.md).

## Try this

Lock the levels that nobody has reached yet: `play.ui.is_off = i > reached`, right before the button. You see that it is right when "Level 2" is grey and cannot be pressed, and the arrow keys go past it.
