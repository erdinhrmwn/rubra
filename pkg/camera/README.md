# rubra.camera

Where the player sees from, in 3D: following someone softly, looking around with mouse or stick, aiming, and coming nearer when a wall is in the way.

**When to leave it out:** A camera that stands still or is moved by hand needs no more than `Picture.look` of [`rubra.draw`](../draw/README.md). A flat game has `rubra.draw2d`.

## Smallest example

A red crate goes where the arrow keys point, and the camera follows it, turned by the mouse. Behind the crate stands a grey block, and the camera never goes into that. Escape ends it.

<!-- opens a window -->
```blood
namespace following

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("Following") else { return 1 }
        let (entities, world) = (rubra.core.Entities.new(), rubra.physics.World.new())
        let block = math.Vec3.new(0.0, 1.5, 5.0)
        world.add(entities.spawn(), rubra.physics.Body.fixed(.Box(math.Vec3.splat(2.0)), block))

        let camera = rubra.camera.Camera.new()
        let crate = math.Vec3.ZERO
        window.input.pointer_mode = .Held
        while window.next_frame() && !window.input.is_down(.Escape) {
            camera.look(window.input, window.seconds)
            crate = crate.add(camera.along_ground(window.input.arrows()).scale(5.0 * window.seconds))
            camera.follow(crate, window.seconds)
            camera.avoid_walls(world)

            window.picture.eye = camera.eye()
            window.picture.plane(math.Vec3.new(0.0, -0.5, 0.0), 40.0, rubra.core.Colour.GREEN)
            window.picture.cube(crate, 1.0, rubra.core.Colour.RED)
            window.picture.cube(block, 4.0, rubra.core.Colour.GREY)
            window.show()
        }
        window.close()
    }
    0
}
```

## What it can do

### Follow somebody

Three calls in each frame, in this order: `look`, `follow`, `avoid_walls`. `follow` wants the place where somebody is drawn, and not where the last step left them, or the whole picture trembles.
A `Smooth` of [`rubra.core`](../core/README.md) has that place.

<!-- at hand: mut camera: rubra.camera.Camera, input: rubra.input.Input, world: rubra.physics.World, places: rubra.core.Smooth<rubra.core.Placing>, steps: rubra.core.Steps, hero: rubra.core.Entity, mut picture: rubra.draw.Picture, seconds: f32 -->
```blood
camera.look(input, seconds)
if places.at(hero, steps.between()) is .Some(drawn) {
    camera.follow(drawn.position.add(math.Vec3.new(0.0, 0.7, 0.0)), seconds)
}
camera.avoid_walls(world)
picture.eye = camera.eye()
```

`lag` says how softly it follows along the ground, and `lag_up` up and down, so that stairs do not shake the picture. The path is the same at any frame rate. After a gate or in another scene call `cut`,
or the camera flies there. Leave `look` out while a menu is open.

### See through their eyes, or over a shoulder

```blood
let eyes = rubra.camera.Camera.new()
eyes.distance = 0.0

let shoulder = rubra.camera.Camera.new()
shoulder.distance = 2.5
shoulder.shoulder = 0.5
shoulder.closest = 0.0
```

At a `distance` of 0 nothing lags. The wheel goes from `closest` to `furthest`, and with a `closest` of 0 on into the head. Give `follow` the place of the eyes then, and leave the figure out of the picture while
`is_first_person` says so. That is also the case when a wall pushes the camera as close as that.

### Walk where the player looks

`along_ground` makes the arrow keys or a stick into a way on the ground. It works in any position, also when the camera looks straight down. `turn` is the same angle as that of a walker.

<!-- at hand: camera: rubra.camera.Camera, input: rubra.input.Input, mut walker: rubra.character.Walker -->
```blood
walker.steer(camera.along_ground(input.arrows()).scale(4.6))
walker.look(camera.turn)
```

### Aim

<!-- at hand: mut camera: rubra.camera.Camera, input: rubra.input.Input, world: rubra.physics.World, hero: rubra.core.Entity -->
```blood
camera.aim = rubra.camera.Aim { distance: 1.2, shoulder: 0.5, zoom: 2.0 }
camera.is_aiming = input.is_clicking(.Right)

let search = rubra.physics.Search { skip: .Some(hero), ..rubra.physics.Search.SHOT }
let hit = world.raycast(camera.place(), camera.forward(), 200.0, search)
```

It comes closer, and things look `zoom` times as large. Turning gets slower by as much, so the same way of the mouse still moves the picture by as many dots. A shot goes from the weapon to what this ray hits,
and so to the middle of the screen. With an `Aim.distance` of 0 one aims through the eyes. `camera.aimed()` goes softly from 0 to 1 with it, for a weapon in the hand that comes before the eye.

### Keep out of walls

`avoid_walls` comes nearer at once, and goes back softly. It stops at walls, floors and glass, and not at people, bars and what can be pushed: `WALLS` says which layers those are, and any
other `Search` can be given. Name whom it follows when that is as solid as a wall, such as a car.

<!-- at hand: mut camera: rubra.camera.Camera, world: rubra.physics.World, car: rubra.core.Entity -->
```blood
camera.avoid_walls(world, .Some(car))
```

Without `rubra.physics` a function says how many metres are free from a place in a direction. This one only knows a level ground:

<!-- at hand: mut camera: rubra.camera.Camera -->
```blood
camera.avoid({ from, along, far => if along.y < 0.0 { (0.2 - from.y) / along.y } else { far } })
```

### Fly, stand still, or go around something

<!-- at hand: mut camera: rubra.camera.Camera, input: rubra.input.Input, seconds: f32, title: math.Vec3 -->
```blood
let arrows = input.arrows()
camera.fly(math.Vec3.new(arrows.x, 0.0, arrows.y).scale(8.0), seconds)

camera.stand(math.Vec3.new(0.0, 3.0, 8.0), title)

camera.drift = 0.2
camera.follow(title, seconds)
```

`stand` is for a camera on a wall, and says from where `fly` begins. A `follow` after either goes there softly. `drift` turns by itself, as behind the title of a game.

### Shake the picture

A `Shake` lies on top of any camera. It kicks the picture for a shot, shakes it for a blast by how near that is, and sways it with the steps. Draw with its `eye` in place of that of the camera.

<!-- at hand: camera: rubra.camera.Camera, mut shake: rubra.camera.Shake, has_shot: bool, blasts: Vec<math.Vec3>, legs: rubra.character.Gait, seconds: f32, mut picture: rubra.draw.Picture -->
```blood
if has_shot { shake.kick(rubra.camera.Kick { up: 0.03, back: 0.03 }) }
for place in blasts { shake.blast(camera, place, 1.0, 40.0) }
shake.sway(legs.phase, legs.walking * 0.5 + legs.running)
shake.advance(seconds)
picture.eye = shake.eye(camera)
```

`Shake.new` makes one for each player. `rattle` shakes without a place, for a hard landing or a hit. `sway` is for a camera in somebody's head. All of it is the same at any frame rate, and stays
within limits
however much comes together. `strength` goes from 0 for nothing at all to 1: put it into the settings, as some people get sick from a picture that shakes.
With `rubra.scene` set `picture.eye` after `Stage.draw`, which sets it too.

### Aim while the picture is kicked

The camera knows nothing of the shaking. So a shot still goes from `camera.place()` along `camera.forward()`, or from the weapon to what that ray hits. The middle of the picture is somewhere else for
a moment,
so draw the crosshair where the shot goes:

<!-- at hand: camera: rubra.camera.Camera, shake: rubra.camera.Shake, wide: u64, high: u64 -->
```blood
let far_ahead = camera.place().add(camera.forward().scale(200.0))
let crosshair = shake.eye(camera).dot_of(far_ahead, wide, high)
```

When a weapon should be hard to hold, turn the camera itself as well, with `camera.turn_by(0.0, 0.01)` for each shot. That stays until the player pulls it down again.

### Know what the pointer is on, and where the ears are

<!-- at hand: camera: rubra.camera.Camera, input: rubra.input.Input, world: rubra.physics.World, wide: u64, high: u64, place: math.Vec3 -->
```blood
let (from, along) = camera.eye().ray_through(input.mouse, wide, high)
let clicked = world.raycast(from, along, 200.0)
let on_screen = camera.eye().dot_of(place, wide, high)

let ears = rubra.audio.Ears {
    position: camera.place()
    forward: camera.forward()
    up: camera.upward()
    velocity: camera.velocity()
}
```

`wide` and `high` are the size of the window in points, as the mouse is told in those.

### Everything that can be set

Set any of these at any time. Lengths are metres and angles radians.

| Name | Usual | |
|---|---:|---|
| `turn`, `tilt`, `roll` | half a turn, -0.25, 0 | Around the way up from `+z`, above the horizon, and leaning to the right |
| `lowest_tilt`, `highest_tilt` | a quarter turn | How far down and up it looks. Straight down does not flip |
| `distance`, `closest`, `furthest` | 4, 1, 10 | Behind whom it follows, and what the wheel can choose |
| `shoulder` | 0 | To the right, or to the left below 0 |
| `lens` | 60 degrees | With `.Flat` there is no perspective, and the wheel changes how much is seen |
| `lag`, `lag_up` | 0.08, 0.12 | Seconds after which two thirds of the way are made up for |
| `mouse_speed`, `stick_speed`, `wheel_speed` | 0.0033, 2.5, 0.01 | Radians for a point, or for a step of the mouse with `wants_raw_mouse`, radians a second, and the part of the distance for a point |
| `is_inverted` | no | Pulling back looks up |
| `drift` | 0 | Radians a second by itself |
| `is_aiming`, `aim` | no | See above |
| `up` | `+y` | For a planet, or walking on walls |

## Limits

- Of a frame that takes longer than a tenth of a second only that much counts for turning with the stick, flying and following. So nothing jumps after a pause.
- Whom it follows has to be in the open. When the place that `follow` is told lies inside of a wall, the camera may end up on either side of it.
- It keeps 15 centimetres from a wall, and more with a very wide lens. A place that is closer to a wall than that shows the inside of the head sooner than it has to.
- With `up` turned upside down, against `+y`, the picture turns around at one point. No planet is without one.
- One that flies stops at a wall and does not slide along it.
- Kicks turn the picture by no more than 7 degrees and move it by 6 centimetres, blasts by 2 degrees about each axis and 2 centimetres each way, and steps by 3 centimetres. Together that is less than
  the 15
  centimetres that the camera keeps from a wall.
- It reads the right stick only of the gamepad that `look` is told, the first one without that.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`camera.blood`](camera.blood): where the player sees from.
2. [`walls.blood`](walls.blood): keeping it out of walls.
3. [`view.blood`](view.blood): what it sees, and which way is ahead.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.input`](../input/README.md), [`rubra.physics`](../physics/README.md) for the walls, and [`rubra.draw`](../draw/README.md) for `Eye`. Of Blood's own packages: `math`.
