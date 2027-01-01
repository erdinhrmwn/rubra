# rubra.scene

Everything that a game can use. How to use it is on [its page](../../packages/scene/index.md).


## Senses

```blood
@derive(Copy)
pub struct Senses {
    /// Metres per second over whatever carries them.
    pub speed: rubra.model.NumberId
    /// The same to the right of where they look and ahead, below 0 for to the left and back.
    pub aside: rubra.model.NumberId
    pub ahead: rubra.model.NumberId
    /// For `State.phase`: how far through the stride they are, so that no foot slides. It runs backwards for
    /// whoever walks backwards, for figures whose only walking is ahead.
    pub phase: rubra.model.NumberId
    /// The same, but it runs ahead whichever way they go, for figures with movements of their own for walking
    /// back and to the side.
    pub stride: rubra.model.NumberId
    /// How fast they go up, in metres per second, below 0 for down.
    pub rise: rubra.model.NumberId
    pub is_in_air: rubra.model.FlagId
    pub is_ducking: rubra.model.FlagId
    pub is_climbing: rubra.model.FlagId
    pub is_swimming: rubra.model.FlagId
    /// They left the ground on their way up, and they came down on it.
    pub jumped: rubra.model.SignalId
    pub landed: rubra.model.SignalId
}
```

What the states of a figure are told about somebody who walks, for rules and for mixing. All of it changes
softly, but for `rise`, the flags and the signals.

### Senses.new

```blood
pub fn Senses.new(mut states: rubra.model.States) -> Senses
```

Adds everything to `states` that a stage can tell them about somebody who walks. Use it in rules and in
states, and pass it on to `keep_acting`.

```blood
let states = rubra.model.States.new(model.figure)
let legs = rubra.scene.Senses.new(mut states)
let going = states.add(rubra.model.State { shows, x: .Some(legs.speed), phase: .Some(legs.phase) })
```

## Stage

```blood
pub struct Stage {
    pub entities: rubra.core.Entities
    /// The bodies. Whatever `rubra.physics` can do with them can be done here as well.
    pub world: rubra.physics.World
    /// How things look. Change one at any time, or give one to a thing that has none.
    pub looks: rubra.core.Store<Look>
    /// Lamps. `Lamp.at` and the way of its cone are as seen from the thing that has it.
    pub lamps: rubra.core.Store<rubra.draw.Lamp>
    /// Those who walk. Give somebody legs with `add_walker` or `give_walker`, and not in here.
    pub walkers: rubra.core.Store<rubra.character.Walker>
    /// Those whose figure is from `keep_acting`, and where each is in its states. Set numbers and flags in
    /// here that only the game knows, and tell a signal with `tell`. `give_figure` puts them in.
    pub actors: rubra.core.Store<rubra.model.Actor>
    /// Those on wheels, from `give_wheels`. Give gas, brake and steer in here.
    pub vehicles: rubra.core.Store<rubra.physics.Vehicle>
    /// Flags, curtains and ropes, from `add_cloth`.
    pub cloths: rubra.core.Store<rubra.physics.Cloth>
    /// Land by its entity, to ask how high it is somewhere. Change it with `change_terrain`.
    pub terrains: rubra.core.Store<rubra.draw.Terrain>
    /// How long a step is, how many there were, and how many a long frame may have at most.
    pub steps: rubra.core.Steps

    /// What happened in the last `advance` or `step`, in all of its steps: who met, who parted, and who was
    /// hit hard.
    pub began: Vec<rubra.physics.Meeting>
    pub ended: Vec<rubra.physics.Meeting>
    pub hits: Vec<rubra.physics.Meeting>
    /// Who came into an area in that time, and who left one.
    pub entered: Vec<rubra.physics.Visit>
    pub left: Vec<rubra.physics.Visit>
    /// Who was taken off the stage since the `advance` or `step` before that one, for the stores of the game.
    pub gone: Vec<rubra.core.Entity>
    /// The things of squares that came in the last `Region.update`, and those that the next one takes away.
    pub came: Vec<Arrival>
    pub going: Vec<Arrival>

}
```

Everything that is there. Take things off with `take_away`, so that nothing of them is left.

### Stage.keep_acting

```blood
pub fn Stage.keep_acting(
    mut stage: Stage,
    move figure: rubra.model.Figure,
    move states: rubra.model.States,
    senses: Senses,
) -> FigureId requires states.fits(figure)
```

Keeps the figure of a model like `keep_figure`, but lets states choose what it shows. Give it to things
with `give_figure`. Each then has an actor of its own in `actors`.

```blood
let figure = stage.keep_acting(move model.figure, move states, legs)
let _ = stage.give_figure(hero, figure)
```

### Stage.tell

```blood
pub fn Stage.tell(mut stage: Stage, entity: rubra.core.Entity, signal: rubra.model.SignalId) -> bool
```

Tells the states of a figure that something has happened, such as a shot. They hear it in the next
`advance`. Returns whether the thing has a figure with states.

### Stage.has_told

```blood
pub fn Stage.has_told(stage: Stage, entity: rubra.core.Entity, cue: rubra.model.CueId) -> bool
```

Whether a movement of a figure told this in the last `advance`, such as a foot that came down. With
`next_step` it is known once that has said that no step is left.

```blood
if stage.has_told(hero, foot_down) { mixer.play(step) }
```

### Stage.edit_pose

```blood
pub fn Stage.edit_pose(
    mut stage: Stage,
    entity: rubra.core.Entity,
    change: (rubra.model.Figure, mut rubra.model.Pose) -> (),
) -> bool
```

Changes how a figure stands before it is drawn, such as a hand that reaches or a head that looks at
something. Do it after `advance`. It counts until the next one, and leaves the movements alone. All places
in there are as seen from the model, see `seen_from`. Works with every figure, also with one that only has
`Gaits`. Returns whether the thing has a figure.

```blood
let _ = stage.edit_pose(hero, { figure, mut pose => figure.grab(mut pose, rifle, grip) })
```

### Stage.seen_from

```blood
pub fn Stage.seen_from(stage: Stage, entity: rubra.core.Entity, place: math.Vec3) -> Option<math.Vec3>
```

A place in the world as seen from the model of a thing, for `edit_pose`. Nothing when it is not there.

### Stage.add_block

```blood
pub fn Stage.add_block(
    mut stage: Stage,
    middle: math.Vec3,
    size: math.Vec3,
    colour: rubra.core.Colour = rubra.core.Colour.LIGHT_GREY,
) -> rubra.core.Entity
```

Adds a block that stands still, such as a floor, a wall or a stair, with its middle at `middle`. `size` is
how long all of it is along each side, as in the file of a level.

```blood
let floor = stage.add_block(math.Vec3.new(0.0, -0.5, 0.0), math.Vec3.new(20.0, 1.0, 20.0), .SLATE)
```

### Stage.add_seen

```blood
pub fn Stage.add_seen(
    mut stage: Stage,
    at: math.Vec3,
    look: Look,
    rotation: math.Quat = math.Quat.IDENTITY,
) -> rubra.core.Entity
```

Adds something that is only seen, and that everybody goes through, such as a sign or the top of a tree. Of
a look without a form nothing is seen, as there is no body to take one from.

### Stage.add_cloth

```blood
pub fn Stage.add_cloth(
    mut stage: Stage,
    move cloth: rubra.physics.Cloth,
    look: Look = Look {},
) -> rubra.core.Entity
```

Adds a cloth or a rope, which is seen in the colour or the material of `look`, a sheet from both sides.
Change its wind and its pins in `stage.cloths`. Its place is that of its first point.

```blood
let flag = stage.add_cloth(move sheet, rubra.scene.Look { colour: rubra.core.Colour.RED })
```

### Stage.pin_cloth

```blood
pub fn Stage.pin_cloth(
    mut stage: Stage,
    cloth: rubra.core.Entity,
    point: u64,
    to: rubra.core.Entity,
) -> bool
```

Pins a point of a cloth to a thing of the stage, such as a cape to somebody's back. Returns whether both
are there.

### Stage.give_wheels

```blood
pub fn Stage.give_wheels(
    mut stage: Stage,
    entity: rubra.core.Entity,
    move vehicle: rubra.physics.Vehicle,
    wheel: Look = Look {},
) -> bool
```

Puts a loose thing on wheels. Drive it with `stage.vehicles`. Each wheel is seen as `wheel`, with its axle
along `x`, or as a black tyre of the right size. Returns whether the thing is loose.

```blood
let _ = stage.give_wheels(car, rubra.physics.Vehicle.car(half))
let _ = stage.vehicles.edit(car, { mut c => c.gas = window.input.arrows().y })
```

### Stage.give_limbs

```blood
pub fn Stage.give_limbs(
    mut stage: Stage,
    entity: rubra.core.Entity,
    mass: f32 = 75.0,
) -> bool requires mass > 0.0
```

Finds the limbs of a thing's figure by the names of its bones, for `fall` and `shoot`. Ten are looked for:
torso, head, and an upper and a lower arm, a thigh and a shin on each side. `mass` is that of somebody of
1.8 metres, and whoever is taller weighs more. Returns whether all bones were found, which works with the
names that Blender, Mixamo and most others give them.

```blood
let _ = stage.give_limbs(hero)
```

### Stage.give_own_limbs

```blood
pub fn Stage.give_own_limbs(
    mut stage: Stage,
    entity: rubra.core.Entity,
    limbs: rubra.physics.Limbs,
    nodes: Vec<u64>,
) -> bool
```

The same with limbs of one's own, such as those of a horse. They are given in metres as the figure stands
at rest, seen from the thing, and `nodes` has the node of the figure that each of them goes along with.

### Stage.limbs

```blood
pub fn Stage.limbs(stage: Stage, entity: rubra.core.Entity) -> Option<view rubra.physics.Limbs>
```

The limbs of a thing, such as for the name of the one that a `Shot` met.

### Stage.fall

```blood
pub fn Stage.fall(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Lets somebody with limbs fall down as they stand or run, and lie there until `rise`. They walk no more
meanwhile, and their place goes along with the torso. Returns whether they have limbs.

```blood
if health == 0 { let _ = stage.fall(hero) }
```

### Stage.knock

```blood
pub fn Stage.knock(mut stage: Stage, shot: Shot, push: math.Vec3) -> bool
```

Lets somebody fall whom a shot of `push` newton seconds hit, at that limb and place.

```blood
if stage.shoot(muzzle, forward) is .Some(shot) { let _ = stage.knock(shot, forward.scale(8.0)) }
```

### Stage.rise

```blood
pub fn Stage.rise(
    mut stage: Stage,
    entity: rubra.core.Entity,
    seconds: f32 = 0.6,
) -> bool requires seconds > 0.0
```

Lets somebody who fell come back into their movements within `seconds`, where they lie. Returns whether
they had fallen.

### Stage.has_fallen

```blood
pub fn Stage.has_fallen(stage: Stage, entity: rubra.core.Entity) -> bool
```

Whether somebody lies there, or is still falling.

### Stage.shoot

```blood
pub fn Stage.shoot(
    mut stage: Stage,
    from: math.Vec3,
    direction: math.Vec3,
    far: f32 = rubra.physics.FAR,
    search: rubra.physics.Search = rubra.physics.Search.SHOT,
) -> Option<Shot>
```

What a shot from `from` in `direction` meets first within `far` metres. Of those with limbs it is the
limbs that count, as they are shown right now, and not the body with which they walk. That is only looked
at here, so limbs take no time while nobody shoots.

### Stage.give_feet

```blood
pub fn Stage.give_feet(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Lets somebody who walks put their feet on the ground as it is, and not only as high as their middle: on
slopes, on stairs, and with one foot on a kerb. The hips come down so that the lower foot gets there. The
bones are found by their names, as in `give_limbs`. Returns whether they were.

```blood
let _ = stage.give_feet(hero)
```

### Stage.keep_figure

```blood
pub fn Stage.keep_figure(
    mut stage: Stage,
    move figure: rubra.model.Figure,
    gaits: Gaits = Gaits {},
) -> FigureId
```

Keeps the figure of a model, so that things with that model can move.

```blood
let shown = picture.keep_model(model, [0.4])?
let gaits = rubra.scene.Gaits.find(model.figure)
let figure = stage.keep_figure(move model.figure, gaits)
let _ = stage.looks.insert(hero, rubra.scene.Look.model(shown))
let _ = stage.give_figure(hero, figure)
```

### Stage.give_figure

```blood
pub fn Stage.give_figure(mut stage: Stage, entity: rubra.core.Entity, id: FigureId) -> bool
```

Lets a thing move whose look is the model that this figure is from. Who walks is shown walking, running or
falling by itself, and everyone else standing. One from `keep_acting` begins with its first state. With
another figure than before, `give_limbs` and `give_feet` have to be called again. Returns whether the
thing is there.

### Stage.play

```blood
pub fn Stage.play(
    mut stage: Stage,
    entity: rubra.core.Entity,
    movement: u64,
    fade: f32 = 0.2,
    is_repeated: bool = true,
) -> bool
```

Plays a movement of its figure over whatever a thing does, such as waving, and comes in within `fade`
seconds. One that is not repeated ends by itself. Returns whether the thing has a figure with
that movement.

### Stage.stop

```blood
pub fn Stage.stop(mut stage: Stage, entity: rubra.core.Entity, fade: f32 = 0.2) -> bool
```

Ends the movement of `play` within `fade` seconds. Returns whether the thing has a figure.

### Stage.is_playing

```blood
pub fn Stage.is_playing(stage: Stage, entity: rubra.core.Entity) -> bool
```

Whether a movement of `play` still goes on.

### Stage.hang

```blood
pub fn Stage.hang(
    mut stage: Stage,
    entity: rubra.core.Entity,
    on: rubra.core.Entity,
    at: math.Vec3,
    rotation: math.Quat = math.Quat.IDENTITY,
) -> bool
```

Hangs a thing on another one, `at` as seen from the middle of that, or from the feet of somebody who
walks. It goes along and turns with it, and may hang on something that hangs itself. Its body is driven
until `let_go`, and goes through what it hangs on when that is loose. Somebody who walks sits still
meanwhile. A path that it had ends, and a spin goes on.

Returns whether that was possible: both have to be there, and nothing hangs on itself, over whatever else.

### Stage.hang_here

```blood
pub fn Stage.hang_here(mut stage: Stage, entity: rubra.core.Entity, on: rubra.core.Entity) -> bool
```

Hangs a thing on another one right where it is, such as a crate that somebody picks up. Otherwise like
`hang`.

### Stage.let_go

```blood
pub fn Stage.let_go(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Lets a thing go that hung on another one. It stays where it is, and goes its own way from there: what is
loose falls, as fast as it was carried. What hangs on it still does. Returns whether it hung on something.

### Stage.hangs_on

```blood
pub fn Stage.hangs_on(stage: Stage, entity: rubra.core.Entity) -> Option<rubra.core.Entity>
```

What a thing hangs on, if it does.

### Stage.place_held

```blood
pub fn Stage.place_held(
    stage: Stage,
    entity: rubra.core.Entity,
    held: rubra.model.Held,
) -> Option<rubra.core.Placing>
```

Where something is in the world that hangs on a bone of a figure, as `draw` showed that figure last. Ask
after `draw`, and draw it there. Nothing for a thing without a figure.

```blood
stage.draw(camera, mut picture)
if stage.place_held(hero, sword) is .Some(placing) { picture.mesh(blade, placing) }
```

### Stage.add_terrain

```blood
pub fn Stage.add_terrain(
    mut stage: Stage,
    move land: rubra.draw.Terrain,
    look: Look = Look {},
) -> Option<rubra.core.Entity>
```

Adds land. What falls comes to rest on it where it is seen, and nobody trips over its edges. It is seen in
the colour, the material or the finish of `look`. Nothing comes back when all of it is one hole.

```blood
let hills = stage.add_terrain(move land, rubra.scene.Look { colour: rubra.core.Colour.GREEN })
```

### Stage.change_terrain

```blood
pub fn Stage.change_terrain(
    mut stage: Stage,
    entity: rubra.core.Entity,
    around: math.Vec3,
    radius: f32,
    height: (math.Vec3, f32) -> f32,
) -> bool requires radius > 0.0
```

Changes land around a place, for those who see it and for those who stand on it, see
`rubra.draw.Terrain.change`. What lies there wakes up. Returns whether there is such land.

All of its heights are handed to the physics again, which takes about a millisecond for 500 by 500 of
them.

### Stage.build

```blood
pub fn Stage.build(
    mut stage: Stage,
    level: rubra.core.Level,
    model: str -> Option<rubra.draw.ModelId>,
) -> Built fails { rubra.core.BadLevel } requires !level.is_flat
```

Puts everything on the stage that a level has, beside what is there already. The level has to be read
with a `level_reader`.

`model` is asked once for each name that a `look` has as its `model`, and says which model of the picture
that is. Without an answer such a thing is seen in the shape of its body, so a test or a server passes
`{ _ => .None }`.

```blood
let built = stage.build(level, { name => .Some(assets.model(mut picture, "models/$name.glb")) })?
for i in 0..level.things.len() {
    if level.component<Coin>(level.things[i], "coin") is .Some(coin) {
        let _ = coins.insert(built.entities[i], coin)
    }
}

```
Values that cannot be, such as a ball without a size, are mistakes with their line. Then nothing is built.

### Stage.thing_of

```blood
pub fn Stage.thing_of(stage: Stage, area: rubra.core.Entity) -> rubra.core.Entity
```

The thing that an area belongs to. A thing of a level with a `body` and an `area` has two bodies, and an
entity of its own for the second one. So does each limb of somebody who fell. For every other entity it is
that itself, so ask it of each visit.

```blood
for visit in stage.entered { let door = stage.thing_of(visit.area) }
```

### Stage.draw

```blood
pub fn Stage.draw(mut stage: Stage, camera: rubra.camera.Camera, mut picture: rubra.draw.Picture)
```

Draws everything as `camera` sees it. What else belongs into the picture can be drawn before and after it.
Always give it the same picture, or one that is new, as the meshes of the shapes are kept in there.

### Stage.give_path

```blood
pub fn Stage.give_path(
    mut stage: Stage,
    entity: rubra.core.Entity,
    move stops: Vec<math.Vec3>,
    how: rubra.physics.Travel = rubra.physics.Travel {},
) -> bool requires how.speed > 0.0 && how.wait >= 0.0
```

Sends a thing from stop to stop, whatever is in its way, such as a lift. The stops are as seen from
where it is now and how it is turned: `(0, 3, 0)` is 3 metres above. It sets out at once from where it
is, and with `.Again` and `.ToAndFro` that is a stop as well. One that hangs on something has its path
there. Its body is driven from then on, and without a body it is only seen on its way.

```blood
stage.give_path(ferry, [math.Vec3.new(6.8, 0.0, 0.0)].to_vec(), rubra.physics.Travel {
    speed: 2.5
    wait: 1.5
    repeats: .ToAndFro
})

```
Returns whether that was possible, which it is not without stops or for somebody who walks.

### Stage.take_path

```blood
pub fn Stage.take_path(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Ends the path of a thing, right where it is. Returns whether it was still on its way.

### Stage.is_on_path

```blood
pub fn Stage.is_on_path(stage: Stage, entity: rubra.core.Entity) -> bool
```

Whether a thing is still on its way along a path. One that goes to and fro always is.

### Stage.give_spin

```blood
pub fn Stage.give_spin(mut stage: Stage, entity: rubra.core.Entity, spin: math.Vec3) -> bool
```

Lets a thing turn on and on, by `spin` radians a second around its own `x`, `y` and `z`, such as a
turntable or a bar that sweeps people off. Whoever stands on it is carried round. It can go along a path
meanwhile. Its body is driven from then on, until it gets a `spin` of 0.

Returns whether that was possible, which it is not for somebody who walks.

### Stage.new

```blood
pub fn Stage.new() -> Stage
```

An empty stage, on which things fall as on Earth.

### Stage.clear

```blood
pub fn Stage.clear(mut stage: Stage)
```

Makes the stage as empty as a new one, for the next level. Only the figures of `keep_figure` stay.
Entities are counted from the beginning again, so empty the stores of the game as well.

### Stage.add

```blood
pub fn Stage.add(
    mut stage: Stage,
    move body: rubra.physics.Body,
    look: Look = Look {},
) -> rubra.core.Entity
```

Adds a thing with a body. Without a look it is seen in the shape of its body, and an area not at all.

```blood
let ball = stage.add(rubra.physics.Body.loose(.Ball(0.5), place, 300.0), Look { colour })
```

### Stage.add_place

```blood
pub fn Stage.add_place(
    mut stage: Stage,
    at: math.Vec3,
    rotation: math.Quat = math.Quat.IDENTITY,
) -> rubra.core.Entity
```

Adds a thing without a body, such as a sign, a lamp, or only a place. It is not seen until it gets a look
with a form.

### Stage.take_away

```blood
pub fn Stage.take_away(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Takes a thing off the stage, together with all that hangs on it. `gone` tells who that was. Returns
whether it was there.

### Stage.give_body

```blood
pub fn Stage.give_body(mut stage: Stage, entity: rubra.core.Entity, body: rubra.physics.Body) -> bool
```

Gives a body to a thing that is there, where the thing is: the place and the turn of `body` do not count.
While the thing hangs on something or goes along a path the body is driven. Returns whether that was
possible, which it is not for somebody who walks.

### Stage.position

```blood
pub fn Stage.position(stage: Stage, entity: rubra.core.Entity) -> Option<math.Vec3>
```

Where a thing is seen right now: its middle, or the feet of somebody who walks. After `step`, and between
`next_step` and the next one, that is where the last step left it. After `advance` it is on its way there
from the step before, as far as time has come, so a camera that follows it does not tremble.

### Stage.placing

```blood
pub fn Stage.placing(stage: Stage, entity: rubra.core.Entity) -> Option<rubra.core.Placing>
```

The same with the way it is turned, such as to draw something of the game's own there.

### Stage.put

```blood
pub fn Stage.put(
    mut stage: Stage,
    entity: rubra.core.Entity,
    at: math.Vec3,
    rotation: Option<math.Quat> = .None,
) -> bool
```

Puts a thing somewhere else at once: its middle, or the feet of somebody who walks. When it hangs on
something, `at` is as seen from that. What is loose is at rest there, a path ends, and a spin goes on.
Without a `rotation` it stays turned as it is. Returns whether it is there.

### Stage.push

```blood
pub fn Stage.push(mut stage: Stage, entity: rubra.core.Entity, faster: math.Vec3) -> bool
```

Makes a loose thing faster by so many metres a second, whatever it weighs, such as `(0, 5, 0)` for a hop.
`world.push` counts in newton seconds, for what should move something light further than something heavy.
Returns whether it can be pushed.

### Stage.advance

```blood
pub fn Stage.advance(mut stage: Stage, seconds: f32)
```

Goes on by the time of a frame, in as many steps as are due, and shows everything between the last two.
With 0 seconds all stands still, which is all that a pause needs.

```blood
stage.advance(window.seconds)
for visit in stage.entered { .. }
```

### Stage.step

```blood
pub fn Stage.step(mut stage: Stage)
```

Goes on by a single step, and shows everything where that left it. For tests, and for a game that keeps
its own time.

### Stage.begin_frame

```blood
pub fn Stage.begin_frame(mut stage: Stage, seconds: f32)
```

Begins a frame of a game that has something to do in each step, in place of `advance`. Go on with
`next_step` until it says no.

```blood
stage.begin_frame(window.seconds)
while stage.next_step() { rules(mut game) }
```

### Stage.next_step

```blood
pub fn Stage.next_step(mut stage: Stage) -> bool
```

Goes on by the next step of this frame, or returns that there is none left. What happened is that of this
one step.

### Stage.add_walker

```blood
pub fn Stage.add_walker(
    mut stage: Stage,
    feet: math.Vec3,
    build: rubra.character.Build = rubra.character.Build {},
    look: Look = Look {},
    facing: f32 = 0.0,
) -> rubra.core.Entity
```

Adds somebody who walks, with the soles at `feet`, looking towards `facing`, in radians around the way up
from `+z`.

```blood
let hero = stage.add_walker(math.Vec3.ZERO)
```

### Stage.give_walker

```blood
pub fn Stage.give_walker(
    mut stage: Stage,
    entity: rubra.core.Entity,
    build: rubra.character.Build = rubra.character.Build {},
) -> bool
```

Gives legs and a body to a thing that is there. Its place is that of the feet, and they look where it is
turned to. Returns whether that was possible, which it is not while it hangs on something or has a path.

### Stage.steer

```blood
pub fn Stage.steer(mut stage: Stage, entity: rubra.core.Entity, wish: math.Vec3) -> bool
```

Lets somebody go along `wish`, in metres per second, until told otherwise. Returns whether they walk.

### Stage.jump

```blood
pub fn Stage.jump(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Lets somebody jump, if they stand on something, did so a moment ago, or will in a moment. Returns whether
they walk at all.

### Stage.is_standing

```blood
pub fn Stage.is_standing(stage: Stage, entity: rubra.core.Entity) -> bool
```

Whether somebody stands or goes on something, and is not in the air.

### Stage.make_ways

```blood
pub fn Stage.make_ways(
    mut stage: Stage,
    who: rubra.nav.Who = rubra.nav.Who {},
) fails { rubra.nav.BadMap }
```

Makes the map that walkers of one size find their ways on, from all fixed bodies on the stage, terrains
among them. Make it again when what stands there has changed; who is on the way goes on.

```blood
stage.make_ways()?
let _ = stage.send(hero, door)
```

### Stage.edit_map

```blood
pub fn Stage.edit_map(mut stage: Stage, change: (mut rubra.nav.Map) -> ()) -> bool
```

Changes the map, such as to shut a door on it or to say what mud costs. False before `make_ways`.

```blood
let _ = stage.edit_map({ mut map => map.block(doorway) })
```

### Stage.send

```blood
pub fn Stage.send(mut stage: Stage, entity: rubra.core.Entity, goal: math.Vec3) -> bool
```

Sends a walker to a place, at the pace at which they walk. False when they are no walker, or there is no
map yet.

### Stage.stop_sending

```blood
pub fn Stage.stop_sending(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Lets a walker stand where they are, and steer them yourself again. False when they were not sent.

### Stage.is_there

```blood
pub fn Stage.is_there(stage: Stage, entity: rubra.core.Entity) -> bool
```

Whether a walker who was sent is at their goal, or as close to it as others let them.

## Shot

```blood
@derive(Copy)
pub struct Shot {
    /// With the thing itself in `entity`, also when a limb was met.
    pub hit: rubra.physics.Hit
    /// Its number in `Stage.limbs`, when the thing has any.
    pub limb: Option<u64>
}
```

What `Stage.shoot` met.

## FigureId

```blood
@derive(Copy, Eq)
pub struct FigureId { priv index: u32 }
```

A figure that was given to the stage with `keep_figure`.

## Gaits

```blood
@derive(Copy)
pub struct Gaits {
    pub standing: Option<u64> = .None
    pub walking: Option<u64> = .None
    pub running: Option<u64> = .None
    pub jumping: Option<u64> = .None
    pub falling: Option<u64> = .None
    pub climbing: Option<u64> = .None
    pub swimming: Option<u64> = .None
    /// Standing ducked, and walking so.
    pub ducking: Option<u64> = .None
    pub sneaking: Option<u64> = .None
}
```

Which movement of a figure shows what, by its number in `Figure.movements`. For one that is missing
another is taken that comes close, and `standing` in the end, so have at least that one. How long a
stride of the walking has to be says `rubra.character.Build`.

### Gaits.find

```blood
pub fn Gaits.find(figure: rubra.model.Figure) -> Gaits
```

Finds the movements by their names. Capitals do not matter, and it is enough that the word is in the name:
stand or idle, walk, run, jump, fall, climb, swim, duck or crouch, and sneak. One that is called "air" is
for jumping and falling, where those are missing.

## level_reader

```blood
pub fn level_reader() -> rubra.core.LevelReader
```

A reader for levels in 3D that knows all components of Rubra: `body`, `area`, `look`, `lamp`, `walker`,
`path` and `spin`, and the `view`. Name those of the game to it as well, and then read.

```blood
let reader = rubra.scene.level_reader()
reader.component<Coin>("coin")
let level = reader.read("levels/harbour.toml")?
```

## level_camera

```blood
pub fn level_camera(level: rubra.core.Level) -> rubra.camera.Camera
```

A camera that sees a level as its `view` says: from `distance` metres behind the place `at`, turned and
tilted like that. Whom it follows after that it goes to softly. Without a `view` it is a new one.

```blood
let camera = rubra.scene.level_camera(level)
```

## LevelSquares

```blood
pub struct LevelSquares {
}
```

The squares of a level. It has no land but what stands in its files.

### LevelSquares.new

```blood
pub fn LevelSquares.new(folder: str, opened: rubra.core.OpenedLevel) -> LevelSquares
```

The squares of a level that was opened with `rubra.core.LevelReader.open`. `folder` is the name that it
was opened with. Components of the game are named on `Region.reader`, and far off only the boxes are seen
of a level that has none of them.

```blood
let reader = rubra.scene.level_reader()
let opened = reader.open("levels/town")?
let squares = rubra.scene.Region.new(rubra.scene.LevelSquares.new("levels/town", opened))
```

## Built

```blood
pub struct Built {
    /// For each of `level.things` its entity, in the same order. Some may have been taken away since.
    pub entities: Vec<rubra.core.Entity>
}
```

What a level became on a stage. The lists of numbers come from the level, so ask with the same one.

### Built.find

```blood
pub fn Built.find(built: Built, level: rubra.core.Level, id: str) -> Option<rubra.core.Entity>
```

The thing with this id.

```blood
let hero = built.find(level, "hero")
```

### Built.from_prefab

```blood
pub fn Built.from_prefab(built: Built, level: rubra.core.Level, name: str) -> Vec<rubra.core.Entity>
```

All things that are made from this prefab, in the order of the level.

### Built.with_tag

```blood
pub fn Built.with_tag(built: Built, level: rubra.core.Level, tag: str) -> Vec<rubra.core.Entity>
```

All things that have this tag, in the order of the level.

## Look

```blood
@derive(Eq)
pub struct Look {
    /// A model is tinted by it, so give one `WHITE` to see it as it was made.
    pub colour: rubra.core.Colour = rubra.core.Colour.LIGHT_GREY
    /// What it is made of, from `Picture.keep_material`. A model has its own.
    pub material: rubra.draw.MaterialId = rubra.draw.PLAIN
    /// The same said without a picture, and going before `material`.
    pub finish: Option<Finish> = .None
    pub form: Form = .Body
    /// Where it is drawn as seen from the thing, how it is turned there, and how large it is.
    pub placing: rubra.core.Placing = rubra.core.Placing.SAME
    pub is_hidden: bool = false
}
```

What a thing looks like. It is seen where the thing is, between its last two steps.

```blood
let _ = stage.looks.edit(door, { mut look => look.colour = rubra.core.Colour.RED })
```

### Look.model

```blood
pub fn Look.model(model: rubra.draw.ModelId, size: f32 = 1.0) -> Look
```

A model as it was made, `size` times as large, for something whose middle is that of the model.

## Finish

```blood
@derive(Copy, Eq)
pub struct Finish {
    /// From 0 for wood or skin to 1 for bare metal.
    pub metal: f32 = 0.0
    /// From 0 for a mirror to 1 for chalk.
    pub roughness: f32 = 0.8
    /// How strongly it shines in its own colour. 0 is not at all.
    pub glow: f32 = 0.0
}
```

What a surface is like. The stage keeps a material for each one that is different, for as long as the
picture lasts. So do not change these numbers from frame to frame.

## Form

```blood
@derive(Eq)
pub enum Form {
    /// The shape of its body. A thing without one is not seen.
    Body
    /// A ball, a box, a hull and so on, whatever its body is.
    Shape(rubra.physics.Shape)
    /// From `Picture.keep`.
    Mesh(rubra.draw.MeshId)
    /// From `Picture.keep_model`. With `give_figure` it moves.
    Model(rubra.draw.ModelId)
}
```

Which form a thing is seen in.

## Visit

```blood
pub struct Visit {
    pub hour: f32
    pub place: math.Vec3
    /// Whatever the game wants, such as which movement to show there.
    pub doing: u32 = 0
}
```

From this hour on somebody is on their way to a place, and does something there.

## Person

```blood
pub struct Person {
    pub stops: Vec<Visit>
    /// Metres per second.
    pub speed: f32 = 1.4
    pub look: Look = Look {}
    pub build: rubra.character.Build = rubra.character.Build {}
}
```

Somebody with a day of their own. The visits are in the order of their hours, from 0 to below 24.

## People

```blood
pub struct People {
    /// Within so many metres of who is watched somebody is a walker.
    pub near: f32 = 60.0
}
```

All people of a world.

### People.new

```blood
pub fn People.new(near: f32 = 60.0) -> People
```

Nobody is there yet.

### People.add

```blood
pub fn People.add(mut people: People, move person: Person) -> u64 requires !person.stops.is_empty()
```

Takes somebody in, who begins at the place of the last visit of the day. Returns their number.

### People.len

```blood
pub fn People.len(people: People) -> u64
```

How many there are.

### People.place

```blood
pub fn People.place(people: People, who: u64) -> math.Vec3 requires who < people.all.len()
```

Where somebody is, with their feet there.

### People.visit

```blood
pub fn People.visit(people: People, who: u64) -> u64 requires who < people.all.len()
```

Which of their visits somebody is on the way to, or at.

### People.walker

```blood
pub fn People.walker(people: People, who: u64) -> Option<rubra.core.Entity>
requires who < people.all.len()
```

The walker on the stage that somebody is, when they are near.

### People.advance

```blood
pub fn People.advance(
    mut people: People,
    mut stage: Stage,
    hour: f32,
    seconds_of_hour: f32,
    seconds: f32,
    watched: [math.Vec3],
    is_there: (math.Vec3) -> bool,
)
```

Goes on at this hour of the day, of which `seconds_of_hour` pass in an hour. `watched` are the places that
somebody sees from, and `is_there` says whether the world is there at a place, see `Region.is_ready`.

## RegionSet

```blood
@derive(Copy)
pub struct RegionSet {
    /// The side of a square, in metres.
    pub size: f32 = 128.0
    /// Steps of heights along the side of a near square, and of a far one.
    pub across: u64 = 64
    pub coarse: u64 = 8
    /// Up to where squares are whole, and up to where they are seen at all, in metres from who is watched.
    pub near: f32 = 96.0
    pub far: f32 = 700.0
    /// So much further a square goes out than it came in, so that nothing flickers at the limit.
    pub margin: f32 = 32.0
    /// Squares come for where somebody will be in so many seconds.
    pub ahead: f32 = 4.0
    /// About so many bytes the squares may take. When that is not enough, the furthest ones stay away.
    pub most_bytes: u64 = 268_435_456
    /// So many squares are asked of the helper at once.
    pub at_once: u64 = 2
    /// Seconds that `update` may spend in a frame on taking in and letting go.
    pub budget: f32 = 0.002
    /// How far the far groups may be off, in metres.
    pub error: f32 = 0.6
    /// Who walks on the map of the near squares, and how finely it is looked at. Without them there is no
    /// map, and `send` does nothing.
    pub walk: Option<rubra.nav.Who> = .Some(rubra.nav.Who {})
    pub cell: f32 = 0.5
}
```

How large the squares of a world are, and how much of it is held.

## Arrival

```blood
pub struct Arrival {
    pub entity: rubra.core.Entity
    pub square: rubra.core.Square
    pub id: str
    pub kind: u32
    /// The number in `things` of the level of the square, when it is from one.
    pub number: Option<u64>
}
```

A thing of a square that has come or is about to go.

## Region

```blood
pub struct Region<S> {
    pub set: RegionSet
    pub source: S
    /// Reads the levels of squares. Name the components of the game on it.
    pub reader: rubra.core.LevelReader
    /// What models of the levels of squares are called in the picture.
    pub models: Map<str, rubra.draw.ModelId> = Map.new()
    /// How the land looks.
    pub land: Look = Look { colour: rubra.core.Colour.GREEN }
    /// Whether `most_bytes` does not hold all that is wanted.
    pub is_short: bool = false
    /// What could not be built from a level, once each.
    pub mistakes: Vec<str> = []
}
```

The squares of a world around those who are watched. It makes and takes away what is on a stage.

### Region.new

```blood
pub fn Region.new<S: SquareSource>(move source: S, set: RegionSet = RegionSet {}) -> Region<S>
requires set.size > 0.0 && set.across > 0 && set.coarse > 0 && set.at_once > 0
```

Nothing is there yet, until `update` is called.

### Region.update

```blood
pub fn Region.update<S: SquareSource + std.Portable + std.Storable>(
    mut squares: Region<S>,
    mut stage: Stage,
    mut helper: rubra.core.Helper<SquareJob<S>, SquareMade>,
    places: [(math.Vec3, math.Vec3)],
    clock: () -> u64,
) needs { rubra.core.Files }
```

Lets the squares around `places` come and go. Each place has the velocity with which it moves. Call it
once a frame before the stage goes on. `clock` says the time in nanoseconds, by which the frame is left in
time.

What came and what is about to go is in `stage.came` and `stage.going`.

### Region.level_of

```blood
pub fn Region.level_of<S>(squares: Region<S>, square: rubra.core.Square) -> Option<view rubra.core.Level>
```

The level of a square that is whole, when it is one of a level, such as to read the components of what is
in `stage.came` by its number.

### Region.is_ready

```blood
pub fn Region.is_ready<S>(squares: Region<S>, place: math.Vec3) -> bool
```

Whether the square of this place is whole, so that one can walk and drive there.

### Region.bytes

```blood
pub fn Region.bytes<S>(squares: Region<S>) -> u64
```

How many bytes the squares that are held take, about.

### Region.is_settled

```blood
pub fn Region.is_settled<S>(squares: Region<S>) -> bool
```

Whether all that is wanted is there, and nothing is on its way.

### Region.counts

```blood
pub fn Region.counts<S>(squares: Region<S>) -> (u64, u64)
```

How many squares are whole, and how many are seen from far.

### Region.take

```blood
pub fn Region.take<S>(mut squares: Region<S>, mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Takes a thing of a square away for good, such as a coin that was picked up. It does not come back with its
square. Returns whether it was one of a square.

### Region.add

```blood
pub fn Region.add<S: SquareSource>(
    mut squares: Region<S>,
    mut stage: Stage,
    kind: u32,
    at: math.Vec3,
    turn: math.Quat = math.Quat.IDENTITY,
) -> Option<rubra.core.Entity>
```

Puts a new thing into the square of a place, which the source makes from `kind`, see `SquareSource.made`.
It comes back with the square. Nothing when the square is not whole.

### Region.set_value

```blood
pub fn Region.set_value<S>(mut squares: Region<S>, square: rubra.core.Square, name: str, value: str)
```

Notes a value of the game in a square, such as that its door is open.

### Region.value

```blood
pub fn Region.value<S>(squares: Region<S>, square: rubra.core.Square, name: str) -> Option<str>
```

What was noted under this name in a square.

### Region.restore

```blood
pub fn Region.restore<S>(mut squares: Region<S>, square: rubra.core.Square, move changes: SquareChanges)
```

Hands the changes of a saved game back, before the square comes. Those of a square that is there already
only count when it comes the next time.

### Region.changed

```blood
pub fn Region.changed<S>(
    mut squares: Region<S>,
    stage: Stage,
) -> Vec<(rubra.core.Square, SquareChanges)>
```

The squares that were changed since this was asked the last time, with all their changes, for saving. It
looks where the loose things of the squares that are there lie now.

### Region.draw

```blood
pub fn Region.draw<S>(mut squares: Region<S>, mut picture: rubra.draw.Picture)
```

Draws the squares that are far off, and lets go of what the picture keeps of those that are gone. The near
ones are on the stage, and are drawn with it.

## Lying

```blood
@derive(std.Json)
pub struct Lying {
    pub id: str
    /// What a source is asked to make, for one that was added.
    pub kind: u32 = 0
    pub x: f32
    pub y: f32
    pub z: f32
    /// How it is turned, as the numbers of a quaternion.
    pub qx: f32
    pub qy: f32
    pub qz: f32
    pub qw: f32
}
```

Where a thing of a square lies now, or one that the game added.

## Noted

```blood
@derive(std.Json)
pub struct Noted {
    pub name: str
    pub value: str
}
```

A value of the game in a square.

## SquareChanges

```blood
@derive(std.Json)
pub struct SquareChanges {
    /// Those that are gone for good.
    pub taken: Vec<str> = []
    pub moved: Vec<Lying> = []
    pub added: Vec<Lying> = []
    pub values: Vec<Noted> = []
}
```

All that was changed in one square, by the ids of its things.

## SquareJob

```blood
pub struct SquareJob<S> {
}
```

A square that a `Region` asks its helper for. A game only names it for `rubra.core.with_helper`.

## SquareMade

```blood
pub struct SquareMade {
}
```

What the helper made of a square. A game only names it for `rubra.core.with_helper`.

## SquareThing

```blood
pub struct SquareThing {
    /// By this a saved game knows it. It is there once in its square.
    pub id: str
    /// Whatever the game wants to tell apart, such as trees from coins.
    pub kind: u32 = 0
    pub at: math.Vec3
    pub turn: math.Quat = math.Quat.IDENTITY
    /// Without one it is only seen.
    pub body: Option<rubra.physics.Body> = .None
    pub look: Look = Look {}
}
```

One thing of a square.

## SquareThings

```blood
pub struct SquareThings {
    pub things: Vec<SquareThing> = []
    /// The files of a level of which this is a square. Only the things of the square are built, with
    /// `Region.reader`.
    pub level: Option<LevelFiles> = .None
}
```

What is in a square that is near: single things, and a part of a level.

## LevelFiles

```blood
pub struct LevelFiles {
    pub folder: str
    pub files: Vec<(str, Vec<u8>)>
}
```

The files that reading one square of a level takes.

## SquareView

```blood
pub struct SquareView {
    pub meshes: Vec<rubra.model.Mesh> = []
    pub things: Vec<rubra.draw.FarThing> = []
}
```

What the far group of a square is made of, see `rubra.draw.far_group`.

## SquareSource

```blood
pub trait SquareSource {
    /// The same source again, for the helper.
    fn duplicate(source: Self) -> Self

    /// Whether the world has this square.
    fn has(source: Self, square: rubra.core.Square) -> bool

    /// The files that it needs for this square, one by one, until it wants no more.
    fn next_file(source: Self, square: rubra.core.Square, files: [rubra.core.Gathered]) -> Option<str>

    /// Heights in metres for `across` steps along each side of the square, and one row more on every side, so
    /// that there is no seam: `(across + 3)` by `(across + 3)` of them, along `x` first. None for no land.
    fn heights(source: Self, square: rubra.core.Square, across: u64) -> Vec<f32>

    /// What stands in the square.
    fn things(
        source: Self,
        square: rubra.core.Square,
        files: [rubra.core.Gathered],
    ) -> SquareThings

    /// What a thing is that the game added with `Region.add`: its body and its look. Where it is does not
    /// count.
    fn made(source: Self, square: rubra.core.Square, kind: u32) -> SquareThing

    /// What is seen of it from far off.
    fn view(source: Self, square: rubra.core.Square, files: [rubra.core.Gathered]) -> SquareView
}
```

Where squares come from. All of it may run beside the game, so it needs nothing of the stage, of a
picture or of the card, and the same square has to come out the same each time.

## STEPS_PER_SECOND

```blood
pub const STEPS_PER_SECOND: u64 = 60
```

How often a second everything goes on, unless a game sets `Stage.steps` to something else.
