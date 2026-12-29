# rubra.character

Everything that a game can use. How to use it is on [its page](../../pkg/character/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Gait

```blood
@derive(Copy)
pub struct Gait {
    pub standing: f32 = 1.0
    pub walking: f32 = 0.0
    pub running: f32 = 0.0
    /// In the air and on the way up.
    pub jumping: f32 = 0.0
    /// In the air and on the way down.
    pub falling: f32 = 0.0
    pub climbing: f32 = 0.0
    pub swimming: f32 = 0.0
    /// How much of the standing and walking is ducked, from 0 to 1. It is no part of the sum.
    pub ducking: f32 = 0.0
    /// How much the knees give way after a landing, from 1 for a hard one down to 0. It is no part of the
    /// sum.
    pub landing: f32 = 0.0
    /// How far through the stride it is, from 0 to 1. Walking and running share it. At 0 the left foot
    /// stands right below the body, and at a half the right one. It runs backwards for whoever walks
    /// backwards or climbs down, and stands still with them. Times the seconds of a movement it is the
    /// moment to show.
    pub phase: f32 = 0.0
    /// How far to turn the hips and legs from where the eyes look, in radians, around the way up like
    /// `Walker.facing`. A little more than a quarter of a circle to either side at most, as beyond that
    /// somebody walks backwards.
    pub turn: f32 = 0.0
    /// Whether it walks backwards.
    pub is_backwards: bool = false
    /// How fast it goes, in metres per second, for games with movements of their own to choose. No more
    /// than `Build.run_speed`.
    pub speed: f32 = 0.0
}
```

What a figure should show. Hand the numbers to whatever moves it, such as `rubra.model.Figure.blend`.

`standing`, `walking`, `running`, `jumping`, `falling`, `climbing` and `swimming` are never below 0
and add up to 1. They change softly, and the same way however long a step of the game is.

## Walker.gait

```blood
pub fn Walker.gait(walker: Walker, body: rubra.physics.Body, part: f32 = 1.0) -> Gait
```

What a figure should show for this walker, whose body is `body`. Ask after the step of the world.
`part` is how much of the time to the next step has passed, `rubra.core.Steps.between`, so that the
legs fit a body that is drawn between two steps, see `rubra.core.Smooth`.

## walk

```blood
pub fn walk(
    mut walkers: rubra.core.Store<Walker>,
    mut world: rubra.physics.World,
    seconds: f32,
) requires seconds > 0.0
```

Moves everyone who walks. Call it right before each step of the world.

## Build

```blood
@derive(Copy)
pub struct Build {
    /// Metres from the soles to the top of the head.
    pub height: f32 = 1.75
    /// The same while ducking.
    pub ducked_height: f32 = 1.1
    pub radius: f32 = 0.3
    /// Kilograms.
    pub mass: f32 = 75.0
    /// Metres per second. Only `steer` decides how fast somebody goes: these two are there to be passed to
    /// it.
    pub walk_speed: f32 = 1.45
    pub run_speed: f32 = 4.6
    pub jump_speed: f32 = 5.0
    pub climb_speed: f32 = 1.5
    pub swim_speed: f32 = 1.5
    /// Metres from one step of the left foot to its next, in the movements that a game shows for walking and
    /// running. Feet slide where these do not fit the movements, so somebody small needs smaller ones.
    pub walk_stride: f32 = 1.5
    pub run_stride: f32 = 3.3
    /// The same in the movement for walking while ducking.
    pub ducked_stride: f32 = 1.0
    /// Metres of one round of climbing, and of one stroke of swimming.
    pub climb_stride: f32 = 0.6
    pub swim_stride: f32 = 1.5
    /// Nobody falls faster than this.
    pub fall_speed: f32 = 55.0
    /// Steeper ground than this does not hold, in radians.
    pub steepest: f32 = 0.87
    /// Fixed things that are no higher than this are walked up like a stair, and down like one.
    pub stair: f32 = 0.32
    /// How fast the speed can change on the ground and in the air, in metres per second each second.
    pub grip: f32 = 28.0
    pub air_grip: f32 = 7.0
    /// Newtons with which loose things are pushed at most.
    pub strength: f32 = 600.0
    /// Seconds after the edge of the ground in which a jump still works, and seconds before the ground in
    /// which it is remembered.
    pub late_jump: f32 = 0.1
    pub early_jump: f32 = 0.12
    /// Which way is up, for a planet or for walking on walls. Gravity is that of the world.
    pub up: math.Vec3 = math.Vec3.Y
    pub filter: rubra.physics.Filter = rubra.physics.Filter.PLAYER
}
```

How somebody is made. As it is, an adult of 1.75 m and 75 kg.

## Build.body_at

```blood
pub fn Build.body_at(build: Build, feet: math.Vec3) -> rubra.physics.Body requires is_possible(build)
```

The body of somebody who stands at `feet`.

## Ground

```blood
@derive(Copy)
pub struct Ground {
    pub entity: rubra.core.Entity
    pub at: math.Vec3
    pub normal: math.Vec3
    pub material: rubra.physics.Material
    /// How far the soles are above it.
    pub gap: f32
    /// How fast it goes along under them.
    pub velocity: math.Vec3
    /// How fast it turns them, in radians per second.
    pub turning: f32
    /// Whether they only hang on its edge, with nothing below their middle.
    pub is_edge: bool
    /// Whether it gives way when somebody stands on it.
    pub is_loose: bool
    pub is_slippery: bool
}
```

What somebody stands on.

## Way

```blood
@derive(Copy, Eq, Show)
pub enum Way {
    Walking
    Falling
    Climbing
    Swimming
}
```

How somebody gets along.

## Walker

```blood
@derive(Copy)
pub struct Walker {
    pub build: Build
}
```

Somebody who walks, with what they want and what came of it. Keep them in a `Store`, next to their
bodies in the world.

## Walker.new

```blood
pub fn Walker.new(build: Build, facing: f32 = 0.0) -> Walker requires is_possible(build)
```

Somebody who stands still and looks towards `facing`, in radians around the way up from `+z`.

## Walker.steer

```blood
pub fn Walker.steer(mut walker: Walker, wish: math.Vec3)
```

Goes along `wish`, in metres per second, until told otherwise. What points up or down counts only while
swimming and climbing. The eyes turn to where it goes, unless `look` said otherwise.

## Walker.look

```blood
pub fn Walker.look(mut walker: Walker, facing: f32)
```

Looks towards `facing` from now on, whatever way it goes. For games in which the mouse turns the head.

## Walker.jump

```blood
pub fn Walker.jump(mut walker: Walker)
```

Jumps, if it stands on something, did so a moment ago, or will in a moment. Lets go of a ladder.

## Walker.end_jump

```blood
pub fn Walker.end_jump(mut walker: Walker)
```

Ends a jump early, for games in which holding the key longer jumps higher. Call it when the key is let go.

## Walker.duck

```blood
pub fn Walker.duck(mut walker: Walker, wants: bool)
```

Ducks, or stands up again as soon as there is room for the head.

## Walker.way

```blood
pub fn Walker.way(walker: Walker) -> Way
```

How it gets along right now.

## Walker.ground

```blood
pub fn Walker.ground(walker: Walker) -> Option<Ground>
```

What it stands on, if it does.

## Walker.is_standing

```blood
pub fn Walker.is_standing(walker: Walker) -> bool
```

Whether it stands or goes on something. A bump of a few hundredths of a second does not count as falling.

## Walker.ahead

```blood
pub fn Walker.ahead(walker: Walker) -> Option<rubra.physics.Hit>
```

What it leans against or pushes, right ahead of where it wants to go.

## Walker.is_under_ceiling

```blood
pub fn Walker.is_under_ceiling(walker: Walker) -> bool
```

Whether its head touches something above.

## Walker.is_on_stairs

```blood
pub fn Walker.is_on_stairs(walker: Walker) -> bool
```

Whether it goes up a stair right now.

## Walker.has_jumped

```blood
pub fn Walker.has_jumped(walker: Walker) -> bool
```

Whether it jumped in the last step, such as for a sound.

## Walker.height

```blood
pub fn Walker.height(walker: Walker) -> f32
```

Metres from the soles to the top of the head, which is less while ducking.

## Walker.facing

```blood
pub fn Walker.facing(walker: Walker) -> f32
```

Which way it looks, in radians around the way up from `+z`.

## Walker.at_feet

```blood
pub fn Walker.at_feet(walker: Walker) -> u32
```

What is at the soles, as layers such as `rubra.physics.WATER`.

## Walker.at_eyes

```blood
pub fn Walker.at_eyes(walker: Walker) -> u32
```

What is at the eyes. Under water that is where somebody runs out of breath.

## Walker.feet

```blood
pub fn Walker.feet(walker: Walker, body: rubra.physics.Body) -> math.Vec3
```

Where the soles of a walker are whose body is this one.
