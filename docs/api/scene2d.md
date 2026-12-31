# rubra.scene2d

Everything that a game can use. How to use it is on [its page](../../pkg/scene2d/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Stage.draw

```blood
pub fn Stage.draw(mut stage: Stage, camera: rubra.draw2d.Camera, mut sheet: rubra.draw2d.Sheet)
```

Draws everything, as the camera sees it. What was drawn on the sheet before lies behind, and what comes
later in front. The camera counts in metres, and `scale` says how large they are.

`sheet.placing` is afterwards what it was before. A game that draws more in the world places the sheet
with `scaled`.

## Figure

```blood
pub struct Figure {
    pub sprites: rubra.draw2d.Sprites
    /// How many dots of its picture a metre is.
    pub dots_in_metre: f32
}
```

A kind of figure: its pictures and movements, and how large they are.

Who runs goes by themselves through those movements that have these names: "stand", "run", "duck", "jump"
on the way up, "fall", "hang" along a wall, "slide" down what is too steep, and "fly". Where one is
missing another is taken, and at last the first of all.

## FigureId

```blood
@derive(Copy, Eq, Hash)
pub struct FigureId { priv index: u32 }
```

A figure that was given to a stage with `keep_figure`.

## Playing

```blood
@derive(Copy)
pub struct Playing {
    pub figure: FigureId
    /// How far it is. Its `speed` is set anew in each step for somebody who runs, and may be changed for all
    /// others.
    pub player: rubra.draw2d.Player
    /// Whether the game chose the movement, see `Stage.play`.
    pub is_chosen: bool = false
}
```

What one thing plays right now.

## Stage.keep_figure

```blood
pub fn Stage.keep_figure(
    mut stage: Stage,
    move sprites: rubra.draw2d.Sprites,
    dots_in_metre: f32,
) -> FigureId requires dots_in_metre > 0.0 && !sprites.movements.is_empty()
```

Keeps a kind of figure, for any number of things. The point of a picture that `Sprites` calls `stands` is
where the feet of somebody who runs are, and the middle of everything else.

```blood
let hero = stage.keep_figure(move sprites, 32.0)
let me = stage.add_runner(feet, rubra.scene2d.Look { shows: .Figure(hero) })
```

## Stage.figure

```blood
pub fn Stage.figure(stage: Stage, id: FigureId) -> view Figure
```

A figure that was kept, to read.

## Stage.play

```blood
pub fn Stage.play(
    mut stage: Stage,
    entity: rubra.core.Entity,
    movement: str,
    is_anew: bool = false,
    is_once: bool = false,
) -> bool
```

Lets something play the movement with this name, such as waving. Who runs goes on by themselves after a
movement that is seen once, and after any other when `play_on` says so. One that plays already goes on,
unless `is_anew` is set. Returns whether there is such a movement.

## Stage.play_on

```blood
pub fn Stage.play_on(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Lets somebody who runs go on by themselves with their movements. Returns whether they have any.

## Stage.playing

```blood
pub fn Stage.playing(stage: Stage, entity: rubra.core.Entity) -> Option<str>
```

The name of the movement that something plays.

## Stage.hang

```blood
pub fn Stage.hang(
    mut stage: Stage,
    entity: rubra.core.Entity,
    on: rubra.core.Entity,
    at: math.Vec2,
    turn: f32 = 0.0,
) -> bool
```

Hangs something on another thing: from now on it goes along with that, `at` metres from its middle and
turned by `turn`, both as seen from there. A way that it was sent on ends.

An area goes on noticing who comes. What is fixed or driven and hangs on something that nobody can push,
such as a rail on a lift, stays solid. Everything else lets others through until `let_go`, and who runs
does nothing by themselves.

Returns whether that was possible: both have to be there, and the other one must not hang on this one.

## Stage.let_go

```blood
pub fn Stage.let_go(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Lets go of something that hangs. It stays where it is and is as solid as before. What is loose or runs
goes on as fast as it was carried. Returns whether it hung.

## Stage.hangs_on

```blood
pub fn Stage.hangs_on(stage: Stage, entity: rubra.core.Entity) -> Option<rubra.core.Entity>
```

What something hangs on, if it does.

## Stage.add_lamp

```blood
pub fn Stage.add_lamp(
    mut stage: Stage,
    at: math.Vec2,
    lamp: rubra.draw2d.FlatLamp,
) -> rubra.core.Entity
```

Puts a lamp on the stage, at its own place. It moves with its entity, and can hang on others like anything
else. Its reach, height and softness are in metres here.

```blood
let torch = stage.add_lamp(at, rubra.draw2d.FlatLamp { reach: 6.0, height: 1.0, softness: 0.1 })
// In every frame:
stage.draw_lit(camera, mut sheet)
```

## Stage.draw_lit

```blood
pub fn Stage.draw_lit(
    mut stage: Stage,
    camera: rubra.draw2d.Camera,
    mut sheet: rubra.draw2d.Sheet,
    ambient: rubra.core.Colour = rubra.core.Colour { r: 70, g: 70, b: 100, a: 255 },
)
```

Draws the stage as `draw` does, lit by its lamps and by `ambient` from all around. Lamps throw shadows
behind the solid tiles of the maps and behind fixed bodies. What is drawn afterwards is not lit.

## Art

```blood
pub struct Art {
}
```

Pictures and figures by the names that levels have for them. Keep it beside the stage: what is in it stays
for the next level, and for the same one again.

```blood
for name in art.wants(level) {
    let image = assets.picture(mut sheet, "pictures/$name")
    art.give(level, mut sheet, name, image)
}
let built = stage.build(level, art)?

```
Without any art a level can be built as well, such as in a test. Then boxes stand in for its pictures.

## Art.new

```blood
pub fn Art.new() -> Art
```

Nothing is in it yet.

## Art.wants

```blood
pub fn Art.wants(art: Art, level: rubra.core.Level) -> Vec<str>
```

The files of all pictures that a level names and that are not in here yet.

## Art.give

```blood
pub fn Art.give(
    mut art: Art,
    level: rubra.core.Level,
    mut sheet: rubra.draw2d.Sheet,
    name: str,
    image: rubra.draw2d.ImageId,
)
```

Hands over a picture that was wanted. The small ones that the level has in it are cut apart, so that none
is seen at the edge of another.

## Art.give_figure

```blood
pub fn Art.give_figure(mut art: Art, name: str, figure: FigureId)
```

Hands over a figure that levels may name, from `Stage.keep_figure`.

## Built

```blood
pub struct Built {
    /// Who each thing is, by its number in `Level.things`.
    pub entities: Vec<rubra.core.Entity>
    /// The same for `Level.maps`.
    pub maps: Vec<rubra.core.Entity>
    /// Looks at where the level says that it is seen from at first, or at 0.
    pub camera: rubra.draw2d.Camera
    /// What did not stop it, and may still not be meant, such as a number that a picture does not have.
    pub notes: Vec<rubra.core.Mistake>
}
```

What a level became on a stage.

## Stage.build

```blood
pub fn Stage.build(
    mut stage: Stage,
    level: rubra.core.Level,
    art: Art = Art.new(),
) -> Built fails { rubra.core.BadLevel } requires level.is_flat
```

Puts everything of a level on the stage, beside what is there already. Call `clear` before when it is to
begin anew. The same level can be built as often as wanted, and then all goes the same way again.

```blood
let built = stage.build(level, art)?
for i in 0..level.things.len() {
    if level.component<Coin>(level.things[i], "coin") is .Some(coin) {
        let _ = coins.insert(built.entities[i], coin)
    }
}

```
Map number 0 lies in layer 0, the next one in layer 1 and so on, and a thing lies in front of the map in
its own layer. Without `art` plain boxes and squares stand in for all pictures. A level with mistakes is
refused, and the stage stays as it is.

## Built.find

```blood
pub fn Built.find(built: Built, level: rubra.core.Level, id: str) -> Option<rubra.core.Entity>
```

The thing of the level with this id.

```blood
let .Some(ferry) = built.find(level, "ferry") else { return }
```

## Built.from_prefab

```blood
pub fn Built.from_prefab(built: Built, level: rubra.core.Level, name: str) -> Vec<rubra.core.Entity>
```

All things that are made from this prefab, in the order of the level.

## Built.with_tag

```blood
pub fn Built.with_tag(built: Built, level: rubra.core.Level, tag: str) -> Vec<rubra.core.Entity>
```

All things with this tag, in the order of the level.

## Stage.thing_of

```blood
pub fn Stage.thing_of(stage: Stage, area: rubra.core.Entity) -> rubra.core.Entity
```

The thing that an area belongs to. In a level a thing with a body can have an area as well, and that is
somebody of its own on the stage. For everybody else it is themselves, so this can always be asked.

```blood
for visit in stage.entered {
    if coins.get(stage.thing_of(visit.area)) is .Some(coin) { score += coin.worth }
}
```

## level_reader

```blood
pub fn level_reader() -> rubra.core.LevelReader
```

A reader for flat levels that knows all components of Rubra: `body`, `area`, `look`, `runner`, `path` and
`spin`, and the `view`. Name those of the game to it as well, and then read.

```blood
let reader = rubra.scene2d.level_reader()
reader.component<Coin>("coin")
let level = reader.read("levels/yard.toml")?
```

## Shows

```blood
pub enum Shows {
    /// The shape of its body. Nothing when it has none, or when that is an area.
    Body
    /// A shape of its own, such as for a coin whose body is an area.
    Shape(rubra.physics2d.Shape)
    /// A picture, or a part of one.
    Picture(Picture)
    /// A figure with movements, which somebody who runs goes through by themselves. See `Figure`.
    Figure(FigureId)
    /// A flat figure with bones, which who runs goes through by themselves as well. See `Puppet`.
    Bones(PuppetId)
}
```

What is seen of a thing.

## Picture

```blood
@derive(Copy)
pub struct Picture {
    pub image: rubra.draw2d.ImageId
    /// How wide and how high all of it is seen.
    pub size: math.Vec2
    /// Only this part of it, in its dots.
    pub part: Option<rubra.draw2d.Area> = .None
}
```

A picture with its size in metres. Its middle is where the thing is.

## Look

```blood
pub struct Look {
    pub shows: Shows = .Body
    /// The colour of a shape, or that of the light on a picture, which white leaves as it is.
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
    /// What has a higher one lies in front, whether it is a thing or a map. In the same one that is
    /// who came later.
    pub layer: i32 = 0
    /// How far beside the middle of the thing it is seen, and how much further it is turned, both as seen
    /// from the thing.
    pub at: math.Vec2 = math.Vec2.ZERO
    pub turn: f32 = 0.0
    /// Whether left and right are swapped. Who runs to the left is seen swapped by themselves, so pictures of
    /// them look to the right.
    pub is_mirrored: bool = false
    pub is_hidden: bool = false
}
```

How a thing looks.

```blood
let _ = stage.looks.edit(ball, { mut look => look.colour = rubra.core.Colour.RED })
```

## Scale

```blood
@derive(Copy, Eq)
pub enum Scale {
    /// So many in any window, so that more is seen in a larger one.
    Points(f32)
    /// So many metres go from the upper edge to the lower one, however large the window is.
    High(f32)
    /// The same from left to right.
    Wide(f32)
    /// At least so many metres are seen across and down, whatever form the window has.
    Room(math.Vec2)
}
```

How many points of the sheet a metre has.

## Scale.points

```blood
pub fn Scale.points(scale: Scale, wide: f32, high: f32) -> f32
```

How many points a metre has on a sheet of so many.

## Stage.scaled

```blood
pub fn Stage.scaled(
    stage: Stage,
    camera: rubra.draw2d.Camera,
    sheet: rubra.draw2d.Sheet,
) -> rubra.draw2d.Camera
```

The camera that `draw` sees through on this sheet. Yours counts in metres, and a zoom of 1 is the scale of
the stage. Ask this one for what is under the mouse, or for where to draw something of your own in the
world:

```blood
let seen = stage.scaled(camera, sheet)
let aim = seen.to_world(sheet, mouse)
sheet.placing = seen.placing(sheet)
```

## Solid

```blood
@derive(Copy, Eq, Show)
pub enum Solid {
    /// Nothing, such as leaves in front of everything.
    Open
    /// Nobody gets in.
    Full
    /// One can jump up through it and stand on its upper side.
    Platform
}
```

What a tile does to whoever comes there.

## TileSetId

```blood
@derive(Copy, Eq, Hash)
pub struct TileSetId { priv index: u32 }
```

Pictures of tiles that were given to a stage with `keep_tiles`.

## TilePicture

```blood
@derive(Copy)
pub struct TilePicture {
    pub from: TileSetId
    /// Its number in there, and how it is turned.
    pub tile: rubra.draw2d.Tile
}
```

Which picture a tile shows.

## TileKind

```blood
@derive(Copy)
pub struct TileKind {
    /// The letter, digit or sign that stands for it where a map is written as rows of marks, such as `'#'`.
    /// See `Stage.read_map`. 0 is none.
    pub mark: u32 = 0
    pub picture: Option<TilePicture> = .None
    /// Without a picture it is seen in this colour, a platform only along its upper side.
    pub colour: rubra.core.Colour = rubra.core.Colour.GREY
    pub solid: Solid = .Open
    pub material: rubra.physics2d.Material = rubra.physics2d.Material.PLAIN
}
```

A kind of tile.

## TileId

```blood
@derive(Copy, Eq, Hash)
pub struct TileId { priv number: u16 }
```

A kind of tile that a stage knows, see `Stage.add_tile`.

## TileId.NONE

```blood
pub const TileId.NONE: TileId = TileId { number: NO_KIND }
```

Nothing at all.

## Map

```blood
pub struct Map {
    /// What has a higher one lies in front, as with a `Look`.
    pub layer: i32
    /// The light that falls on its pictures.
    pub colour: rubra.core.Colour
    pub is_hidden: bool
}
```

A map of square tiles. Change it with `set` at any time, and what is seen and what is stood upon change
together.

```blood
let _ = stage.maps.edit(ground, { mut map => map.set(4, 2, rubra.scene2d.TileId.NONE) })
```

## Map.new

```blood
pub fn Map.new(
    wide: u64,
    high: u64,
    size: f32 = 1.0,
) -> Map requires wide > 0 && high > 0 && size > 0.0 && wide * high <= std.u32.MAX.to_u64()
```

A map without any tiles yet. `size` is how long a side of a tile is, in metres.

## Map.wide

```blood
pub fn Map.wide(map: Map) -> u64
```

How many tiles it has from left to right.

## Map.high

```blood
pub fn Map.high(map: Map) -> u64
```

How many tiles it has from top to bottom.

## Map.size

```blood
pub fn Map.size(map: Map) -> f32
```

How long a side of a tile is, in metres.

## Map.at

```blood
pub fn Map.at(map: Map, x: i64, y: i64) -> TileId
```

What lies at a place of the map, by column and row from the upper left. Outside there is nothing.

## Map.set

```blood
pub fn Map.set(
    mut map: Map,
    x: u64,
    y: u64,
    tile: TileId,
    quarters: u8 = 0,
    is_mirrored: bool = false,
) requires x < map.wide && y < map.high
```

Puts another tile there, or `TileId.NONE`. It is seen when the stage is drawn next, and solid in the next
step.

Its picture can lie turned by `quarters` with the clock, and `is_mirrored` swaps left and right before
that. What is solid stays as it is.

## Stage.keep_tiles

```blood
pub fn Stage.keep_tiles(mut stage: Stage, move set: rubra.draw2d.TileSet) -> TileSetId
```

Keeps a set of pictures for tiles, for all maps.

## Stage.add_tile

```blood
pub fn Stage.add_tile(mut stage: Stage, kind: TileKind) -> TileId
```

Tells the stage about a kind of tile, and returns what to give to `Map.set`.

## Stage.tile

```blood
pub fn Stage.tile(stage: Stage, tile: TileId) -> Option<TileKind>
```

What a tile is like, or nothing for `TileId.NONE`.

## Stage.add_map

```blood
pub fn Stage.add_map(mut stage: Stage, move map: Map, at: math.Vec2) -> rubra.core.Entity
```

Puts a map on the stage, with its upper left corner at `at`. It can be sent and hung like any other thing.

## Stage.give_map

```blood
pub fn Stage.give_map(mut stage: Stage, entity: rubra.core.Entity, move map: Map)
```

Makes a thing a map, whose upper left corner is where the thing is.

## Stage.read_map

```blood
pub fn Stage.read_map(
    stage: Stage,
    rows: str,
    size: f32 = 1.0,
    other: (u32, math.Vec2) -> (),
) -> Map
```

A map from rows as they look, such as `"#..#\n####"`, with the marks of `add_tile`. A dot and a space are
nothing. Every other mark is told to `other` with the middle of its place as seen from the map, for coins
and the like. Rows that are shorter than the longest end with nothing. A map has at most 4,194,304 tiles
this way: rows that would make it larger are read only from their left and from the top, as far as they
fit.

```blood
let map = stage.read_map(rows) { mark, at =>
    if mark == 'o' { coins.push(at) }
}
```

## Stage.tile_marked

```blood
pub fn Stage.tile_marked(stage: Stage, mark: u32) -> Option<TileId>
```

The kind of tile that this mark stands for.

## Stage.tile_at

```blood
pub fn Stage.tile_at(stage: Stage, map: rubra.core.Entity, at: math.Vec2) -> Option<(i64, i64)>
```

Which tile of a map lies at a place on the stage, as column and row. Outside of the map these are below 0
or too large. Ask `Map.at` what is there.

## Place

```blood
@derive(Copy, Eq)
pub struct Place {
    /// In metres.
    pub at: math.Vec2 = math.Vec2.ZERO
    /// Radians, as the hands of a clock go.
    pub turn: f32 = 0.0
}
```

A place on the stage. `y` grows down.

## Stage.place

```blood
pub fn Stage.place(stage: Stage, entity: rubra.core.Entity) -> Option<Place>
```

Where something is after the last step, and how it is turned. Nothing when it is not on the stage.

## Stage.position

```blood
pub fn Stage.position(stage: Stage, entity: rubra.core.Entity) -> Option<math.Vec2>
```

Where the middle of something is after the last step. Of a map it is the upper left corner.

## Stage.feet

```blood
pub fn Stage.feet(stage: Stage, entity: rubra.core.Entity) -> Option<math.Vec2>
```

Where the soles of somebody who runs are after the last step.

## Stage.drawn

```blood
pub fn Stage.drawn(stage: Stage, entity: rubra.core.Entity) -> Option<Place>
```

Where something is drawn now, which is between its last two steps. A camera follows this.

```blood
if stage.drawn(hero) is .Some(place) { camera.follow(place.at, clock.seconds) }
```

## Stage.put

```blood
pub fn Stage.put(
    mut stage: Stage,
    entity: rubra.core.Entity,
    at: math.Vec2,
    turn: Option<f32> = .None,
) -> bool
```

Puts something somewhere else at once, where it is at rest. It does not slide there. What was sent
somewhere or goes on turning does so from there. What hangs on it comes along, and what hangs on something
is put to a place as seen from that. Returns whether it is on the stage.

## Stage.stand

```blood
pub fn Stage.stand(mut stage: Stage, runner: rubra.core.Entity, feet: math.Vec2) -> bool
```

Puts somebody who runs somewhere else, with the soles of their feet at `feet`.

## Stage.push

```blood
pub fn Stage.push(mut stage: Stage, entity: rubra.core.Entity, impulse: math.Vec2) -> bool
```

Pushes something loose, or somebody who runs, at the middle with `impulse`, in newton seconds: with 75
somebody of 75 kilograms gets faster by a metre per second. Returns whether there is something to push.

## Puppet

```blood
pub struct Puppet {
    pub figure: rubra.draw2d.FlatFigure
    pub images: Vec<rubra.draw2d.ImageId>
    /// How many of the figure's own units a metre is.
    pub units_in_metre: f32
}
```

A kind of flat figure with bones: the figure, its pictures, and how large it is.

## PuppetId

```blood
@derive(Copy, Eq, Hash)
pub struct PuppetId { priv index: u32 }
```

A flat figure that was given to a stage with `keep_bones`.

## Puppetry

```blood
pub struct Puppetry {
    pub figure: PuppetId
    /// Its `speed` is set anew in each step for somebody who runs, and may be changed for all others.
    pub player: rubra.model.Player
    /// Where the figure stands. A hand may be moved to a place with `FlatFigure.reach` after a step.
    pub pose: rubra.model.Pose
    pub turn: rubra.draw2d.FlatTurn
    /// The sets of clothes that are worn, see `Stage.wear`.
    pub clothes: Vec<u64>
    /// Whether the game chose the movement, see `Stage.play`, and whether that one is seen once.
    pub is_chosen: bool = false
}
```

How one thing with bones stands right now.

## Stage.keep_bones

```blood
pub fn Stage.keep_bones(
    mut stage: Stage,
    move figure: rubra.draw2d.FlatFigure,
    move images: Vec<rubra.draw2d.ImageId>,
    units_in_metre: f32,
) -> PuppetId requires units_in_metre > 0.0 && images.len() == figure.pictures.len()
```

Keeps a kind of flat figure, for any number of things. The point (0, 0) of the figure is where the feet of
somebody who runs are, and the middle of everything else. Who runs goes by themselves through those
movements that have these names: "stand", "walk", "run", "duck", "jump" on the way up, "fall", "hang",
"slide" and "fly". The figure is made to look to the right, and turns when they run to the left.

```blood
let (person, images) = rubra.draw2d.FlatFigure.paper_person(mut window.sheet)
let kind = stage.keep_bones(move person, move images, 55.0)
let me = stage.add_runner(feet, rubra.scene2d.Look { shows: .Bones(kind) })
```

## Stage.wear

```blood
pub fn Stage.wear(mut stage: Stage, entity: rubra.core.Entity, names: [str]) -> bool
```

Puts clothes on somebody with bones, by the names of their sets; later ones win. Returns whether there was
somebody and each set exists.

## STEPS_PER_SECOND

```blood
pub const STEPS_PER_SECOND: u64 = 60
```

So many steps a second there are on every computer, however fast its display is.

## Stage

```blood
pub struct Stage {
    pub entities: rubra.core.Entities
    pub world: rubra.physics2d.World
    pub looks: rubra.core.Store<Look>
    /// Who runs, to be told what to do: `stage.runners.edit(hero, { mut r => r.jump() })`.
    pub runners: rubra.core.Store<rubra.physics2d.Runner>
    pub maps: rubra.core.Store<Map>
    /// What everyone plays whose look is a `Figure`.
    pub players: rubra.core.Store<Playing>
    /// The same for those whose look is `Bones`, with how they stand.
    pub puppetry: rubra.core.Store<Puppetry>
    /// Lamps, see `Stage.add_lamp` and `Stage.draw_lit`.
    pub lamps: rubra.core.Store<rubra.draw2d.FlatLamp>
    pub steps: rubra.core.Steps
    /// How long it has been going on. It stands still with everything else.
    pub seconds: f64
    /// How large a metre is seen.
    pub scale: Scale

    /// What happened in the last call of `step` or `advance`, also when that were several steps or none. The
    /// first six are those of `rubra.physics2d.World`.
    pub began: Vec<rubra.physics2d.Meeting>
    pub ended: Vec<rubra.physics2d.Meeting>
    pub hits: Vec<rubra.physics2d.Meeting>
    /// Who came into an area, and who left one.
    pub entered: Vec<rubra.physics2d.Visit>
    pub left: Vec<rubra.physics2d.Visit>
    pub broken: Vec<rubra.physics2d.Break>
    /// Who came down on the ground, and who jumped.
    pub landed: Vec<Landing>
    pub jumped: Vec<Leap>
    /// Who ran, fell or jumped against something.
    pub bumped: Vec<Knock>
    /// Pictures of figures that appeared and have an event, such as a foot that comes down.
    pub shown: Vec<Shown>
    /// Everybody who was taken off the stage in this call or since the one before, each once. Take them out
    /// of the stores of your own.
    pub gone: Vec<rubra.core.Entity>

}
```

Everything that is there in a game right now. What is open here may be read and changed at any time. Only
come and go should things through `add` and the like and through `take_away`, which see to all of it at
once.

```blood
let stage = rubra.scene2d.Stage.new()
let ball = stage.add(rubra.physics2d.Body.loose(.Ball(0.5), math.Vec2.ZERO, 300.0))
// In every frame:
stage.advance(clock.seconds)
stage.draw(camera, mut sheet)
```

## Stage.new

```blood
pub fn Stage.new() -> Stage
```

An empty stage, where things fall as on Earth. Put some ground there first, or they fall for ever.

## Stage.clear

```blood
pub fn Stage.clear(mut stage: Stage)
```

Takes everything off the stage, as when a level begins anew. The figures that were kept and the scale
stay, and all else is as after `Stage.new`, also gravity and the kinds of tiles. `gone` names nobody.

## Stage.add

```blood
pub fn Stage.add(
    mut stage: Stage,
    body: rubra.physics2d.Body,
    look: Look = Look {},
) -> rubra.core.Entity
```

Puts a thing with a body on the stage. Without a look of its own it is drawn in its shape, unless it is an
area.

## Stage.add_place

```blood
pub fn Stage.add_place(mut stage: Stage, at: math.Vec2, turn: f32 = 0.0) -> rubra.core.Entity
```

Puts a place on the stage, and nothing more. It can be given whatever a thing can have, one by one:
`give_body`, `give_runner`, `give_map`, `hang`, `send`, and a look with `stage.looks.insert`.

## Stage.add_look

```blood
pub fn Stage.add_look(
    mut stage: Stage,
    look: Look,
    at: math.Vec2,
    turn: f32 = 0.0,
) -> rubra.core.Entity
```

Puts something on the stage that is only seen, such as a cloud.

## Stage.add_area

```blood
pub fn Stage.add_area(
    mut stage: Stage,
    move shape: rubra.physics2d.Shape,
    at: math.Vec2,
) -> rubra.core.Entity
```

Puts an area on the stage, which lets everything through and is not seen. `entered` and `left` tell who
comes and goes, and `stage.world.inside` who is there.

```blood
for visit in stage.entered {
    if visit.area == goal && visit.guest == hero { has_won = true }
}
```

## Stage.add_runner

```blood
pub fn Stage.add_runner(
    mut stage: Stage,
    feet: math.Vec2,
    look: Look = Look {},
    build: rubra.physics2d.Build = rubra.physics2d.Build {},
) -> rubra.core.Entity
```

Puts somebody on the stage who runs and jumps, with the soles of their feet at `feet`.

```blood
let hero = stage.add_runner(math.Vec2.new(2.0, 0.0))
let _ = stage.runners.edit(hero, { mut r => r.steer(r.build.run_speed) })
```

## Stage.give_body

```blood
pub fn Stage.give_body(mut stage: Stage, entity: rubra.core.Entity, body: rubra.physics2d.Body)
```

Gives a thing a body, in place of the one that it had. It is put where the thing is, whatever place the
body says. Who hangs on something is let go of first.

## Stage.give_runner

```blood
pub fn Stage.give_runner(mut stage: Stage, entity: rubra.core.Entity, build: rubra.physics2d.Build)
```

Makes a thing somebody who runs. Their feet are where the thing is.

## Stage.take_away

```blood
pub fn Stage.take_away(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Takes something off the stage, together with all that hangs on it. The next `step` or `advance` names all
of them in `gone`. Returns whether it was there.

## Stage.has

```blood
pub fn Stage.has(stage: Stage, entity: rubra.core.Entity) -> bool
```

Whether something is on the stage.

## Landing

```blood
@derive(Copy)
pub struct Landing {
    pub runner: rubra.core.Entity
    /// How hard, in metres per second.
    pub speed: f32
}
```

Somebody who runs came down on the ground.

## Leap

```blood
@derive(Copy)
pub struct Leap {
    pub runner: rubra.core.Entity
    pub from: rubra.physics2d.Jump
}
```

Somebody who runs jumped.

## Knock

```blood
@derive(Copy)
pub struct Knock {
    pub runner: rubra.core.Entity
    pub bump: rubra.physics2d.Bump
}
```

Somebody who runs came against a wall, a ceiling or something loose, where they were not before.

## Shown

```blood
@derive(Copy)
pub struct Shown {
    pub entity: rubra.core.Entity
    pub event: u64
}
```

A picture of a figure appeared that has an event.

## Stage.step

```blood
pub fn Stage.step(mut stage: Stage)
```

Goes on by one step, whatever the time is. For tests, and for a game with rules of its own in each step:

```blood
for _ in 0..stage.steps.advance(clock.seconds) {
    stage.step()
    // The rules. What happened in this very step is in `stage.hits` and the others.
}
```

## Stage.advance

```blood
pub fn Stage.advance(mut stage: Stage, seconds: f32)
```

Lets `seconds` pass, which may be several steps or none. With 0 everything stands still, as in a pause.

## Stage.send

```blood
pub fn Stage.send(
    mut stage: Stage,
    entity: rubra.core.Entity,
    stops: [math.Vec2],
    how: rubra.physics2d.Travel = rubra.physics2d.Travel {},
) -> bool requires how.speed > 0.0 && how.wait >= 0.0
```

Sends something from where it is to these stops, one after the other, whatever is in its way. It takes
along who stands on it. The stops of something that hangs are as seen from what it hangs on, so a coin can
go up and down on a lift. Something without a body can be sent as well, and what is loose cannot.

```blood
let how = rubra.physics2d.Travel { speed: 2.0, wait: 1.0, repeats: .ToAndFro }
let _ = stage.send(lift, [high, low], how)

```
Returns whether it is on its way.

## Stage.halt

```blood
pub fn Stage.halt(mut stage: Stage, entity: rubra.core.Entity) -> bool
```

Lets something stop right where it is on its way. It goes on turning if it does. Returns whether it was on
a way.

## Stage.travels

```blood
pub fn Stage.travels(stage: Stage, entity: rubra.core.Entity) -> bool
```

Whether something is still on its way to some stop.

## Stage.spin

```blood
pub fn Stage.spin(mut stage: Stage, entity: rubra.core.Entity, speed: f32) -> bool
```

Lets something go on turning by `speed`, in radians for each second and with the clock, and takes along
who stands on it. It can be on a way at the same time, and 0 stops it. What is loose cannot, as it
turns by itself. Returns whether it does.

```blood
let _ = stage.spin(mill, 0.5)
```
