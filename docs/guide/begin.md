# Begin

At the end of this page you have a game of your own: somebody runs over green ground and jumps onto a block, with a first menu, a pause and settings. And you have changed it.

You need a Mac with an Apple chip, [Blood](https://blood-lang.org) 0.0.28, and Apple's command line tools. For those run `xcode-select --install`.

## Begin a game

Fetch Rubra and build its command, once:

```bash
git clone https://github.com/erdinhrmwn/rubra
cd rubra
blood toolchain install 0.0.28
BLOOD_TOOLCHAIN=0.0.28 blood build tools.main -o rubra && ./rubra install
```

Rubra is made for Blood 0.0.28. `blood toolchain install 0.0.28` gets it when you do not have it, and `BLOOD_TOOLCHAIN=0.0.28` takes it when yours is newer.

That makes the command `rubra`. Now begin a game, and play it:
```bash
rubra new first
rubra play first
```

A window opens. Choose "Play", run with W A S D or the arrows, and jump with Space. Escape opens the pause.

When it says that `rubra` is not found, `~/.local/bin` is not among the folders where programs are looked for. Until it is, write `./rubra` in the folder of Rubra.

## What is in it

The game is `games/first/main.blood`, and it is yours. Git does not look at it. This is all of it:

<!-- opens a window -->
```blood
/// Somebody runs over green ground, and jumps onto a block. Change it into a game of your own.
namespace first

/// Everything that the game remembers from one frame to the next.
priv struct Game {
    play: rubra.game.Play<u8>
    stage: rubra.scene.Stage
    camera: rubra.camera.Camera
    hero: rubra.core.Entity
}

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("first") else { return 1 }
        let game = new_game()
        while window.next_frame() {
            let wish = game.play.begin(mut window.input, mut window.sheet, window.seconds)
            if wish == .Start { game.stage.put(game.hero, math.Vec3.ZERO) }
            if wish == .Quit { window.quit() }
            if game.play.wants_full_screen() is .Some(yes) { window.set_full_screen(yes) }
            game.play.set_volumes(mut window.mixer)
            frame(mut game, window.input, mut window.picture)
            window.show()
        }
        window.close()
    }
    0
}

priv fn new_game() -> Game needs { rubra.core.Files } {
    let play = rubra.game.Play.new("first", rubra.input.Controls.new())
    let stage = rubra.scene.Stage.new()
    let ground = rubra.physics.Body.fixed(.Box(math.Vec3.new(50.0, 1.0, 50.0)), math.Vec3.NEG_Y)
    stage.add(ground, rubra.scene.Look { colour: rubra.core.Colour.GREEN })
    stage.add(rubra.physics.Body.fixed(.Box(math.Vec3.splat(0.5)), math.Vec3.new(0.0, 0.5, -4.0)))
    Game { hero: stage.add_walker(math.Vec3.ZERO), play, stage, camera: rubra.camera.Camera.new() }
}

/// One frame. It knows no window, so that a test can play the game as well.
priv fn frame(mut game: Game, input: rubra.input.Input, mut picture: rubra.draw.Picture) {
    game.stage.steer(game.hero, game.camera.along_ground(input.arrows()).scale(4.6))
    if input.was_pressed(.Space) { game.stage.jump(game.hero) }
    // While a menu is open no time goes by in here.
    game.stage.advance(game.play.seconds)
    game.camera.follow(game.stage.position(game.hero) ?? math.Vec3.ZERO, game.play.seconds)
    game.stage.draw(game.camera, mut picture)
}
```

- **`Game` is all that the game remembers**, and `main` is the only part that knows the window. `provide` gives it what it needs of the computer.
- **The loop goes round once for each picture**, 120 times a second on a fast display. `next_frame` takes in what the player did, and says no when the window was closed.
- **`game.play` has the menus.** `play.seconds` is the time since the last picture, and 0 while a menu is open. That is how a pause works: no time, and so nothing moves.
- **`game.stage` has everything that is there.** `advance` lets time go by, and `draw` shows it. More on [a page of its own](stage.md).

Beside it lies `main_tests.blood`, which plays the game without a window: `rubra test first`. [Playing in a test](testing.md) tells how.

## Change it

Try these one after the other. Each time save the file, close the window, and run `rubra play first` again.

**A second block.** Put this line into `new_game`, below that of the first one. The numbers say how far to the right, up and towards you its middle is, in metres:

<!-- at hand: mut stage: rubra.scene.Stage -->
```blood
stage.add(rubra.physics.Body.fixed(.Box(math.Vec3.splat(1.0)), math.Vec3.new(3.0, 1.0, -6.0)))
```

**A ball that is only seen.** Put this into `main`, right above `window.show()`. The hero goes through it, as it has no body:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
window.picture.ball(math.Vec3.new(-2.0, 0.5, -4.0), 0.5, rubra.core.Colour.GOLD)
```

**Look around with the mouse.** Put this at the beginning of `frame`, with `game.camera` and `game.play.seconds` in it. Keep the button of the mouse down to turn:

<!-- at hand: input: rubra.input.Input, mut camera: rubra.camera.Camera, seconds: f32 -->
```blood
if input.is_clicking(.Left) { camera.look(input, seconds) }
```

## When it does not work

`there is no game games/first` means that it has another name, or that `rubra new first` was not run. Look anything else up in [When something is wrong](wrong.md).

## Try this

Let the hero be twice as fast while Shift is held. `input.shift()` says whether it is, and 4.6 is how many metres a second they run. You see that it is right when the second block comes closer in half the time.

Next: [vectors and turns](vectors.md), or at once [a first game](coins.md).
