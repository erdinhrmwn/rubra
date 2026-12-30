# A first game

At the end of this page somebody runs over a meadow, picks up twelve coins against the clock, and sends the meadow to a friend. It is a small [Coins](../../examples/coins/README.md). Play the large one first, with `rubra play coins`. You need what [Begin](begin.md) has set up. Run `rubra new meadow`, and after each step `rubra play meadow`: there is something new to see each time.

## 1. Somebody on a meadow

Put this into `games/meadow/main.blood`, in the place of all that is there. Take `main_tests.blood` away, as it plays the game that was there before:

<!-- opens a window -->
```blood
namespace meadow

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("Meadow") else { return 1 }
        let stage = rubra.scene.Stage.new()
        let ground = rubra.physics.Body.fixed(.Box(math.Vec3.new(100.0, 1.0, 100.0)), math.Vec3.NEG_Y)
        stage.add(ground, rubra.scene.Look { colour: rubra.core.Colour.GREEN })
        let hero = stage.add_walker(math.Vec3.ZERO)
        let camera = rubra.camera.Camera.new()
        while window.next_frame() {
            if window.input.is_clicking(.Left) { camera.look(window.input, window.seconds) }
            let way = camera.along_ground(window.input.arrows())
            stage.steer(hero, way.scale(5.0))
            if window.input.was_pressed(.Space) { stage.jump(hero) }
            stage.advance(window.seconds)
            camera.follow((stage.position(hero) ?? math.Vec3.ZERO).add(math.Vec3.Y), window.seconds)
            stage.draw(camera, mut window.picture)
            window.show()
        }
        window.close()
    }
    0
}
```

**The [stage](../../pkg/scene/README.md) has everything that is there**: the ground, somebody who walks, and soon the coins. You say what they should do, `advance` lets time go by, and `draw` puts all of it into the picture. `along_ground` makes W the way in which the camera looks, so keep the button of the mouse down and turn.

## 2. Twelve coins

Write this below `main`. A coin is an area: one goes through it, and the stage notices who does. The same number always gives the same meadow.

```blood
priv fn lay_coins(mut stage: rubra.scene.Stage, number: u64) -> Vec<rubra.core.Entity> {
    let random = rubra.core.Random.new(number)
    let gold = rubra.scene.Look { colour: rubra.core.Colour.GOLD }
    let coins: Vec<rubra.core.Entity> = []
    for _ in 0..12 {
        let place = math.Vec3.new(random.between(-14.0, 14.0), 0.7, random.between(-14.0, 14.0))
        coins.push(stage.add(rubra.physics.Body.area(.Ball(0.4), place), gold))
    }
    coins
}
```

Above the loop they are laid out, and in it they are picked up. `entered` has everybody who came into an area in this frame, and here nobody moves but the hero:

<!-- at hand: mut stage: rubra.scene.Stage, lay_coins: (mut rubra.scene.Stage, u64) -> Vec<rubra.core.Entity> -->
```blood
let number: u64 = 1
let coins = lay_coins(mut stage, number)
// And in the loop, below `stage.advance`:
for i in 0..stage.entered.len() {
    let coin = stage.entered[i].area
    stage.take_away(coin)
    coins.retain({ other => other != coin })
}
```

## 3. A clock

It begins with the first step, and ends with the last coin. `let time: f32 = 0.0` goes above the loop, and the rest into the loop, right above `window.show()`:

<!-- at hand: mut window: rubra.macos.Window, coins: Vec<rubra.core.Entity>, way: math.Vec3, mut time: f32; needs: rubra.macos.Host -->
```blood
let is_going = time > 0.0 || way.length() > 0.0
if is_going && !coins.is_empty() { time += window.seconds }
window.sheet.label("${12 - coins.len()} of 12 coins", .UpperLeft, 26.0, rubra.core.Colour.WHITE)
window.sheet.label("${(time * 10.0).floor() / 10.0}", .UpperRight, 26.0, rubra.core.Colour.WHITE)
```

## 4. A code for a friend

Two numbers are enough: that of the meadow, and your time. [`rubra.saves`](../../pkg/saves/README.md) makes a short text of them. This goes below `main` as well:

```blood
priv fn code_of(number: u64, time: f32) -> str {
    rubra.saves.to_code("meadow", rubra.saves.pack<Vec<u64>>([number, (time * 1000.0).to_u64()], 1))
}

priv fn read_code(text: str) -> Option<Vec<u64>> {
    let bytes = rubra.saves.from_code("meadow", text, 60) catch { _ => return .None }
    let sent = rubra.saves.unpack<Vec<u64>>(bytes, 1) catch { _ => return .None }
    if sent.len() == 2 { .Some(sent) } else { .None }
}
```

Once all coins are there C copies the code, and V takes one. It comes from a stranger, so whatever is none is left out, and the game goes on. `let to_beat: u64 = 0` goes above the loop, and this below the clock:

<!-- at hand: mut window: rubra.macos.Window, mut stage: rubra.scene.Stage, hero: rubra.core.Entity, mut coins: Vec<rubra.core.Entity>, mut number: u64, mut time: f32, mut to_beat: u64, lay_coins: (mut rubra.scene.Stage, u64) -> Vec<rubra.core.Entity>, code_of: (u64, f32) -> str, read_code: str -> Option<Vec<u64>>; needs: rubra.macos.Host -->
```blood
if window.input.was_pressed(.C) && coins.is_empty() { rubra.macos.set_clipboard(code_of(number, time)) }
if window.input.was_pressed(.V) && read_code(rubra.macos.clipboard() ?? "") is .Some(sent) {
    for coin in coins { stage.take_away(coin) }
    number = sent[0]
    to_beat = sent[1]
    time = 0.0
    coins = lay_coins(mut stage, number)
    stage.put(hero, math.Vec3.ZERO)
}
if to_beat > 0 { window.sheet.label("${to_beat / 1000} seconds to beat", .Upper, 26.0, rubra.core.Colour.GOLD) }
```

## What Coins does as well

Its [one file](../../examples/coins/main.blood) has less than 200 lines, and you know most of them now. It keeps the best times, says why a code was refused, and has trees, stones to jump onto and a gnome. All that it remembers is in one struct, and `play` and `draw` are functions of their own that know no window. So [its tests](../../examples/coins/main_tests.blood) can play it ten times in a few seconds.

## Try this

Let N lay out the next meadow. You see that it is right when the coins lie elsewhere, all twelve of them, the clock stands at 0.0, and N does the same thing again. The answer is almost all of what V does.
