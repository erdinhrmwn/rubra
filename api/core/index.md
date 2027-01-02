# rubra.core

Everything that a game can use. How to use it is on [its page](../../packages/core/index.md).


## Gathered

```blood
pub struct Gathered {
    pub name: str
    pub bytes: Result<Vec<u8>, FileProblem>
}
```

A file that was read for an errand, or why it could not be.

## Errand

```blood
pub trait Errand<R> {
    /// The next file that it needs, or nothing when it has all of them. `files` are those that it has so far,
    /// as a file may name others that lie beside it. It is asked until it wants no more.
    fn next_file(mut errand: Self, files: [Gathered]) -> Option<str>
    /// Makes of the files what the game will get.
    fn make(move errand: Self, move files: Vec<Gathered>) -> R
}
```

Something that a helper can do. It says which files it needs, and makes something of them. As it runs
beside the game it owns everything that it works with, and reaches nothing of the game.

## Helper

```blood
pub linear struct Helper<J: std.Portable + std.Storable, R: std.Portable + std.Storable> {
}
```

Whoever does the errands of a game, one after the other. `with_helper` makes one.

### Helper.begin

```blood
pub fn Helper.begin<J: Errand<R> + std.Portable + std.Storable, R: std.Portable + std.Storable>(
    mut helper: Helper<J, R>,
    move errand: J,
)
```

Asks the helper for something. It is done after all that it was asked for before.

### Helper.take

```blood
pub fn Helper.take<J: Errand<R> + std.Portable + std.Storable, R: std.Portable + std.Storable>(
    mut helper: Helper<J, R>,
) -> Option<R> needs { Files }
```

What the helper has made since the last time, one thing for each call and in the order in which it was
asked for. Nothing comes back while it is still at work, so ask again in the next frame.

Where a system has a single thread, this does the next errand itself, and the frame takes as long as that.

### Helper.waiting

```blood
pub fn Helper.waiting<J: Errand<R> + std.Portable + std.Storable, R: std.Portable + std.Storable>(
    helper: Helper<J, R>,
) -> u64
```

How many things the game has asked for and not taken yet, such as for a bar that fills up.

## with_helper

```blood
pub fn with_helper<J: Errand<R> + std.Portable + std.Storable, R: std.Portable + std.Storable>(
    play: (mut Helper<J, R>) -> (),
) needs { std.tasks.Tasks, Files }
```

Runs a game that has a helper beside it, until the game is over. What the helper has not begun by then is
left undone.

`J` is what it can be asked for, and `R` is what comes of it. `main` provides `std.tasks.PoolTasks` for
its thread.

```blood
provide { rubra.macos.Host, std.tasks.PoolTasks } {
    rubra.core.with_helper<Map, Land>({ mut helper =>
        helper.begin(Map { name: "maps/north.bin" })
        while window.next_frame() {
            if helper.take() is .Some(land) { game.enter(land) }
        }
    })
}
```

## done

```blood
pub fn done<J: Errand<R> + std.Portable + std.Storable, R: std.Portable + std.Storable>(
    move errand: J,
) -> R needs { Files }
```

Reads what an errand needs, and does it.

## RADIANS_PER_DEGREE

```blood
pub const RADIANS_PER_DEGREE: f32 = std.f32.PI / 180.0
```

Radians in a degree. Everything here is in radians, unless its name says degrees.

## DEGREES_PER_RADIAN

```blood
pub const DEGREES_PER_RADIAN: f32 = 180.0 / std.f32.PI
```

Degrees in a radian.

## Colour

```blood
@derive(Copy, Eq, Hash, Show)
pub struct Colour {
    pub r: u8
    pub g: u8
    pub b: u8
    pub a: u8 = 255
}
```

A colour as displays and pictures have it, each part from 0 to 255. `a` is how solid it is.

### Colour.BLANK

```blood
pub const Colour.BLANK: Colour = Colour { r: 0, g: 0, b: 0, a: 0 }
```

Nothing at all.

### Colour.BLACK

```blood
pub const Colour.BLACK: Colour = Colour { r: 0, g: 0, b: 0 }
```

The darkest.

### Colour.WHITE

```blood
pub const Colour.WHITE: Colour = Colour { r: 255, g: 255, b: 255 }
```

The brightest.

### Colour.OFF_WHITE

```blood
pub const Colour.OFF_WHITE: Colour = Colour { r: 245, g: 245, b: 243 }
```

White that does not dazzle, for backgrounds.

### Colour.LIGHT_GREY

```blood
pub const Colour.LIGHT_GREY: Colour = Colour { r: 200, g: 200, b: 200 }
```

Lighter than the middle.

### Colour.GREY

```blood
pub const Colour.GREY: Colour = Colour { r: 128, g: 128, b: 128 }
```

About the middle.

### Colour.DARK_GREY

```blood
pub const Colour.DARK_GREY: Colour = Colour { r: 78, g: 78, b: 80 }
```

Darker than the middle.

### Colour.RED

```blood
pub const Colour.RED: Colour = Colour { r: 228, g: 44, b: 52 }
```

Such as a warning.

### Colour.MAROON

```blood
pub const Colour.MAROON: Colour = Colour { r: 150, g: 28, b: 48 }
```

Dark red.

### Colour.ORANGE

```blood
pub const Colour.ORANGE: Colour = Colour { r: 250, g: 146, b: 20 }
```

Between red and yellow.

### Colour.GOLD

```blood
pub const Colour.GOLD: Colour = Colour { r: 250, g: 196, b: 40 }
```

Such as coins.

### Colour.YELLOW

```blood
pub const Colour.YELLOW: Colour = Colour { r: 252, g: 232, b: 48 }
```

Bright yellow.

### Colour.GREEN

```blood
pub const Colour.GREEN: Colour = Colour { r: 40, g: 204, b: 80 }
```

Bright green.

### Colour.LIME

```blood
pub const Colour.LIME: Colour = Colour { r: 160, g: 220, b: 40 }
```

Green with some yellow in it.

### Colour.DARK_GREEN

```blood
pub const Colour.DARK_GREEN: Colour = Colour { r: 20, g: 104, b: 52 }
```

Such as woods.

### Colour.SKY_BLUE

```blood
pub const Colour.SKY_BLUE: Colour = Colour { r: 112, g: 192, b: 250 }
```

Such as a clear sky.

### Colour.BLUE

```blood
pub const Colour.BLUE: Colour = Colour { r: 32, g: 112, b: 236 }
```

Bright blue.

### Colour.DARK_BLUE

```blood
pub const Colour.DARK_BLUE: Colour = Colour { r: 20, g: 60, b: 150 }
```

Such as deep water.

### Colour.PURPLE

```blood
pub const Colour.PURPLE: Colour = Colour { r: 164, g: 76, b: 220 }
```

Between blue and red.

### Colour.VIOLET

```blood
pub const Colour.VIOLET: Colour = Colour { r: 110, g: 56, b: 180 }
```

Dark purple with more blue.

### Colour.PINK

```blood
pub const Colour.PINK: Colour = Colour { r: 252, g: 120, b: 180 }
```

Light red.

### Colour.MAGENTA

```blood
pub const Colour.MAGENTA: Colour = Colour { r: 255, g: 0, b: 255 }
```

Such as a texture that is missing.

### Colour.SLATE

```blood
pub const Colour.SLATE: Colour = Colour { r: 28, g: 34, b: 46 }
```

Dark blue grey, for backgrounds.

### Colour.new

```blood
pub fn Colour.new(r: u8, g: u8, b: u8, a: u8 = 255) -> Colour
```

A colour from its parts.

### Colour.from_wheel

```blood
pub fn Colour.from_wheel(degrees: f32, strength: f32, brightness: f32) -> Colour
```

The colour at an angle of the wheel, in degrees: 0 is red, 120 green and 240 blue. `strength` goes from
grey to pure, and `brightness` from black to full.

### Colour.with_alpha

```blood
pub fn Colour.with_alpha(colour: Colour, a: u8) -> Colour
```

The same colour, as solid as `a` says.

### Colour.fade

```blood
pub fn Colour.fade(colour: Colour, part: f32) -> Colour
```

The same colour with only `part` of how solid it was, from 0 to 1.

### Colour.tint

```blood
pub fn Colour.tint(colour: Colour, light: Colour) -> Colour
```

The colour of something white in this colour, under light of the colour `light`. White light changes
nothing, and black makes everything black.

### Colour.to_light

```blood
pub fn Colour.to_light(colour: Colour) -> math.Vec4
```

Red, green, blue and how solid it is as amounts of light from 0 to 1, for everything that adds light up.
Numbers from 0 to 255 are spaced for the eye: 128 is a fifth of the light of 255 and not half.

### Colour.from_light

```blood
pub fn Colour.from_light(light: math.Vec4) -> Colour
```

The colour that shows these amounts of light. More than 1 cannot be shown, and becomes 1.

## Vec3Store

```blood
pub struct Vec3Store {
    /// The columns, by row.
    pub x: Vec<f32>
    pub y: Vec<f32>
    pub z: Vec<f32>
}
```

Vectors of one kind, such as places or speeds. A `Store` keeps the three numbers of a vector together,
which is best for reaching a few. Here the processor works on four vectors at once.

### Vec3Store.new

```blood
pub fn Vec3Store.new() -> Vec3Store
```

A store in which nobody has a vector.

### Vec3Store.len

```blood
pub fn Vec3Store.len(all: Vec3Store) -> u64
```

How many entities have a vector here.

### Vec3Store.row

```blood
pub fn Vec3Store.row(all: Vec3Store, entity: Entity) -> Option<u64>
```

Where the vector of `entity` is, until the next one comes or goes.

### Vec3Store.owner

```blood
pub fn Vec3Store.owner(all: Vec3Store, row: u64) -> Entity
```

Whose vector is in this row.

### Vec3Store.has

```blood
pub fn Vec3Store.has(all: Vec3Store, entity: Entity) -> bool
```

Whether `entity` has a vector here.

### Vec3Store.at

```blood
pub fn Vec3Store.at(all: Vec3Store, row: u64) -> math.Vec3
```

The vector in this row.

### Vec3Store.set

```blood
pub fn Vec3Store.set(mut all: Vec3Store, row: u64, value: math.Vec3)
```

Puts another vector in this row.

### Vec3Store.insert

```blood
pub fn Vec3Store.insert(mut all: Vec3Store, entity: Entity, value: math.Vec3) -> bool
```

Gives `entity` a vector, like `Store.insert`.

### Vec3Store.remove

```blood
pub fn Vec3Store.remove(mut all: Vec3Store, entity: Entity) -> bool
```

Takes the vector of `entity` away, like `Store.remove`.

### Vec3Store.update_with

```blood
pub fn Vec3Store.update_with(
    mut all: Vec3Store,
    other: Vec3Store,
    count: u64,
    rule: (math.Vec3, math.Vec3) -> math.Vec3,
)
```

Makes each of the first `count` vectors into what `rule` says of it and of the one in the same row of
`other`. Line the two up first, or the rows belong to different entities.

```blood
let count = world.moving.align(mut world.places, mut world.speeds)
world.places.update_with(world.speeds, count, { place, speed => place.add(speed.scale(seconds)) })

```
It is several times as fast as a loop of one's own over `x`, `y` and `z`, as the compiler knows here that
all six columns are long enough.

## add_scaled

```blood
pub fn add_scaled(mut to: [math.Vec3], from: [math.Vec3], by: f32)
```

Adds `from[i]` · `by` to each `to[i]`, such as speeds times seconds to places. When one list is shorter,
what is left of the other stays as it is.

Four vectors are twelve numbers, which fill three registers. A plain loop sorts x, y and z apart and
together again, which takes twice as long.

## Entity

```blood
@derive(Copy, Eq, Hash, Show)
pub struct Entity {
    pub index: u32
    pub generation: u32
}
```

A thing in the world. Places are used again, and the generation tells who had one before.

## Entities

```blood
pub struct Entities {
}
```

Which entities there are.

### Entities.new

```blood
pub fn Entities.new() -> Entities
```

Nobody yet.

### Entities.spawn

```blood
pub fn Entities.spawn(mut all: Entities) -> Entity
```

A new entity, without components.

### Entities.despawn

```blood
pub fn Entities.despawn(mut all: Entities, entity: Entity) -> bool
```

Ends the life of `entity`, and returns whether it was still alive. Take its components out of the stores
as well: they do not know.

### Entities.contains

```blood
pub fn Entities.contains(all: Entities, entity: Entity) -> bool
```

Whether `entity` is alive.

### Entities.len

```blood
pub fn Entities.len(all: Entities) -> u64
```

How many are alive.

## Events

```blood
pub struct Events<T> {
}
```

What happened lately, oldest first.

### Events.new

```blood
pub fn Events.new<T>() -> Events<T>
```

Nothing happened yet.

### Events.send

```blood
pub fn Events.send<T>(mut events: Events<T>, move event: T)
```

Tells everybody that something happened.

### Events.read

```blood
pub fn Events.read<T>(events: Events<T>, mut reader: Reader, visit: T -> ()) -> u64
```

Shows `reader` what it has not seen yet. Returns how many it came too late for, which is 0 for everyone
who reads once a frame.

```blood
world.hits.read(mut world.score_reader, { hit => points += hit.worth })
```

### Events.next_frame

```blood
pub fn Events.next_frame<T>(mut events: Events<T>)
```

Forgets what was there a frame ago. Call it once a frame, in any place: what happened after a system had
its turn is still there when its next one comes.

## Reader

```blood
@derive(Copy)
pub struct Reader { priv next: u64 = 0 }
```

How far one system has read. Keep one for each system and each kind of event.

### Reader.new

```blood
pub fn Reader.new() -> Reader
```

Somebody who has read nothing yet, and will begin with the oldest event that is still there.

## Owners

```blood
pub struct Owners {
}
```

Which entity owns which row. A store keeps one, and a group compares two.

### Owners.row

```blood
pub fn Owners.row(all: Owners, entity: Entity) -> Option<u64>
```

The row of `entity`, if it has one.

### Owners.at

```blood
pub fn Owners.at(all: Owners, row: u64) -> Entity
```

Whose row this is.

### Owners.len

```blood
pub fn Owners.len(all: Owners) -> u64
```

How many rows there are.

### Owners.each

```blood
pub fn Owners.each(all: Owners) -> [Entity]
```

All of them, by row.

### Owners.version

```blood
pub fn Owners.version(all: Owners) -> u64
```

A number that is another one whenever a row came, went or moved.

## Rows

```blood
pub trait Rows {
    /// Who owns which row.
    fn owners(all: Self) -> view Owners;
    /// Lets two rows change places.
    fn swap_rows(mut all: Self, one: u64, two: u64);
}
```

Anything that keeps a row for each of some entities, and can be lined up with another one by a `Group`.

## Store

```blood
pub struct Store<T> {
    /// One for each entity that has this component, in no order that lasts.
    pub rows: Vec<T>
}
```

The components of one kind, side by side. `rows` can be gone through and changed, while who owns a row
changes only through `insert` and `remove`.

### Store.new

```blood
pub fn Store.new<T>() -> Store<T>
```

A store in which nobody has anything.

### Store.len

```blood
pub fn Store.len<T>(all: Store<T>) -> u64
```

How many entities have this component.

### Store.row

```blood
pub fn Store.row<T>(all: Store<T>, entity: Entity) -> Option<u64>
```

Where the component of `entity` is in `rows`, until the next one comes or goes.

### Store.owner

```blood
pub fn Store.owner<T>(all: Store<T>, row: u64) -> Entity
```

Whose component is in this row.

### Store.has

```blood
pub fn Store.has<T>(all: Store<T>, entity: Entity) -> bool
```

Whether `entity` has this component.

### Store.get

```blood
pub fn Store.get<T>(all: Store<T>, entity: Entity) -> Option<view T>
```

The component of `entity`, to read.

### Store.edit

```blood
pub fn Store.edit<T>(mut all: Store<T>, entity: Entity, change: (mut T) -> ()) -> bool
```

Changes the component of `entity`, and returns whether it has one.

```blood
world.health.edit(player, { mut points => points -= 10 })
```

### Store.insert

```blood
pub fn Store.insert<T>(mut all: Store<T>, entity: Entity, move value: T) -> bool
```

Gives `entity` a component, in place of the one that it had. Returns whether that was possible: it is not
when the entity is gone and another one has its place.

### Store.update_with

```blood
pub fn Store.update_with<T: Copy, U: Copy>(
    mut all: Store<T>,
    other: Store<U>,
    count: u64,
    rule: (T, U) -> T,
)
```

Makes each of the first `count` rows into what `rule` says of it and of the one in the same row of
`other`. Line the two up first, or the rows belong to different entities.

```blood
let count = world.moving.align(mut world.places, mut world.speeds)
world.places.update_with(world.speeds, count, { place, speed => place.add(speed.scale(seconds)) })

```
It goes on four rows at a time, which the compiler makes into whole registers. For small things such as
vectors that is more than twice as fast as a loop of one's own over `rows`.

### Store.remove

```blood
pub fn Store.remove<T>(mut all: Store<T>, entity: Entity) -> bool
```

Takes the component of `entity` away, and returns whether there was one.

## Group

```blood
pub struct Group { priv first: u64, priv second: u64, priv count: u64, priv is_known: bool }
```

Two kinds of components that are often used together, such as places and speeds. Once they are lined up, a
system goes through both like through two plain lists, and nothing is looked up.

```blood
let count = world.poisoned.align(mut world.health, mut world.poison)
for i in 0..count { world.health.rows[i] -= world.poison.rows[i] }

```
Lining a store up with one takes it out of line with any other, so each store belongs in one group.

### Group.new

```blood
pub fn Group.new() -> Group
```

A group for two stores. Keep it beside them.

### Group.align

```blood
pub fn Group.align<A: Rows, B: Rows>(mut group: Group, mut a: A, mut b: B) -> u64
```

Moves what belongs to entities that have both to the front of either store, in the same order, and returns
how many those are. While nothing came or went since the last call, that costs nothing.

## Systems

```blood
pub struct Systems<W> { priv all: Vec<System<W>>, priv order: Vec<u64>, priv is_ready: bool }
```

All systems of a game. `add` each, `prepare` once, and `run` them in every step.

### Systems.new

```blood
pub fn Systems.new<W>() -> Systems<W>
```

No systems yet.

### Systems.add

```blood
pub fn Systems.add<W>(mut systems: Systems<W>, name: str, run: fn(mut W), move after: Vec<str> = [])
```

Adds a system that runs after those named in `after`, and otherwise in the order of adding.

```blood
systems.add("damage", hurt, ["movement"])
```

### Systems.prepare

```blood
pub fn Systems.prepare<W>(mut systems: Systems<W>) fails { NoOrder }
```

Finds the order. Has to be called after the last `add`.

### Systems.run

```blood
pub fn Systems.run<W>(systems: Systems<W>, mut world: W) requires systems.is_ready
```

Runs each system once.

## NoOrder

```blood
@derive(Eq, Show)
pub enum NoOrder {
    /// A system waits for this name, which nobody has.
    Unknown(str)
    /// Two systems have this name.
    Twice(str)
    /// These wait for each other, each for the one before it.
    Circle(str)
}
```

Why there is no order in which the systems could run.

## Placing

```blood
@derive(Copy, Eq)
pub struct Placing {
    pub position: math.Vec3 = math.Vec3.ZERO
    pub rotation: math.Quat = math.Quat.IDENTITY
    pub scale: math.Vec3 = math.Vec3.ONE
}
```

Where something is, which way it is turned and how large it is, as seen from what it hangs on.

### Placing.SAME

```blood
pub const Placing.SAME: Placing = Placing {}
```

Right where the other one is.

### Placing.at

```blood
pub fn Placing.at(position: math.Vec3) -> Placing
```

Somewhere else, neither turned nor resized.

### Placing.to_mat4

```blood
pub fn Placing.to_mat4(placing: Placing) -> math.Mat4
```

The same as a matrix.

## Tree

```blood
pub struct Tree {
}
```

Everything that is placed. Its entities are those of the game, so that a body, a model and a place in the
tree can belong to the same one.

### Tree.new

```blood
pub fn Tree.new() -> Tree
```

Nothing is placed yet.

### Tree.len

```blood
pub fn Tree.len(tree: Tree) -> u64
```

How many things are placed.

### Tree.has

```blood
pub fn Tree.has(tree: Tree, entity: Entity) -> bool
```

Whether `entity` is placed.

### Tree.put

```blood
pub fn Tree.put(
    mut tree: Tree,
    entity: Entity,
    placing: Placing,
    parent: Option<Entity> = .None,
) -> bool
```

Places `entity`, on `parent` or on nothing. Returns whether that was possible: `parent` has to be there,
and must not hang on `entity` itself.

### Tree.hangs_on

```blood
pub fn Tree.hangs_on(tree: Tree, entity: Entity, other: Entity) -> bool
```

Whether `entity` is `other`, or hangs on it over any number of others.

### Tree.hang

```blood
pub fn Tree.hang(mut tree: Tree, entity: Entity, parent: Option<Entity>) -> bool
```

Hangs `entity` on something else, or on nothing. What it is placed at stays, so that it is seen from
there from now on. Returns whether that was possible, like `put`.

### Tree.parent

```blood
pub fn Tree.parent(tree: Tree, entity: Entity) -> Option<Entity>
```

What `entity` hangs on.

### Tree.placing

```blood
pub fn Tree.placing(tree: Tree, entity: Entity) -> Option<Placing>
```

Where `entity` is, as seen from what it hangs on.

### Tree.edit

```blood
pub fn Tree.edit(mut tree: Tree, entity: Entity, change: (mut Placing) -> ()) -> bool
```

Changes where `entity` is, and returns whether it is placed at all.

```blood
tree.edit(door, { mut p => p.rotation = math.Quat.from_rotation_y(angle) })
```

### Tree.remove

```blood
pub fn Tree.remove(mut tree: Tree, entity: Entity) -> bool
```

Takes `entity` out. What hung on it hangs on nothing then, and stays where it is as seen from there.

### Tree.remove_all_below

```blood
pub fn Tree.remove_all_below(mut tree: Tree, entity: Entity) -> Vec<Entity>
```

Takes `entity` out together with all that hangs on it, and returns who that was, itself first.

### Tree.below

```blood
pub fn Tree.below(mut tree: Tree, entity: Entity) -> Vec<Entity>
```

Everything that hangs on `entity`, over any number of others, each after what it hangs on.

### Tree.update

```blood
pub fn Tree.update(mut tree: Tree)
```

Works out where everything is in the world. Call it once a frame, after all have moved. While nothing
moved, that costs nothing.

### Tree.in_world

```blood
pub fn Tree.in_world(tree: Tree, entity: Entity) -> Option<math.Mat4>
```

Where `entity` was in the world at the last `update`, with its turn and its size.

### Tree.position

```blood
pub fn Tree.position(tree: Tree, entity: Entity) -> Option<math.Vec3>
```

Only its place there.

### Tree.rotation

```blood
pub fn Tree.rotation(tree: Tree, entity: Entity) -> Option<math.Quat>
```

Which way it is turned there. What hangs on something that is stretched more to one side than to another
gets skewed as well, which no turn can say, and is left out here.

## FileProblem

```blood
pub struct FileProblem {
    /// The name that was asked for.
    pub file: str
    pub why: str
}
```

Why something could not be read or kept, for a person.

## Files

```blood
pub shareable service Files {
    /// The bytes of a file that came with the game.
    fn read(name: str) -> Vec<u8> fails { FileProblem }
    /// A number that is another one after the file was saved again, and 0 while there is none.
    fn stamp(name: str) -> u64
    /// The names of all files in a folder that came with the game, with the folder before them, in order.
    fn list(folder: str) -> Vec<str>
    /// What was kept under this name, or nothing when nothing was.
    fn recall(name: str) -> Option<Vec<u8>> fails { FileProblem }
    /// Remembers bytes for the next time the game runs. When the computer stops in the middle of it, what was
    /// there before is still there.
    fn keep(name: str, bytes: [u8]) fails { FileProblem }
    /// Forgets what was kept under this name. It is no mistake when nothing was.
    fn forget(name: str) fails { FileProblem }
}
```

What a game needs of files. The packages for each system bring it, and `MemoryFiles` is for tests.

A name goes down through folders with `/`, such as `"models/crate.glb"`. Whoever brings this service
refuses each name that `check_name` refuses.

### Files.Memory

```blood
pub layer Files.Memory(files: MemoryFiles): Files {
    fn read(name: str) -> Vec<u8> fails { FileProblem } {
        check_name(name)?
        let found = std.hot.with_box<Shelf, Option<Vec<u8>>>(files.box, { shelf =>
            bytes_of(shelf.game, name)
        })
        if found is .Some(bytes) { return bytes }
        fail FileProblem { file: name.clone(), why: "there is no such file" }
    }
    fn stamp(name: str) -> u64 {
        std.hot.with_box<Shelf, u64>(files.box, { shelf =>
            let .Some(at) = shelf.game.find_index({ one => one.name == name }) else { return 0 }
            shelf.game[at].stamp
        })
    }
    fn list(folder: str) -> Vec<str> {
        let names = std.hot.with_box<Shelf, Vec<str>>(files.box, { shelf =>
            [ one.name.clone() for one in shelf.game if one.name.starts_with("$folder/") ]
        })
        names.sort()
        names
    }
    fn recall(name: str) -> Option<Vec<u8>> fails { FileProblem } {
        check_name(name)?
        files.kept(name)
    }
    fn keep(name: str, bytes: [u8]) fails { FileProblem } {
        check_name(name)?
        let is_full = std.hot.with_box<Shelf, bool>(files.box, { shelf => shelf.is_full })
        if is_full { fail FileProblem { file: name.clone(), why: "there is no room left" } }
        files.put_kept(name, bytes)
    }
    fn forget(name: str) fails { FileProblem } {
        check_name(name)?
        std.hot.with_box_mut<Shelf, ()>(files.box, { mut shelf =>
            shelf.kept.retain({ one => one.name != name })
        })
    }
}
```

The service for files, out of memory.

## check_name

```blood
pub fn check_name(name: str) fails { FileProblem }
```

Refuses a name that could lead out of the folder of a game. Levels come from strangers, and may only name
what belongs to the game.

## MemoryFiles

```blood
@derive(Copy)
pub struct MemoryFiles { priv box: u64 }
```

Files that are only there while a program runs, for tests.

```blood
let files = rubra.core.MemoryFiles.new()
files.put("levels/first.toml", level)
provide { rubra.core.Files.Memory(files) } { play() }
files.close()
```

### MemoryFiles.new

```blood
pub fn MemoryFiles.new() -> MemoryFiles
```

No files at all yet.

### MemoryFiles.put

```blood
pub fn MemoryFiles.put(files: MemoryFiles, name: str, bytes: [u8])
```

Puts a file there as if it came with the game, or saves it again.

### MemoryFiles.put_kept

```blood
pub fn MemoryFiles.put_kept(files: MemoryFiles, name: str, bytes: [u8])
```

Puts something there as if the game had kept it, such as half of a save.

### MemoryFiles.kept

```blood
pub fn MemoryFiles.kept(files: MemoryFiles, name: str) -> Option<Vec<u8>>
```

What the game has kept under this name.

### MemoryFiles.set_full

```blood
pub fn MemoryFiles.set_full(files: MemoryFiles, is_full: bool)
```

Lets each `keep` fail from now on, as on a disk that is full, or lets it work again.

### MemoryFiles.close

```blood
pub fn MemoryFiles.close(files: MemoryFiles)
```

Takes the files away. Nothing may ask for them afterwards.

## derive_properties

```blood
pub fn derive_properties(s: std.meta.Schema) -> std.meta.DerivePlan fails { std.meta.Refused }
```

Writes `Properties` for a struct. It runs in the compiler, for `@derive(rubra.core.Properties)`.

## Level

```blood
pub struct Level {
    /// The name of its file.
    pub file: str
    /// The version of the format that it is written in.
    pub version: u64
    /// Whether it is flat, with `x` to the right and `y` down.
    pub is_flat: bool
    /// Everything that is there: first what has an id, in the order of the files, each with its parts right
    /// behind it, and then what the maps put there.
    pub things: Vec<Thing>
    /// Pictures with many small ones in them, for `tiles`.
    pub sheets: Vec<TileSheet>
    pub tiles: Vec<LevelTile>
    /// The maps, the first one furthest behind.
    pub maps: Vec<LevelMap>
    /// What whoever made it may want to know, and what does not stop it.
    pub notes: Vec<Mistake>
    /// All files that it was read from, such as those with prefabs. When one of them was saved again, it is
    /// time to read the level again.
    pub files: Vec<str>
    /// The squares of a level in several files that have something in them, and how many metres one is long
    /// along each side.
    pub squares: Vec<Square>
    pub square_size: Option<f32>
    /// The numbers of the things that hang on something in a square that was not read, see
    /// `LevelReader.read_square`. They are not where they belong.
    pub away: Vec<u64>
}
```

A level as it stands in its file, with all prefabs applied. `LevelReader.read` makes it, and a stage
builds from it as often as it likes.

### Level.component

```blood
pub fn Level.component<T: std.Json>(level: Level, thing: Thing, name: str) -> Option<T>
```

A component of a thing, with what its prefab says about it, or nothing when it has none.

```blood
if level.component<Coin>(thing, "coin") is .Some(coin) { worth += coin.worth }

```
It is the struct that was named for it with `LevelReader.component`. A name that was not given there, or
another struct, stops the program.

### Level.game

```blood
pub fn Level.game<T: std.Json>(level: Level) -> T requires level.game.is_some()
```

What the table `game` says, as the struct that was named with `LevelReader.game`. Without that table it
has its usual values.

### Level.view

```blood
pub fn Level.view<T: std.Json>(level: Level) -> Option<T>
```

What the table `view` says, as the struct that was named with `LevelReader.view`, or nothing when the
level does not say from where it is seen.

### Level.name

```blood
pub fn Level.name(level: Level, thing: Thing) -> str
```

The name that people gave a thing, or an empty text.

### Level.prefab

```blood
pub fn Level.prefab(level: Level, thing: Thing) -> Option<str>
```

The prefab that a thing is made from.

### Level.square_of

```blood
pub fn Level.square_of(level: Level, thing: Thing) -> Option<Square>
```

The square that a thing lies in, or nothing when it is always there: in a level of one file, and for
all in `level.toml`. What hangs on something lies where that lies.

### Level.tags

```blood
pub fn Level.tags(level: Level, thing: Thing) -> Vec<str>
```

The words by which a game finds many things at once.

### Level.find

```blood
pub fn Level.find(level: Level, id: str) -> Option<u64>
```

The number in `things` of the one with this id. A part has that of its thing before its own, such as
`"ferry/bulb"`. It may not be there: other squares of a level come and go while a game runs.

```blood
let start = if level.find("start") is .Some(i) { level.things[i].at } else { math.Vec3.ZERO }
```

### Level.from_prefab

```blood
pub fn Level.from_prefab(level: Level, name: str) -> Vec<u64>
```

The numbers in `things` of all that are made from this prefab, or from one that is made from it, in
order.

### Level.with_tag

```blood
pub fn Level.with_tag(level: Level, tag: str) -> Vec<u64>
```

The numbers in `things` of all that have this tag, in order.

### Level.mistake_in

```blood
pub fn Level.mistake_in(level: Level, thing: Thing, value: str, why: str) -> Mistake
```

A mistake that only whoever uses the level can find, with the line of a value of a thing, also when its
prefab has that value. Of a value that is not there it is the line of what is around it.

```blood
level.mistake_in(thing, "body.material", "there is no material \"wod\"")
```

### Level.mistake

```blood
pub fn Level.mistake(level: Level, path: str, why: str) -> Mistake
```

Such a mistake with the line of what stands at a path of the files, such as `game.seconds` or
`tile.stone.material`. When nothing of it is there, it is about the level as a whole.

```blood
level.mistake("thing.hero", "a level needs a hero")
```

## Thing

```blood
pub struct Thing {
    /// By this it is found, whatever else about it changes. A part of a prefab is `ferry/bulb`: the thing,
    /// and then the part. What the mark of a map put there has the name of the map with its column and row,
    /// such as `ground/20_0`.
    pub id: str
    /// In metres. When it hangs on another thing, this is where on that. In a flat level `z` is 0.
    pub at: math.Vec3
    /// In radians, around `x`, `y` and `z` in that order. In a flat level only `z` counts, with the clock.
    pub turn: math.Vec3
    /// The number in `Level.things` of the one that it hangs on. That one may come later.
    pub on: Option<u64>
}
```

Something that is there. Its name, tags, prefab and components are asked of the level.

### Thing.placing

```blood
pub fn Thing.placing(thing: Thing) -> Placing
```

Where the thing is and how it is turned, in 3D, for a `Tree` or a body.

## TileSheet

```blood
pub struct TileSheet {
    pub name: str
    /// The file of the picture.
    pub picture: str
    /// How large each small one is, in dots.
    pub wide: u32
    pub high: u32
    /// Dots around all of them, and between two of them. Only pictures from Tiled have any.
    pub margin: u32 = 0
    pub spacing: u32 = 0
}
```

A picture with many small ones in it, side by side.

## Solid

```blood
@derive(Copy, Eq, Show)
pub enum Solid {
    /// It is only a picture.
    No
    /// From all sides.
    Full
    /// To jump up through, and stand on.
    Platform
}
```

Whether somebody can stand on a tile.

## LevelTile

```blood
pub struct LevelTile {
    pub name: str
    /// The number in `Level.sheets` of its picture. Without one it cannot be seen.
    pub sheet: Option<u64>
    /// Which of the small pictures it shows, counted row by row from 0. Several are shown in turn.
    pub numbers: Vec<u32>
    /// How long each of them is shown.
    pub seconds: f32
    pub solid: Solid
    /// What it is made of, with the name of a material in the package for physics, or an empty text.
    pub material: str
}
```

A tile that the maps of a level are made of.

## LevelMap

```blood
pub struct LevelMap {
    pub name: str
    /// Where its upper left corner is, in metres.
    pub at: math.Vec2
    /// How long a side of a tile is, in metres.
    pub tile: f32
    /// How many tiles it has along both sides.
    pub wide: u64
    pub high: u64
}
```

A map of square tiles. What its marks put there as things is in `Level.things`.

### LevelMap.tile_at

```blood
pub fn LevelMap.tile_at(map: LevelMap, x: u64, y: u64) -> Option<u64>
```

The number in `Level.tiles` of the tile at a place, counted from the upper left corner, or nothing when
none is there.

### LevelMap.laid_at

```blood
pub fn LevelMap.laid_at(map: LevelMap, x: u64, y: u64) -> Option<LaidTile>
```

The same with how the tile lies there. Only maps from Tiled have tiles that are mirrored or turned.

## LaidTile

```blood
@derive(Copy, Eq, Show)
pub struct LaidTile {
    /// Its number in `Level.tiles`.
    pub tile: u64
    /// Quarters of a turn with the clock.
    pub quarters: u8 = 0
    /// Whether left and right are swapped, before it is turned.
    pub is_mirrored: bool = false
}
```

A tile as it lies in a map.

## Mistake

```blood
@derive(Eq)
pub struct Mistake {
    pub file: str
    /// Counted from 1, or 0 when it is about the file as a whole.
    pub line: u64
    pub why: str
}
```

Something in a file that is wrong, or only worth a word.

### Mistake.text

```blood
pub fn Mistake.text(mistake: Mistake) -> str
```

All of it in one line, such as `levels/harbour.toml:40: there is no prefab "crete"`.

## BadLevel

```blood
@derive(Eq)
pub struct BadLevel {
    pub mistakes: Vec<Mistake>
    /// Whether there are more than those.
    pub has_more: bool = false
}
```

Why a level is not used: up to 20 mistakes, in the order of the file.

### BadLevel.new

```blood
pub fn BadLevel.new(move mistakes: Vec<Mistake>) -> BadLevel requires !mistakes.is_empty()
```

A refusal out of mistakes in any order, such as those that a stage finds while it builds a level. Those
that stand furthest above are kept.

### BadLevel.text

```blood
pub fn BadLevel.text(bad: BadLevel) -> str
```

One line for each mistake, to be printed or shown.

## PropertyKind

```blood
@derive(Copy, Eq, Show)
pub enum PropertyKind {
    Flag
    Whole
    Number
    Text
    /// One of `Property.words`.
    Word
    Colour
    /// Three numbers in 3D, and two in a flat level.
    Place
    /// The name of a file of the game.
    File
    List
    /// A table of its own, or anything else.
    Other
}
```

What kind of value a property takes, so that an editor knows how to show it.

## Property

```blood
@derive(Eq)
pub struct Property {
    /// Its name in a level.
    pub name: str
    pub kind: PropertyKind
    /// The comment above it in the code.
    pub about: str
    /// Whether a level has to say it.
    pub is_needed: bool
    /// What it is when a level does not say it, as JSON, such as `5`, `"wood"` or `null` for nothing.
    pub usual: str
    /// The least and the most that it may be, when there are such limits. In a list or a place they are for
    /// each number.
    pub least: Option<f64>
    pub most: Option<f64>
    /// The words that it can be, for a choice.
    pub words: Vec<str>
    /// An older name that is still read.
    pub old: str
}
```

One value that can be set on a component.

## PropertiesAttrs

```blood
pub struct PropertiesAttrs {
    /// The least that a number may be.
    pub least: str = ""
    /// The most that it may be.
    pub most: str = ""
    /// The words that a choice has, with a space between them.
    pub words: str = ""
    /// The name that it had before. Files with that are still read.
    pub old: str = ""
}
```

What can stand beside a field of a struct with `Properties`, besides its comment. Everything is written
as text, as an attribute takes no broken numbers.

## Properties

```blood
@deriver(rubra.core.derive_properties, attrs: PropertiesAttrs)
pub trait Properties {
    /// The comment of the struct and all that is known about its fields before the program runs, as JSON.
    fn described() -> str
}
```

A struct that says itself what can be set on it: the names, kinds, usual values and comments of its
fields, and what `@rubra.core.Properties` says beside them.

```blood
/// A coin to pick up.
@derive(std.Json, rubra.core.Properties)
pub struct Coin {
    /// How many points it brings.
    @rubra.core.Properties(least: "1", most: "100")
    pub worth: u32 = 5
}

```
`LevelReader.described` reads a component into such a struct, and `properties_of` lists them.

## properties_of

```blood
pub fn properties_of<T: std.Json + Properties>() -> Vec<Property>
```

What can be set on a struct, in the order of its fields.

## LEVEL_VERSION

```blood
pub const LEVEL_VERSION: u64 = 1
```

The version of the format that this reads.

## LevelReader

```blood
pub struct LevelReader {
    /// Whether only flat levels are taken, or only those in 3D. Without this both are.
    pub wants_flat: Option<bool>
}
```

Reads levels, and knows the structs into which their components go. A stage names those of Rubra, and a
game its own, each once. After that one reader reads as many levels as wanted, also the same one again
after its file was saved.

```blood
let reader = rubra.core.LevelReader.new()
reader.component<Coin>("coin")
reader.game<Rules>()
let level = reader.read("levels/harbour.toml")?
```

### LevelReader.new

```blood
pub fn LevelReader.new() -> LevelReader
```

A reader that knows no components yet.

### LevelReader.component

```blood
pub fn LevelReader.component<T: std.Json>(
    mut reader: LevelReader,
    name: str,
    shapes: Vec<str> = [],
)
```

Names a component, and the struct that it is read into. What the file does not say gets the usual value
of the struct, and a field without one has to be in the file. Whatever else is in the file, is written in
another way or has a name that the struct does not have is a mistake with its line.

Of values in `shapes` a component has only one, and that of a thing takes the place of that of its
prefab.

```blood
@derive(std.Json)
pub struct Coin { pub worth: u32 = 5 }

reader.component<Coin>("coin")
reader.component<Area>("area", ["ball", "box"])
```

### LevelReader.described

```blood
pub fn LevelReader.described<T: std.Json + Properties>(
    mut reader: LevelReader,
    name: str,
    shapes: Vec<str> = [],
)
```

The same for a struct that says with `Properties` what can be set on it. Then a level is also checked by
the limits that are said there, old names are read, and `properties` lists all of it.

### LevelReader.game

```blood
pub fn LevelReader.game<T: std.Json>(mut reader: LevelReader)
```

Names the struct for the table `game`, with whatever this game wants to know about a level.

### LevelReader.described_game

```blood
pub fn LevelReader.described_game<T: std.Json + Properties>(mut reader: LevelReader)
```

The same for a struct that says with `Properties` what can be set on it.

### LevelReader.view

```blood
pub fn LevelReader.view<T: std.Json>(mut reader: LevelReader)
```

Names the struct for the table `view`, with where a level is seen from at first. A stage does this for
its camera.

### LevelReader.read

```blood
pub fn LevelReader.read(reader: LevelReader, file: str) -> Level needs { Files } fails { BadLevel }
```

Reads a level of the game: a file, or a folder with `level.toml` and a file for each square of its land.
`file` is the name of either, and may leave out `.toml`. So a game does not notice when one becomes the
other. Whatever the level needs is read as well: the prefabs in all files of the folder `prefabs`, and
its maps from Tiled.

### LevelReader.open

```blood
pub fn LevelReader.open(reader: LevelReader, file: str) -> OpenedLevel needs { Files } fails { BadLevel }
```

Reads a level in a folder without its squares. A level of one file is read whole, and has none. What
points into a square is told in `Level.notes`, and is no mistake.

```blood
let opened = reader.open("levels/island")?
```

### LevelReader.read_square

```blood
pub fn LevelReader.read_square(
    reader: LevelReader,
    file: str,
    square: Square,
) -> Level needs { Files } fails { BadLevel }
```

Reads what is always there with the file of one square, so that the things of that square can be built.
When the square has no file, there is only what is always there. Ask `Level.square_of` which things are
those of the square.

### LevelReader.read_text

```blood
pub fn LevelReader.read_text(reader: LevelReader, file: str, text: [u8]) -> Level fails { BadLevel }
```

Reads a level out of the bytes of one file. `file` is only the name that mistakes call it by. It has no
prefabs but its own, and no maps from other files.

### LevelReader.components

```blood
pub fn LevelReader.components(reader: LevelReader) -> Vec<str>
```

The names of all components that this reader knows.

### LevelReader.properties

```blood
pub fn LevelReader.properties(reader: LevelReader, component: str) -> Vec<Property>
```

What can be set on a component, when it was named with `described`. Of any other there is only its name.

### LevelReader.about

```blood
pub fn LevelReader.about(reader: LevelReader, component: str) -> str
```

What a component is for: the comment above its struct, when it was named with `described`.

## OpenedLevel

```blood
pub struct OpenedLevel {
    /// What is always there: that of `level.toml`, and the prefabs.
    pub level: Level
    /// All squares that have a file.
    pub squares: Vec<Square>
    /// The files that reading a square needs beside that of the square.
    pub files: Vec<str>
}
```

A level of several files that was opened without its squares, which `read_square` reads one by one.

## Square

```blood
@derive(Copy, Eq, Ord, Show, Hash)
pub struct Square {
    /// Along `x`.
    pub x: i32
    /// Along `z`, or along `y` in a flat level.
    pub z: i32
}
```

A square of the land. The one that begins in the middle of the level is 0 and 0. A thing lies in the one
of its place, divided by `Level.square_size` and rounded down.

### Square.at

```blood
pub fn Square.at(place: math.Vec3, size: f32) -> Square requires size > 0.0
```

The square that a place lies in, when squares are `size` metres wide.

### Square.name

```blood
pub fn Square.name(square: Square) -> str
```

Its name, as that of its file without the end, such as `x1_z-2`.

## Triple

```blood
@derive(Copy, Eq)
pub struct Triple { pub vec: math.Vec3 }
```

Three numbers in a list, such as `at = [0, 1.5, -2]`, for a component of a level in 3D.

## Pair

```blood
@derive(Copy, Eq)
pub struct Pair { pub vec: math.Vec2 }
```

Two numbers in a list, such as `box = [4, 0.5]`, for a component of a flat level.

## FileName

```blood
@derive(Eq)
pub struct FileName { pub name: str }
```

The name of a model, picture or sound in the folder of the game. One that could lead out of it, as
`check_name` finds, is refused while the level is read.

## read_word

```blood
pub fn read_word(bytes: [u8], mut at: u64, words: [str]) -> u64 fails { std.json.Bad }
```

Reads one word out of a few, for a component that has a choice, and returns its number. Whoever writes
another word is told all of them, and which one was probably meant.

```blood
impl std.Json for Mood {
    fn from_json_at(bytes: [u8], mut at: u64, _: u64) -> Mood fails { std.json.Bad } {
        if rubra.core.read_word(bytes, mut at, ["calm", "angry"])? == 0 { .Calm } else { .Angry }
    }
    // The others are one line each.
}
```

## is_link

```blood
pub fn is_link(address: str) -> bool
```

Whether a window opens this address: `https://` or `http://` with the name of a computer behind it, or
`mailto:` with somebody's. Signs outside of ASCII have to be written with `%`, and a name before an `@`,
which makes a page look like another one, is refused.

## Mentions

```blood
pub struct Mentions {
    pub is_current: bool
    /// Where the places of each slot begin among `places`, and at last where those of the last one end.
    pub first: Vec<u32>
    /// Places in the list, those of each slot in the order of the list.
    pub places: Vec<u32>
}
```

Made when it is first asked for, and good until something comes into the list or moves in it. For packages
that keep lists which name bodies.

### Mentions.new

```blood
pub fn Mentions.new() -> Mentions
```

None yet, so that they are written down when first asked for. For packages that keep such lists.

### Mentions.note

```blood
pub fn Mentions.note(mut mentions: Mentions, slots: u64, count: u64, ends: u64 -> (u64, u64))
```

Writes down which of `count` things name which of `slots` bodies. `ends` says which two a thing names, and
slot 0, which is nobody, for one that is not there. For packages that keep such lists.

### Mentions.of

```blood
pub fn Mentions.of(mentions: Mentions, slot: u64) -> (u64, u64)
```

Which of `places` belong to a slot. A slot that came after they were written down has none. For packages
that keep such lists.

## Mix

```blood
pub trait Mix {
    /// Some of `a` and some of `b`.
    fn mix(a: Self, b: Self, part: f32) -> Self;
}
```

What can be mixed: with a part of 0 it is the first, with 1 the second, and between that some of both.

## Bend

```blood
@derive(Copy, Eq, Show)
pub enum Bend {
    /// From gentle to strong.
    Sine
    Quadratic
    Cubic
    Quartic
    Quintic
    Exponential
    /// Like a quarter of a circle.
    Circular
    /// Goes a little too far and comes back.
    Back
    /// Swings about the end like a rubber band.
    Elastic
    /// Bounces off the end like a ball.
    Bounce
}
```

How strongly a way bends away from an even one.

## Ease

```blood
@derive(Copy, Eq, Show)
pub enum Ease {
    /// At the same speed all the way.
    Linear
    /// Slow at the beginning, such as something heavy that starts to fall.
    In(Bend)
    /// Slow at the end, which suits most things that a player waits for.
    Out(Bend)
    /// Slow at both ends.
    InOut(Bend)
}
```

How something gets from 0 to 1.

### Ease.at

```blood
pub fn Ease.at(ease: Ease, part: f32) -> f32
```

How far it has come after `part` of the time. Before the beginning that is 0, and after the end 1.

## Repeat

```blood
@derive(Copy, Eq, Show)
pub enum Repeat {
    /// It stays there.
    Once
    /// It begins again from the start.
    Again
    /// It goes back, and so on.
    ToAndFro
}
```

What happens at the end of the way.

## Tween

```blood
@derive(Copy)
pub struct Tween<T> {
    pub from: T
    pub to: T
    /// How long one way takes.
    pub seconds: f32
    pub ease: Ease = .Linear
    pub repeats: Repeat = .Once
    /// Seconds since it set out.
    pub passed: f32 = 0.0
}
```

Something on its way from one value to another.

```blood
let door = rubra.core.Tween { from: 0.0, to: 2.0, seconds: 0.4, ease: .Out(.Cubic) }
let height = door.step(clock.seconds)
```

### Tween.step

```blood
pub fn Tween.step<T: Mix>(mut tween: Tween<T>, seconds: f32) -> T
```

Goes on by `seconds`, and returns where it is then.

### Tween.progress

```blood
pub fn Tween.progress<T>(tween: Tween<T>) -> f32
```

How far along the way it is, from 0 to 1, before the curve.

### Tween.value

```blood
pub fn Tween.value<T: Mix>(tween: Tween<T>) -> T
```

Where it is now.

### Tween.is_done

```blood
pub fn Tween.is_done<T>(tween: Tween<T>) -> bool
```

Whether it has arrived for good.

### Tween.goes_back

```blood
pub fn Tween.goes_back<T>(tween: Tween<T>) -> bool
```

Whether it is on its way back, which only happens to and fro.

### Tween.reset

```blood
pub fn Tween.reset<T>(mut tween: Tween<T>)
```

Sets out once more.

## Flight

```blood
@derive(Copy)
pub struct Flight {
    /// How much of its speed is left.
    pub left: f32
    /// How many seconds of its first speed it went, which is also what a pull such as gravity adds to its
    /// speed.
    pub went: f32
    /// How much of a pull is added to its place.
    pub fell: f32
}
```

What some seconds do to anything that flies.

## flight_for

```blood
pub fn flight_for(drag: f32, seconds: f32) -> Flight
```

The exact answer for a drag that grows with the speed, dv/dt = gravity - drag * v. Small steps and large
ones therefore lead to the same place.

```blood
let flight = rubra.core.flight_for(drag, seconds)
place = place.add(speed.scale(flight.went)).add(gravity.scale(flight.fell))
speed = speed.scale(flight.left).add(gravity.scale(flight.went))
```

## Smooth

```blood
pub struct Smooth<T> { priv all: Store<Moved<T>> }
```

Where things are, a step ago and now. Use a `Placing` for things in 3D, or anything else that can be
mixed. It belongs beside the stores of a game.

```blood
for _ in 0..steps.advance(clock.seconds) {
    world.step(steps.step)
    places.next_step()
    let _ = places.put(crate, placing)
}
let drawn = places.at(crate, steps.between())
```

### Smooth.new

```blood
pub fn Smooth.new<T>() -> Smooth<T>
```

Nothing is anywhere yet.

### Smooth.next_step

```blood
pub fn Smooth.next_step<T: std.Copy>(mut smooth: Smooth<T>)
```

A step is over: where things are becomes where they were. Call it once for each step, and tell with `put`
where they are now. What is not told anything rests.

### Smooth.put

```blood
pub fn Smooth.put<T: std.Copy>(mut smooth: Smooth<T>, entity: Entity, now: T) -> bool
```

Where `entity` is after this step. It is drawn on its way there, and one that is new is there at once.
Returns whether that was possible, like `Store.insert`.

### Smooth.set

```blood
pub fn Smooth.set<T: std.Copy>(mut smooth: Smooth<T>, entity: Entity, now: T) -> bool
```

Sets `entity` somewhere else, as when somebody goes through a gate or begins again. It does not slide
there. After that `put` goes on from the new place.

### Smooth.remove

```blood
pub fn Smooth.remove<T>(mut smooth: Smooth<T>, entity: Entity) -> bool
```

Forgets `entity`, and returns whether it was known.

### Smooth.at

```blood
pub fn Smooth.at<T: Mix + std.Copy>(smooth: Smooth<T>, entity: Entity, part: f32) -> Option<T>
```

Where to draw `entity`, when `part` of the time from the last step to the next one has passed. That is
`Steps.between`. So things are drawn up to a step late, by `(1.0 - part) * steps.step` seconds.

### Smooth.each

```blood
pub fn Smooth.each<T: Mix + std.Copy>(smooth: Smooth<T>, part: f32, visit: (Entity, T) -> ())
```

Shows everyone with the place where to draw them, in no order that lasts.

## bezier

```blood
pub fn bezier<T: Vector + std.Copy>(from: T, leaving: T, arriving: T, to: T, part: f32) -> T
```

A place on the curve of Bezier from `from` to `to`. It sets out towards `leaving` and comes in from
`arriving`, without going through either.

## catmull_rom

```blood
pub fn catmull_rom<T: Vector + std.Copy>(before: T, from: T, to: T, after: T, part: f32) -> T
```

A place on the curve of Catmull and Rom, which goes from `from` to `to` in line with the point before and
the one after.

## Spline

```blood
pub struct Spline<T> {
    pub points: Vec<T>
    /// Whether it goes on from the last point to the first.
    pub is_closed: bool = false
}
```

A smooth way through all of its points.

### Spline.at

```blood
pub fn Spline.at<T: Vector + std.Copy>(
    spline: Spline<T>,
    part: f32,
) -> T requires !spline.points.is_empty()
```

The place after `part` of the way, from 0 to 1. Each stretch between two points counts as much as any
other, however long it is. A closed one goes round and round, and an open one ends at its ends.

### Spline.length

```blood
pub fn Spline.length<T: Vector + std.Copy>(
    spline: Spline<T>,
    pieces: u64 = PIECES,
) -> f32 requires pieces > 0
```

How long it is, measured along `pieces` straight lines for each stretch.

## Vector

```blood
pub trait Vector {
    /// Both together.
    fn plus(a: Self, b: Self) -> Self;
    /// `a`, `by` times as large.
    fn times(a: Self, by: f32) -> Self;
    /// How long it is.
    fn size(a: Self) -> f32;
}
```

What can be added up and made larger or smaller: numbers and vectors.

## Spring

```blood
@derive(Copy)
pub struct Spring<T> {
    pub value: T
    /// How much `value` changes in a second.
    pub speed: T
    pub target: T
    pub stiffness: f32
    pub damping: f32
}
```

A value on a spring, pulled towards `target`. Change that whenever you like.

`stiffness` is how hard it pulls, and `damping` how soon it comes to rest. With a damping of twice the
square root of the stiffness it arrives as fast as it can without swinging.

```blood
let zoom = rubra.core.Spring.new(1.0, 200.0)
zoom.target = 2.0
```

### Spring.new

```blood
pub fn Spring.new<T: Vector + std.Copy>(
    value: T,
    stiffness: f32,
    damping: Option<f32> = .None,
) -> Spring<T>
```

A spring at rest at `value`. Without a `damping` it gets the one that does not swing.

### Spring.step

```blood
pub fn Spring.step<T: Vector + std.Copy>(mut spring: Spring<T>, seconds: f32) -> T
```

Goes on by `seconds`, and returns where it is then. One long step gives the same as many short ones, so a
slow frame can never make it explode.

## Bounds

```blood
@derive(Copy, Eq)
pub struct Bounds { pub low: math.Vec2, pub high: math.Vec2 }
```

The bounds of something, from its smallest to its largest numbers. Its sides belong to it.

### Bounds.around

```blood
pub fn Bounds.around(middle: math.Vec2, half: math.Vec2) -> Bounds
```

Bounds from the middle and half of the size.

### Bounds.touches

```blood
pub fn Bounds.touches(a: Bounds, b: Bounds) -> bool
```

Whether two of them share at least a point.

## Grid

```blood
pub struct Grid {
}
```

A grid over the whole plane. It has no edges, and its room grows by itself.

### Grid.new

```blood
pub fn Grid.new(size: f32) -> Grid requires size > 0.0 && size < std.f32.INFINITY
```

A grid with cells of `size` along each side. About as large as most of the things is best.

### Grid.len

```blood
pub fn Grid.len(grid: Grid) -> u64
```

How many things are in it.

### Grid.large

```blood
pub fn Grid.large(grid: Grid) -> u64
```

How many of them are kept apart, as they cover too many cells. When that is not only a few, larger cells
are faster.

### Grid.fill

```blood
pub fn Grid.fill(mut grid: Grid, items: [Bounds])
```

Puts all of `items` in, in place of what was there before. From then on each goes by its number in this
list. Once the grid has grown large enough, that asks for no memory.

### Grid.in_box

```blood
pub fn Grid.in_box(grid: Grid, area: Bounds, visit: u32 -> ())
```

Shows everything whose bounds touch `area`, each once.

### Grid.at

```blood
pub fn Grid.at(grid: Grid, point: math.Vec2, visit: u32 -> ())
```

Shows everything whose bounds hold `point`.

### Grid.around

```blood
pub fn Grid.around(grid: Grid, middle: math.Vec2, radius: f32, visit: u32 -> ())
```

Shows everything whose bounds come closer to `middle` than `radius`.

### Grid.pairs

```blood
pub fn Grid.pairs(grid: Grid, visit: (u32, u32) -> ())
```

Shows all pairs whose bounds touch, the lower number first, each once.

### Grid.pairs_of

```blood
pub fn Grid.pairs_of(grid: Grid, counts: u32 -> bool, visit: (u32, u32) -> ())
```

The same, but only pairs with at least one that `counts`. Leaving walls out saves all pairs of walls.

## without_rest

```blood
pub fn without_rest(file: [u8]) -> [u8]
```

The same picture without what lies behind the end of a PNG. Programs that write a GLB fill each picture
up with zeros to a multiple of 4 bytes, and a strict reader takes that for damage. Any other file, and a
PNG without an end, comes back as it is.

```blood
let read = image.decode(rubra.core.without_rest(file), image.Caps {})?
```

## Random

```blood
pub struct Random { priv source: std.rand.Rng }
```

Numbers that look like chance, and are the same ones again after the same seed.

### Random.new

```blood
pub fn Random.new(seed: u64) -> Random
```

Begins with `seed`. Any number is a good one.

### Random.fraction

```blood
pub fn Random.fraction(mut random: Random) -> f32
```

The next number, from 0 up to but never 1.

### Random.between

```blood
pub fn Random.between(mut random: Random, low: f32, high: f32) -> f32
```

The next number, from `low` up to but never `high`.

### Random.below

```blood
pub fn Random.below(mut random: Random, count: u64) -> u64 requires count > 0
```

A whole number from 0 up to but never `count`, which is a place in a list of that length.

### Random.pick

```blood
pub fn Random.pick<T>(mut random: Random, list: [T]) -> view T from { list } requires list.len > 0
```

One out of a list, each as likely as any other.

```blood
let word = random.pick(["left", "right", "straight on"])
```

### Random.shuffle

```blood
pub fn Random.shuffle<T>(mut random: Random, mut list: [T])
```

Puts a list into another order, each as likely as any other. So whoever goes through it afterwards gets
everything once, such as cards from a deck.

## Rect

```blood
@derive(Copy, Eq, Show)
pub struct Rect { pub x: f32, pub y: f32, pub width: f32, pub height: f32 }
```

A rectangle from its corner with the smallest numbers. The sides at `x` and `y` belong to it, and the ones
across do not, so that rectangles side by side share no point.

### Rect.new

```blood
pub fn Rect.new(x: f32, y: f32, width: f32, height: f32) -> Rect
```

A rectangle from its corner and its size.

### Rect.contains

```blood
pub fn Rect.contains(r: Rect, point: math.Vec2) -> bool
```

Whether a point is inside.

### Rect.overlaps

```blood
pub fn Rect.overlaps(r: Rect, other: Rect) -> bool
```

Whether two of them have some area in common.

### Rect.common

```blood
pub fn Rect.common(r: Rect, other: Rect) -> Option<Rect>
```

The part that two of them have in common.

## WholeRect

```blood
@derive(Copy, Eq, Hash, Show)
pub struct WholeRect { pub x: i32, pub y: i32, pub width: i32, pub height: i32 }
```

The same in whole numbers, such as pixels and tiles.

### WholeRect.new

```blood
pub fn WholeRect.new(x: i32, y: i32, width: i32, height: i32) -> WholeRect
```

A rectangle from its corner and its size.

### WholeRect.contains

```blood
pub fn WholeRect.contains(r: WholeRect, x: i32, y: i32) -> bool
```

Whether a point is inside.

### WholeRect.overlaps

```blood
pub fn WholeRect.overlaps(r: WholeRect, other: WholeRect) -> bool
```

Whether two of them have some area in common.

### WholeRect.common

```blood
pub fn WholeRect.common(r: WholeRect, other: WholeRect) -> Option<WholeRect>
```

The part that two of them have in common.

### WholeRect.to_rect

```blood
pub fn WholeRect.to_rect(r: WholeRect) -> Rect
```

The same in broken numbers.

## SnapshotBytes

```blood
pub struct SnapshotBytes {
    /// What has been written, or what is read.
    pub bytes: Vec<u8>
    /// Where the next number is read.
    pub at: u64
    pub is_reading: bool
    /// The first thing that was wrong with what was read. After that only zeros come.
    pub why: Option<str>
}
```

Bytes that are written, or read again. For packages that keep a world as bytes.

### SnapshotBytes.new

```blood
pub fn SnapshotBytes.new() -> SnapshotBytes { SnapshotBytes
```

An empty one, to write into. For packages that keep a world as bytes.

### SnapshotBytes.reading

```blood
pub fn SnapshotBytes.reading(bytes: [u8]) -> SnapshotBytes { SnapshotBytes
```

One that reads these bytes. For packages that keep a world as bytes.

### SnapshotBytes.refuse

```blood
pub fn SnapshotBytes.refuse(mut snapshot: SnapshotBytes, why: str)
```

Notes that what was read cannot be. The first reason counts. For packages that keep a world as bytes.

### SnapshotBytes.expect

```blood
pub fn SnapshotBytes.expect(mut snapshot: SnapshotBytes, is_so: bool, why: str)
```

Refuses what was read unless something about it is so. For packages that keep a world as bytes.

### SnapshotBytes.is_good

```blood
pub fn SnapshotBytes.is_good(snapshot: SnapshotBytes) -> bool
```

Whether nothing was wrong with what was read. For packages that keep a world as bytes.

### SnapshotBytes.u32

```blood
pub fn SnapshotBytes.u32(mut snapshot: SnapshotBytes, mut x: u32)
```

Writes or reads a whole number of 32 bits. For packages that keep a world as bytes.

### SnapshotBytes.u64

```blood
pub fn SnapshotBytes.u64(mut snapshot: SnapshotBytes, mut x: u64)
```

Writes or reads a whole number of 64 bits. For packages that keep a world as bytes.

### SnapshotBytes.u16

```blood
pub fn SnapshotBytes.u16(mut snapshot: SnapshotBytes, mut x: u16)
```

Writes or reads a whole number of 16 bits, in as many bytes as one of 32. For packages that keep a world
as bytes.

### SnapshotBytes.f32

```blood
pub fn SnapshotBytes.f32(mut snapshot: SnapshotBytes, mut x: f32)
```

Writes or reads a number, to its last bit. For packages that keep a world as bytes.

### SnapshotBytes.f64

```blood
pub fn SnapshotBytes.f64(mut snapshot: SnapshotBytes, mut x: f64)
```

Writes or reads a number of twice the size, to its last bit. For packages that keep a world as bytes.

### SnapshotBytes.bool

```blood
pub fn SnapshotBytes.bool(mut snapshot: SnapshotBytes, mut x: bool)
```

Writes or reads yes or no. For packages that keep a world as bytes.

### SnapshotBytes.four

```blood
pub fn SnapshotBytes.four(mut snapshot: SnapshotBytes, mut v: simd<f32, 4>)
```

Writes or reads four numbers that are worked out together. For packages that keep a world as bytes.

### SnapshotBytes.count

```blood
pub fn SnapshotBytes.count(mut snapshot: SnapshotBytes, count: u64, least: u64) -> u64
```

How many of something follow, each of which takes `least` bytes or more. More than can be there are none.
For packages that keep a world as bytes.

### SnapshotBytes.kind

```blood
pub fn SnapshotBytes.kind(mut snapshot: SnapshotBytes, kind: u32, count: u32) -> u32
```

Which of `count` kinds something is. For packages that keep a world as bytes.

### SnapshotBytes.entity

```blood
pub fn SnapshotBytes.entity(mut snapshot: SnapshotBytes, mut entity: Entity)
```

Writes or reads which entity is meant. For packages that keep a world as bytes.

### SnapshotBytes.maybe_entity

```blood
pub fn SnapshotBytes.maybe_entity(mut snapshot: SnapshotBytes, mut entity: Option<Entity>, nobody: Entity)
```

Writes or reads an entity that may not be there, which takes as many bytes either way: `nobody` stands
for one that is not. For packages that keep a world as bytes.

## Clock

```blood
@derive(Copy)
pub struct Clock {
    /// Seconds between the last two frames.
    pub seconds: f32 = 0.0
    /// Seconds since the first frame.
    pub elapsed: f64 = 0.0
    /// How many frames there were.
    pub frames: u64 = 0
    /// Frames a second that the game wants. 0 is as many as the display shows.
    pub wished_rate: u32 = 0
}
```

The time in a game. It is told what time it is and never asks, so that a test can say any time it likes.

### Clock.new

```blood
pub fn Clock.new(wished_rate: u32 = 0) -> Clock
```

A clock before the first frame.

### Clock.tick

```blood
pub fn Clock.tick(mut clock: Clock, now: f64)
```

A frame begins at `now`, in seconds since any moment. Time that runs backwards, as it may when somebody
sets the clock of the computer, counts as none.

### Clock.advance

```blood
pub fn Clock.advance(mut clock: Clock, seconds: f32)
```

A frame begins `seconds` after the last one, whatever time it is.

### Clock.rate

```blood
pub fn Clock.rate(clock: Clock) -> f32
```

Frames a second, evened out over the last few. 0 before the second frame.

### Clock.wait

```blood
pub fn Clock.wait(clock: Clock, now: f64) -> f64
```

Seconds to wait from `now` until the next frame should begin, for the wished rate.

### Clock.reset

```blood
pub fn Clock.reset(mut clock: Clock)
```

Begins from 0, with the same wished rate.

## Steps

```blood
@derive(Copy)
pub struct Steps {
    /// Seconds in a step.
    pub step: f32
    /// No more steps than this are due at once. The rest of a long pause is left out, as a game that has to
    /// catch up on it would only fall behind further.
    pub most: u64
    /// How many there were in all.
    pub taken: u64
}
```

Turns the time that passes into steps that are all equally long, so that a game goes on the same way on
a slow and on a fast display.

### Steps.new

```blood
pub fn Steps.new(per_second: u64, most: u64 = 8) -> Steps requires per_second > 0 && most > 0
```

So many steps a second.

### Steps.advance

```blood
pub fn Steps.advance(mut steps: Steps, seconds: f32) -> u64
```

How many steps are due now that `seconds` more have passed.

```blood
for _ in 0..steps.advance(clock.seconds) { world.step(steps.step) }
```

### Steps.between

```blood
pub fn Steps.between(steps: Steps) -> f32
```

How far it is from the last step to the next one, from 0 to 1. What is drawn there does not tremble.

### Steps.left

```blood
pub fn Steps.left(steps: Steps) -> f32
```

Seconds that have passed since the last step.

### Steps.reset

```blood
pub fn Steps.reset(mut steps: Steps)
```

Begins from 0, with steps as long as before.
