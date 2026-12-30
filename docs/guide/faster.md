# Faster

At the end of this page you see where the time of each frame goes, and move ten thousand things without the picture getting stuck.

A display shows 60 or 120 pictures a second. So a frame has 16.7 or 8.3 thousandths of a second, for everything. As long as it stays below that nobody notices anything, and there is nothing to make faster. **Measure first.** What one believes to be slow hardly ever is.

## See where the time goes

`rubra.game.Developer` measures the parts of a frame that you name. In the loop of [a first game](coins.md) it looks like this:

<!-- at hand: mut window: rubra.macos.Window, mut stage: rubra.scene.Stage, camera: rubra.camera.Camera; needs: rubra.macos.Host -->
```blood
// Above the loop.
let developer = rubra.game.Developer.new()

// In the loop.
let seconds = developer.begin(window.input, window.seconds)
developer.part("physics")
stage.advance(seconds)
developer.part("picture")
stage.draw(camera, mut window.picture)
developer.end(mut window.sheet)
```

Play, and press F1. A graph comes up: each column is a frame, each colour a part, and the two lines are where 120 and 60 frames a second would be missed. F2 lets the game stand still, F3 goes on by one step, and F4 makes it slower.

`rubra play` builds a game as fast as it gets. A test is built to find mistakes, and is many times slower, so never measure in one.

## The usual reasons

| What is seen | What it is, most of the time |
|---|---|
| Every frame is a little too long | One part does too much. The graph says which |
| One frame in a hundred is far too long | Something is read or made in the middle of the game. `keep_model`, `mixer.add` and files belong above the loop |
| It gets slower the longer one plays | Something is added and never taken away: shots, sparks, crates that fell off the world |
| "physics" grows with each crate | Too many loose things. What only stands there is `fixed` |
| "picture" is long | Lamps, shadows that reach far, large pictures. Take one away and look again |

For shadows, fewer dots or less far is often seen by nobody:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
window.picture.shadows.reach = 30.0
window.picture.shadows.dots = 1024
```

## Thousands of things

Ten thousand flakes of snow need no bodies and no stage. They are places and speeds. Put each kind of number into a store of its own, and line both up with a `Group`:

```blood
priv struct Snow {
    entities: rubra.core.Entities
    places: rubra.core.Store<math.Vec3>
    speeds: rubra.core.Store<math.Vec3>
    falling: rubra.core.Group
}

priv fn let_it_snow(count: u64) -> Snow {
    let snow = Snow {
        entities: rubra.core.Entities.new()
        places: rubra.core.Store.new()
        speeds: rubra.core.Store.new()
        falling: rubra.core.Group.new()
    }
    let random = rubra.core.Random.new(1)
    for _ in 0..count {
        let flake = snow.entities.spawn()
        let place = math.Vec3.new(random.between(-20.0, 20.0), random.between(0.0, 15.0), random.between(-20.0, 20.0))
        snow.places.insert(flake, place)
        snow.speeds.insert(flake, math.Vec3.new(0.0, random.between(-2.0, -1.0), 0.0))
    }
    snow
}

priv fn fall(mut snow: Snow, seconds: f32) {
    let count = snow.falling.align(mut snow.places, mut snow.speeds)
    snow.places.update_with(snow.speeds, count, { place, speed =>
        let next = place.add(speed.scale(seconds))
        // Whoever has come down begins again at the top.
        if next.y < 0.0 { next.y += 15.0 }
        next
    })
}

priv fn draw(snow: Snow, mut picture: rubra.draw.Picture) {
    for i in 0..snow.places.len() { picture.sprite(snow.places.rows[i], 0.05, rubra.core.Colour.WHITE) }
}
```

Let `let_it_snow(10_000)` run above the loop, and `fall` and `draw` in it, each as a part of its own for the graph. `update_with` goes through both lists in one go, which takes less than half as long as a loop of your own.

What only has to look like many things may be sparks: `rubra.draw.Particles` needs a single line for a burst of them, see [`rubra.draw`](../../pkg/draw/README.md#sparks-smoke-and-ribbons).

## How fast Rubra itself is

`rubra bench` times each part beside other engines, on your own computer. It needs [some things first](../../bench/README.md), and is only of use to whoever changes Rubra. Each package says on its page what was measured.

## Try this

Let it snow more and more, twice as much each time, until F1 shows columns above the line for 60 frames. You see that it is right when you can say how many flakes your computer moves and draws, and which of the two gives out first.
