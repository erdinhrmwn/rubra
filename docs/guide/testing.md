# Playing in a test

At the end of this page the computer plays your game each time you have changed something, and tells you when it can no longer be won.

You change how high the hero jumps, and three levels later there is a coin that nobody reaches. By hand you find that after an hour. A test finds it in a second.

## What is there already

`rubra new` has written `main_tests.blood` beside the game. Run it:

```bash
rubra test first
```

It opens no window and makes no sound. `rubra.headless.open` gives a window that nobody sees, with the same `input`, `picture`, `sheet` and `mixer`, and the test is the player.

This works because the game is divided: `frame` knows no window. Whatever you write into `main` cannot be tested, so write as little there as you can.

## Press keys, and look what comes of it

A game that is as small as this shows how each test goes:

```blood
priv struct Game { stage: rubra.scene.Stage, hero: rubra.core.Entity }

priv fn new_game() -> Game {
    let stage = rubra.scene.Stage.new()
    stage.add(rubra.physics.Body.fixed(.Box(math.Vec3.new(50.0, 1.0, 50.0)), math.Vec3.NEG_Y))
    Game { hero: stage.add_walker(math.Vec3.ZERO), stage }
}

priv fn frame(mut game: Game, input: rubra.input.Input, seconds: f32) {
    if input.was_pressed(.Space) { game.stage.jump(game.hero) }
    game.stage.advance(seconds)
}

test "a jump is higher than a crate, and lower than a wall" {
    let window = rubra.headless.open("First")
    let game = new_game()
    let highest: f32 = 0.0
    window.input.press(.Space)
    while window.next_frame() && window.clock.frames <= 60 {
        frame(mut game, window.input, window.seconds)
        highest = highest.max((game.stage.position(game.hero) ?? math.Vec3.ZERO).y)
        window.show()
    }
    assert highest > 1.0 && highest < 2.0
}
```

- `press` holds a key until `release`.
- Each round of the loop is a sixtieth of a second for the game, however long the computer takes. So 60 of them are a second, and a test plays a minute in a moment.
- **`assert` says what has to be true.** Write the numbers from what a player needs: a crate is 1 metre high, and a wall 2.

Now make `jump_speed` smaller, and run it again. That a test fails when it should is worth a look each time.

## Somebody who plays by themselves

To win a level, somebody has to run to each coin. Such a player needs one rule: go to what is nearest.

<!-- at hand: mut stage: rubra.scene.Stage, hero: rubra.core.Entity, coins: Vec<rubra.core.Entity> -->
```blood
let me = stage.position(hero) ?? math.Vec3.ZERO
let nearest = math.Vec3.X.scale(1_000.0)
for coin in coins {
    let way = (stage.position(coin) ?? me).sub(me)
    if way.length() < nearest.length() { nearest = way }
}
stage.steer(hero, nearest.normalize_or_zero().scale(4.6))
```

Do that in every frame until there are no coins left, and stop after two minutes: then the level cannot be won. [The tests of Coins](../../examples/coins/main_tests.blood) do it for ten meadows, with jumps onto stones.

## Look at the picture

```blood
test "the hat of the hero is seen in the middle" {
    let window = rubra.headless.open("First", 160.0, 100.0)
    assert window.next_frame()
    window.picture.look(math.Vec3.new(0.0, 1.0, 5.0), math.Vec3.Y)
    window.picture.cube(math.Vec3.Y, 1.0, rubra.core.Colour.RED, rubra.draw.UNLIT)
    let shot = window.shoot()?
    assert shot.at(80, 50) == rubra.core.Colour.RED
}
```

`shot.to_png()` gives the bytes of a file, when you want to see for yourself what a test sees. Pictures are drawn without a graphics card and take their time, so make them small.

## What is worth a test

- [ ] Each level can be won, and lost if it can be lost.
- [ ] Nobody gets out of the level, however they jump.
- [ ] What was saved is there again, and a damaged file does not end the game: `rubra.core.MemoryFiles` keeps files in memory.
- [ ] Whatever was broken once. First a test that fails, then the repair.

How it feels to jump is nothing for a test. For that, play.

## Try this

Write a test that holds W for ten seconds, and look that the hero is still on the ground at the end. You see that it is right when it fails after you have made the ground smaller, with 5 in place of 50.
