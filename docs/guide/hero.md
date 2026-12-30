# Somebody to play

At the end of this page the pill of [a first game](coins.md) is a skeleton with legs that run, and the camera looks around like in a real game.

## Walk and run

In the loop, `way` says where the keys point as seen from the camera. How long it is says how fast. This takes the place of the line with `steer`:

<!-- at hand: mut window: rubra.macos.Window, mut stage: rubra.scene.Stage, hero: rubra.core.Entity, way: math.Vec3; needs: rubra.macos.Host -->
```blood
let speed = if window.input.shift() { 4.6f32 } else { 1.5 }
stage.steer(hero, way.scale(speed))
```

Metres a second: 1.5 is a walk, and 4.6 a run. Whoever goes faster than people do looks as if on ice, however good the legs are.

Slopes up to 50 degrees and stairs up to 32 centimetres need nothing. A jump still works a moment after the edge, as players press late and swear that they did not.

## A camera that behaves

<!-- at hand: mut window: rubra.macos.Window, mut camera: rubra.camera.Camera, stage: rubra.scene.Stage, hero: rubra.core.Entity; needs: rubra.macos.Host -->
```blood
// Above the loop.
window.input.pointer_mode = .Held
camera.distance = 5.0

// In the loop. `look` takes the place of the line that wanted the button of the mouse.
if window.input.was_pressed(.Escape) { window.quit() }
camera.look(window.input, window.seconds)
// Behind `stage.advance`, in this order.
let head = (stage.position(hero) ?? math.Vec3.ZERO).add(math.Vec3.new(0.0, 1.5, 0.0))
camera.follow(head, window.seconds)
camera.avoid_walls(stage.world)
```

- `Held` hides the pointer and lets the mouse turn without an end. So there has to be a key to get out again.
- **`follow` gets the head, and not the feet.** Otherwise half of the picture is ground.
- `avoid_walls` comes closer when a wall is in the way. Without it one looks at the back of a wall as soon as one stands in front of it.

## Legs

A model with bones and movements is needed. [Animals and monsters](creatures.md) says where the skeleton comes from. Put it into `games/meadow/models/`, and this above the loop:

<!-- at hand: mut window: rubra.macos.Window, mut stage: rubra.scene.Stage, hero: rubra.core.Entity; needs: rubra.macos.Host -->
```blood
let assets = rubra.game.Assets.new()
let look = rubra.scene.Look.model(assets.model(mut window.picture, "models/Skeleton_Minion.glb"), 0.8)
stage.looks.insert(hero, look)
if assets.read_model("models/Skeleton_Minion.glb") is .Some(model) {
    let gaits = rubra.scene.Gaits.find(model.figure)
    let figure = stage.keep_figure(model.figure.clone(), gaits)
    stage.give_figure(hero, figure)
}
for problem in assets.problems { std.sys.Stdio.eprintln("${problem.file}: ${problem.why}") }
```

`Gaits.find` looks for movements with `idle`, `walk`, `run` and `jump` in their names. From then on the stage chooses by what the hero really does: whoever runs against a wall stands, and whoever rides on a ferry does not walk.

When it does not look right:

| | |
|---|---|
| It is a grey crate | The file was not found. The terminal says where it was looked for |
| It is a giant, or a dwarf | The last number of `Look.model` is how many times as large it is |
| Its feet slide | Its strides are longer or shorter than those of an adult: `walk_stride` and `run_stride` in [`Build`](../../pkg/character/README.md) |
| It does not move | No name fits. Print them with `for one in model.figure.movements { std.sys.Stdio.eprintln(one.name) }`, and write the numbers into `Gaits { walking: .Some(3) }` |

## Look through their eyes

```blood
let camera = rubra.camera.Camera.new()
camera.distance = 0.0
```

Give `follow` a place at 1.6 metres then, and hide the hero, or one sees the inside of the skull. With the wheel one can go from one to the other: `camera.is_first_person()` says which it is. [In first person](first-person.md) puts something into their hand.

<!-- at hand: mut stage: rubra.scene.Stage, hero: rubra.core.Entity, camera: rubra.camera.Camera -->
```blood
stage.looks.edit(hero, { mut look => look.is_hidden = camera.is_first_person() })
```

## Try this

Let the hero duck while Control is held: `stage.walkers.edit(hero, { mut walker => walker.duck(true) })`, and `false` when it is not. Put up a block with 1.2 metres of room below it. You see that it is right when they get through ducking, and stay down until they are out on the other side, even when you let go of the key before that.
