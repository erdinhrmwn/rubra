# rubra.camera

Everything that a game can use. How to use it is on [its page](../../pkg/camera/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Aim

```blood
@derive(Copy, Eq)
pub struct Aim {
    /// Metres behind what it follows, if it is not closer anyway. 0 looks through their eyes.
    pub distance: f32 = 1.3
    /// Metres to the right, so that nobody aims at the back of a head. Below 0 it is to the left.
    pub shoulder: f32 = 0.45
    /// How many times larger things look. Turning gets slower by as much, so that the same way of the mouse
    /// still moves the picture by as many dots.
    pub zoom: f32 = 1.5
}
```

What changes while somebody aims.

## Camera

```blood
@derive(Copy)
pub struct Camera {
    /// Which way it looks, in radians around the way up from `+z`, as for somebody who walks. It stays
    /// within half a turn to either side.
    pub turn: f32
    /// Radians above the horizon, below 0 when it looks down.
    pub tilt: f32
    /// Radians by which it leans to the right, as when somebody looks around a corner or gets hit.
    pub roll: f32
    /// How far down and up it can look. Straight down and straight up are possible.
    pub lowest_tilt: f32
    pub highest_tilt: f32
    /// Metres behind what it follows. At 0 it looks through their eyes. The wheel changes it.
    pub distance: f32
    /// Metres between which the wheel can choose. With a `closest` of 0 it goes into the head as well. With a
    /// lens without perspective they are for `high`, as there the distance makes nothing smaller.
    pub closest: f32
    pub furthest: f32
    /// Metres to the right of what it follows, or to the left below 0.
    pub shoulder: f32
    pub lens: rubra.draw.Lens
    /// Seconds after which it has made up for about two thirds of the way to what it follows: along the
    /// ground, and up and down. At 0 it is there at once. Through somebody's eyes it always is.
    pub lag: f32
    pub lag_up: f32
    /// Radians for each point that the mouse goes.
    pub mouse_speed: f32
    /// Radians a second with the stick held all the way.
    pub stick_speed: f32
    /// How much further away a point of the wheel takes it: 0.01 is a hundredth.
    pub wheel_speed: f32
    /// Whether pulling the mouse or the stick back looks up, as in a plane.
    pub is_inverted: bool
    /// Radians a second by which it goes around by itself, to the right, as behind the title of a game.
    pub drift: f32
    /// Whether somebody aims now, and what that changes. It changes softly.
    pub is_aiming: bool
    pub aim: Aim
    /// Which way is up, for a planet or for walking on walls.
    pub up: math.Vec3
}
```

A camera. All that can be set may be set at any time.

## Camera.new

```blood
pub fn Camera.new() -> Camera
```

A camera 4 metres behind what it follows, which looks a little down and towards `-z`.

## Camera.look

```blood
pub fn Camera.look(
    mut camera: Camera,
    input: rubra.input.Input,
    seconds: f32,
    pad: u64 = 0,
) requires pad < rubra.input.PADS
```

Turns and tilts it as the mouse and the right stick of a gamepad say, and goes closer or further away
with the wheel. Call it before `follow` or `fly`, and leave it out while the player does something else
with the mouse, such as choosing from a menu.

## Camera.turn_by

```blood
pub fn Camera.turn_by(mut camera: Camera, right: f32, up: f32)
```

Turns to the right and tilts up by so many radians, within the limits. This is for fingers and for
everything else that `look` does not know.

## Camera.follow

```blood
pub fn Camera.follow(mut camera: Camera, goal: math.Vec3, seconds: f32)
```

Follows `goal`, which is the head of somebody or the middle of something. Give the place where it is
drawn, from a `rubra.core.Smooth`, and not where the last step left it. The path is the same at any frame
rate. The first time, and after `cut`, the camera is there at once. A `goal` that is no place is left out.

## Camera.fly

```blood
pub fn Camera.fly(mut camera: Camera, way: math.Vec3, seconds: f32)
```

Flies freely by `way`, in metres a second: `x` to its right, `y` up and `z` to where it looks. A `follow`
after that takes it softly to whom it follows.

```blood
let arrows = input.arrows()
camera.fly(math.Vec3.new(arrows.x, 0.0, arrows.y).scale(8.0), clock.seconds)
```

## Camera.stand

```blood
pub fn Camera.stand(mut camera: Camera, place: math.Vec3, towards: math.Vec3)
```

Stands at `place` and looks at `towards` from now on, for a camera on a wall, or before it flies.

## Camera.aimed

```blood
pub fn Camera.aimed(camera: Camera) -> f32
```

How far aiming has come, from 0 for not at all to 1. A weapon in the hand comes before the eye by as much.

```blood
let place = at_hip.lerp(at_eye, camera.aimed())
```

## Camera.cut

```blood
pub fn Camera.cut(mut camera: Camera)
```

Shows the next frame as a new picture and not as a way there: the next `follow` arrives at once. For
whoever goes through a gate, and for another scene.

## Kick

```blood
@derive(Copy)
pub struct Kick {
    /// Up, which is a little more than a degree.
    pub up: f32 = 0.02
    /// To the left or to the right, no further than this. Chance chooses.
    pub aside: f32 = 0.006
    /// The same for leaning.
    pub lean: f32 = 0.004
    /// Metres back.
    pub back: f32 = 0.02
}
```

What one shot does to the picture. Angles are radians, and it is at its highest right after the shot.

## Shake

```blood
pub struct Shake {
    /// How much of it is seen, from 0 for nothing at all to 1. This is the one number for the settings of
    /// the player: some get sick from a picture that shakes.
    pub strength: f32 = 1.0
}
```

Everything that shakes the picture of one player.

## Shake.new

```blood
pub fn Shake.new(seed: u64 = 1) -> Shake
```

Nothing shakes yet. The same `seed` makes the same shaking again.

```blood
let shake = rubra.camera.Shake.new()
shake.strength = settings.shaking
// In each frame, after the camera is where it should be:
if has_shot { shake.kick() }
shake.advance(seconds)
picture.eye = shake.eye(camera)
```

## Shake.kick

```blood
pub fn Shake.kick(mut shake: Shake, kick: Kick = Kick {})
```

Kicks the picture, as a shot does. It comes back by itself. Many in a row add up, each a little less than
the one before, and never go further than 7 degrees.

## Shake.rattle

```blood
pub fn Shake.rattle(mut shake: Shake, strength: f32)
```

Shakes the picture by `strength`, from 0 to 1, whatever the reason: a hard landing, a hit, an engine that
starts. It fades by itself. Several at once never shake it more than the strongest possible one.

## Shake.blast

```blood
pub fn Shake.blast(
    mut shake: Shake,
    camera: Camera,
    place: math.Vec3,
    strength: f32 = 1.0,
    reach: f32 = 30.0,
) requires reach > 0.0
```

Shakes the picture by a blast at `place`. Right there it is as strong as `strength`, half way to `reach`
a quarter of that, and from `reach` metres on nothing.

## Shake.sway

```blood
pub fn Shake.sway(mut shake: Shake, phase: f32, amount: f32)
```

Sways the picture with the steps, for a camera in the head of somebody. `phase` is how far through the
stride they are, from 0 to 1, with the left foot below the body at 0. `amount` is how much of it is seen,
from 0 for standing to 1. It stays like this, so say it in every frame.

```blood
let legs = walker.gait(body, steps.between())
shake.sway(legs.phase, legs.walking * 0.5 + legs.running)
```

## Shake.advance

```blood
pub fn Shake.advance(mut shake: Shake, seconds: f32)
```

Lets `seconds` go by. The way is the same at any frame rate.

## Shake.eye

```blood
pub fn Shake.eye(shake: Shake, camera: Camera) -> rubra.draw.Eye
```

What a picture is drawn with, in place of `camera.eye()`. The camera itself stays where it is, so ask that
for where a shot goes: from `camera.place()` along `camera.forward()`. The middle of the picture is not
quite there while it shakes. Draw the crosshair where `dot_of` of this eye has a point on that line.

## Camera.eye

```blood
pub fn Camera.eye(camera: Camera) -> rubra.draw.Eye
```

What a picture is drawn with: `picture.eye = camera.eye()`. Its `ray_through` tells what the pointer is
on, and its `dot_of` where something is on the screen.

## Camera.place

```blood
pub fn Camera.place(camera: Camera) -> math.Vec3
```

Where the camera is. The ears of `rubra.audio` belong here.

## Camera.forward

```blood
pub fn Camera.forward(camera: Camera) -> math.Vec3
```

The way in which it looks.

## Camera.right

```blood
pub fn Camera.right(camera: Camera) -> math.Vec3
```

The way to the right edge of the picture.

## Camera.upward

```blood
pub fn Camera.upward(camera: Camera) -> math.Vec3
```

The way to the upper edge of the picture. `up` is that of the world.

## Camera.velocity

```blood
pub fn Camera.velocity(camera: Camera) -> math.Vec3
```

Metres a second at which it goes along with what it follows, or at which it flies. Turning around somebody
is left out, as the ears would hear every sound go up and down with it.

## Camera.along_ground

```blood
pub fn Camera.along_ground(camera: Camera, way: math.Vec2) -> math.Vec3
```

Which way on the ground arrow keys or a stick mean, as seen by the player: `y` is ahead and `x` to the
right. It is as long as `way`, also when the camera looks straight down.

```blood
walker.steer(camera.along_ground(input.arrows()).scale(run_speed))
```

## Camera.is_first_person

```blood
pub fn Camera.is_first_person(camera: Camera) -> bool
```

Whether it looks through the eyes of whom it follows, or a wall has pushed it as close as that. Their head
would be in the way then, so leave the figure out of the picture.

## WALLS

```blood
pub const WALLS: rubra.physics.Search = rubra.physics.Search {
```

What a camera stops at: walls, glass and floors, also those that let things through from below. It goes
through bars, people, and what can be pushed.

## Camera.avoid_walls

```blood
pub fn Camera.avoid_walls(
    mut camera: Camera,
    world: rubra.physics.World,
    who: Option<rubra.core.Entity> = .None,
    search: rubra.physics.Search = WALLS,
)
```

Comes nearer when a wall of `world` is between the camera and whom it follows, or stops a camera that
flies. Call it right after `follow` or `fly`. `who` is not in the way, and needs to be said only for a car
or something else that is as solid as a wall.

## Camera.avoid

```blood
pub fn Camera.avoid(mut camera: Camera, free: (math.Vec3, math.Vec3, f32) -> f32)
```

The same for a game without `rubra.physics`. `free` is told a place, a direction and a distance, and says
how many metres from there are free, which may be more than was asked for. Leave a little room before the
wall, about 15 centimetres, or the corners of the picture look into it.

```blood
// Never below the ground.
camera.avoid({ from, along, far => if along.y < 0.0 { (0.2 - from.y) / along.y } else { far } })
```
