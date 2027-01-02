# rubra.model

Reads models from files and moves them: bones, faces, hands that reach, and simpler versions for far away. It is given bytes and gives back data, so it draws nothing and opens no
files. A game made of boxes and balls does without it.

## Smallest example

A model from a few lines of text, and how large it is. It prints `2 triangles, 4.0 metres wide`.

```blood
namespace sail

priv const SAIL: str = """
v -2 0 0
v 2 0 0
v 2 3 0
v -2 3 0
f 1 2 3 4
"""

pub fn main() needs { std.sys.Stdio } fails { rubra.model.Refused, std.sys.IoError } {
    let model = rubra.model.read_obj(std.bytes.of_str(SAIL))?
    let count = model.meshes[0].triangle_count()
    let wide = model.extent().size().x
    std.sys.Stdio.write_out("$count triangles, $wide metres wide\n")?
}
```

## What it can do

### Read a model from a file

`read` takes the bytes of a GLB, or of a glTF file that has everything written into it. When its numbers or pictures lie in files beside it, `files_beside` names them, and `read_with` takes them along. It gives back everything at once, or `Refused` with a reason that can be shown to a player.

<!-- at hand: bytes: [u8] -->
```blood
let hero = rubra.model.read(bytes) catch { why => {
    let _ = why.why()
    return
} }
let pose = hero.figure.rest()
for i in 0..hero.parts.len() {
    let part = hero.parts[i]
    let mesh = hero.meshes.view_of()[part.mesh]
    let look = hero.materials.view_of()[mesh.material]
    let is_glass = look.see_through == .Blended
    let place = hero.place_of(pose, i)
}
for what in hero.left_out { let _ = "This model also has $what." }
```

- A `Mesh` has one material, and a `Part` says where a mesh is. Several parts can show the same mesh.
- A `Material` has its colour, metal, roughness, bumps, shade, glow with its strength, clear coat, strength and colour of reflections, whether it is see-through, cut out or
  two-sided, and the pictures for each. All colours are amounts of light.
- Pictures stay the bytes of a PNG, JPEG, WebP or KTX2, with their kind beside them. This package does not unpack the first three.
- A mesh without normals gets sharp edges, and one with bumps gets the tangents that it lacks. `left_out` names what the file has and this package does not read, such as cameras.
- `Mesh.edges` has every edge once, for drawing only the lines.

`read_obj` does the same for OBJ. Its materials are in a second file, whose bytes go into the second argument.

<!-- at hand: bytes: [u8], looks: [u8] -->
```blood
let crate = rubra.model.read_obj(bytes, looks) catch { _ => return }
let high = crate.extent().size().y
```

### Let a figure walk

A `Pose` is how a figure stands at one moment, and a `Player` moves it. Many figures can share one model, each with a pose and a player of its own.

<!-- at hand: hero: rubra.model.Model, seconds: f32 -->
```blood
let pose = hero.figure.rest()
let player = rubra.model.Player.new(hero.figure)
if hero.figure.find_movement("walk") is .Some(walk) { player.play(walk, 0.2) }

// Once in every frame:
player.advance(seconds)
player.pose(hero.figure, mut pose)
```

`play` fades over from whatever is playing, also in the middle of another fade, and does nothing when that movement plays already. With `false` as its third argument a movement stops at its
end, and `is_over` says when. `speed` makes time go faster for this figure.

### Move the arms and the legs apart

A layer lies over the ones below it, for the nodes that its mask names.

<!-- at hand: hero: rubra.model.Model, mut player: rubra.model.Player, wave: u64 -->
```blood
if hero.figure.find("shoulder") is .Some(shoulder) {
    let arm = player.add_layer(hero.figure.mask_below(shoulder))
    player.play(wave, 0.3, false, arm)
}
```

### Stand between walking and running

`blend` mixes any number of movements, here for a speed of 3 metres a second between 1.5 and 5. Choose the weights by the speed that a figure really has, or its feet slide.

<!-- at hand: hero: rubra.model.Model, mut pose: rubra.model.Pose, mut spare: rubra.model.Pose, seconds: f32 -->
```blood
let run = (3.0f32 - 1.5) / (5.0 - 1.5)
let moves = [
    rubra.model.Move { movement: 0, seconds, weight: 1.0 - run },
    rubra.model.Move { movement: 1, seconds, weight: run },
]
hero.figure.blend(moves, mut spare, mut pose)
hero.figure.settle(mut pose)
```

`settle` works out where everything is in the model. The player does it by itself. After changing `pose.placings` by hand it has to be called.

### Let the rules choose the movement

`States` says once what a kind of figure can be in the middle of, and when one state gives way to another. An `Actor` goes through it, one for each figure. The game only sets values: numbers, yes or
no, and signals for what happens once.

<!-- at hand: hero: rubra.model.Model, idle: u64, walk: u64, leap: u64, has_jumped: bool, metres_a_second: f32, seconds: f32, mut pose: rubra.model.Pose -->
```blood
let states = rubra.model.States.new(hero.figure)
let (speed, jump) = (states.number(), states.signal())
let standing = states.add(rubra.model.State.of("standing", idle))
let walking = states.add(rubra.model.State.of("walking", walk))
let leaping = states.add(rubra.model.State.once("leaping", leap))
states.rule(rubra.model.Rule { to: leaping, when: [.Told(jump)], fade: 0.1 })
states.rule(rubra.model.Rule { from: .Some(leaping), to: standing, when: [.Ending(0.2)] })
states.rule(rubra.model.Rule { from: .Some(standing), to: walking, when: [.Above(speed, 0.2)] })
states.rule(rubra.model.Rule { from: .Some(walking), to: standing, when: [.Below(speed, 0.1)] })
let actor = rubra.model.Actor.new(states, hero.figure)

// Once in every frame:
actor.set(speed, metres_a_second)
if has_jumped { actor.tell(jump) }
actor.advance(states, seconds)
actor.pose(states, hero.figure, mut pose)
```

- Say everything about the states before the first `Actor` is made. The first state that is added is the one it begins with. Of several rules that count at once the first one does. All that stands in
  `when` has to be so.
- `Above` and `Below` are for numbers, `Is` and `IsNot` for flags, and `Told` for signals. `Over`, `Ending` and `After` wait for time, and do so within a frame as well.
- A rule can count while the last change still goes on. It goes on from what is seen then, and nothing jumps. Whoever turns back to a repeated state goes on with the same steps.
- A signal is heard by the next `advance` and then forgotten, whether a rule used it or not.
- A rule without `from` counts from every other state. For a shot that begins again while the last one is still seen, name the state in both `from` and `to`.

### Mix by speed, or by speed ahead and aside

A state can show several movements at once. Each `Showing` says for which value it is made. With one number they lie in a row, and with a second one in a field.

<!-- at hand: mut states: rubra.model.States, idle: u64, walk: u64, run: u64, left: u64, right: u64 -->
```blood
let (aside, ahead) = (states.number(), states.number())
let going = states.add(rubra.model.State {
    name: "going"
    shows: [
        rubra.model.Showing { movement: idle, is_in_step: false },
        rubra.model.Showing { movement: walk, at: math.Vec2.new(0.0, 1.5) },
        rubra.model.Showing { movement: run, at: math.Vec2.new(0.0, 5.0) },
        rubra.model.Showing { movement: left, at: math.Vec2.new(-1.5, 0.0) },
        rubra.model.Showing { movement: right, at: math.Vec2.new(1.5, 0.0), shift: 0.5 },
    ]
    x: .Some(aside)
    y: .Some(ahead)
})
```

Movements of different length are kept in step: a stride takes as long as all of them in the mean, and each is as far through it as the others. For that each has to have one stride in it that begins
with the
same foot, and `shift` is for one that begins with the other. Standing has no steps, so it says `is_in_step: false`.

With a movement right in the middle the others are mixed around it, so that walking ahead and to the side at once is no standing. Without one, as for aiming at four corners, the field is even.
A value that jumps makes the mixture jump, so give one that changes softly. For feet that stay where they stand take both from [`rubra.character`](../character/README.md): `Gait.speed` as
the value, and `Gait.phase` for `State.phase`.

### Reload while running

States on a layer of their own move a part of the body, and all others go on. A state that shows nothing lets through what is below.

<!-- at hand: hero: rubra.model.Model, mut states: rubra.model.States, reload: u64, chest: u64 -->
```blood
let key = states.signal()
let arms = states.add_layer(hero.figure.mask_below(chest))
let free = states.add(rubra.model.State { name: "free", layer: arms })
let reloading = states.add(rubra.model.State { layer: arms, ..rubra.model.State.once("reloading", reload) })
states.rule(rubra.model.Rule { to: reloading, when: [.Told(key)] })
states.rule(rubra.model.Rule { from: .Some(reloading), to: free, when: [.Ending(0.2)], fade: 0.2 })
```

### Hear the steps

Marks on a movement tell a cue when it comes by them. Many movements can tell the same one.

<!-- at hand: mut states: rubra.model.States, walk: u64, run: u64, actor: rubra.model.Actor -->
```blood
let foot_down = states.cue()
for (movement, seconds) in [(walk, 0.0f32), (walk, 0.5), (run, 0.0), (run, 0.35)] {
    states.mark(movement, seconds, foot_down)
}

// After each `advance`:
for cue in actor.cues() {
    if cue == foot_down { let _ = "Play the sound of a step here." }
}
```

Each is told once, also when walking and running are mixed and both have a mark at about the same place of the stride.

### Put something into a hand

`Held` says on which bone a thing hangs, with a place and a turn of its own, and `place_held` where that is in the world.

<!-- at hand: hero: rubra.model.Model, pose: rubra.model.Pose, hero_placing: rubra.core.Placing, sword_placing: rubra.core.Placing, hand: u64 -->
```blood
let sword = rubra.model.Held {
    node: hand
    placing: rubra.core.Placing { position: math.Vec3.new(0.0, 0.05, 0.1) }
}
let drawn_at = hero.figure.place_held(pose, sword, hero_placing)

// Something that lies on the ground, picked up without a jump:
let picked = hero.figure.hold(pose, hand, sword_placing, hero_placing)
```

The place is in metres of the model, also in files whose bones are a hundred times smaller. A figure that is drawn twice as large has a sword that is twice as large.

### Hold it with both hands

`grab` bends the other arm so that its hand is on the thing. Call it after the pose was made.

<!-- at hand: hero: rubra.model.Model, mut pose: rubra.model.Pose, rifle: rubra.model.Held, left_hand: u64, actor: rubra.model.Actor, reloading: rubra.model.StateId -->
```blood
let barrel = rubra.model.Grip { hand: left_hand, at: math.Vec3.new(0.0, 0.0, 0.35) }
let is_there = hero.figure.grab(mut pose, rifle, barrel, 1.0 - actor.share(reloading))
```

`Grip.rotation` turns the hand as the thing needs it, and `Grip.elbow` says to which side the elbow points. The last argument is how much of it is seen, so here the hand lets go softly while the rifle
is
loaded.

### Make a face smile

Shapes that a mesh can change into are called morphs. Movements change them too.

<!-- at hand: hero: rubra.model.Model, mut pose: rubra.model.Pose, head: u64 -->
```blood
let node = hero.figure.nodes.view_of()[hero.parts[head].node]
let mesh = hero.meshes.view_of()[hero.parts[head].mesh]
if mesh.morphs.find_index({ morph => morph.name == "smile" }) is .Some(smile) {
    pose.shapes[node.first_shape + smile] = 0.8
}
```

### Bend a mesh without the card

`shape_into` works out where the corners of a part are, with its morphs and its bones. That is for places that have no card, such as a server or a test, and for hitting a figure exactly.

<!-- at hand: hero: rubra.model.Model, pose: rubra.model.Pose, mut shape: rubra.model.Shape -->
```blood
hero.shape_into(pose, 0, mut shape)
let nose = shape.positions[0]
```

For a card, `Mesh.pack_bones` writes the bones of each corner into 20 bytes, `Figure.bone_matrices` gives the matrices for a pose, and `pack_matrices` lays them out as numbers.

### Put a foot on a step

The hip and the knee turn so that the foot is where it has to be. The knee points to the side of the last place. All places are as seen from the model.

<!-- at hand: hero: rubra.model.Model, mut pose: rubra.model.Pose, foot: u64, head: u64 -->
```blood
let step = math.Vec3.new(0.1, 0.2, 0.3)
let in_front = math.Vec3.new(0.1, 0.5, 2.0)
let is_there = hero.figure.reach(mut pose, foot, step, in_front)
hero.figure.look_at(mut pose, head, math.Vec3.new(3.0, 1.0, 5.0), math.Vec3.Z, 1.2)
```

`Figure.reach_along` does the same with any number of bones, for tails and tentacles. Without a figure there are `reach` and `reach_flat` for two bones in 3D and 2D, `reach_along` for a
chain of points, and `turn_towards` for looking. `between_points` places a stick from one point to another.

### Show far things with fewer triangles

<!-- at hand: hero: rubra.model.Model, distance: f32, shown: u64 -->
```blood
let levels = rubra.model.make_levels(hero.meshes, [0.5, 0.2, 0.05])
let next = levels.choose(rubra.model.Look { distance }, .Some(shown))
let triangles = levels.all.view_of()[next].triangles.view_of()[0]
```

All versions use the corners of the first one, so only the list of triangles changes, and bones, pictures and shapes go on to fit. Meshes that touch are made simpler together, so that no gap
opens between them. Give all meshes of one thing at once for that. `choose` takes the simplest version whose mistakes are smaller than a dot of the screen. Giving it the version that was
shown last keeps things from flickering at a limit. For versions that somebody made by hand there is `choose_by_size`.

Making levels takes far longer than a frame. Do it while loading, or keep the result.

### Pack meshes

Files with `EXT_meshopt_compression` or `KHR_meshopt_compression` are unpacked by `read`. For files of a game's own the same is there by itself.

<!-- at hand: mesh: rubra.model.Mesh -->
```blood
let packed = rubra.model.pack_triangles(mesh.compact().triangles)
let count = mesh.triangles.len()
let bytes = rubra.model.unpack(packed, count, 4, .Triangles) catch { _ => return }
```

`pack_corners` packs places, normals and anything else that belongs to corners. It gains most when numbers have no more digits than they need, which `pack_exponents`, `pack_directions` and
`pack_turns` see to. Give the filter of the same name to `unpack`.

### Load a picture that the card reads as it is

<!-- at hand: bytes: [u8], has_bc7: bool -->
```blood
let picture = rubra.model.read_packed_picture(bytes) catch { _ => return }
if picture.form == .Bc7 && !has_bc7 {
    let dots = picture.unpack()
}
```

`rubra.draw` does this by itself: give the file to `keep_file`. KTX2 files hold plain dots, BC3, BC7 or ASTC with blocks of 4 by 4 dots, and all smaller versions. `unpack` makes plain dots
of them for a card that does not take the form. `to_ktx2` writes such a file, also packed once more with Zstandard. It writes blocks that are there already: this package does not make BC3,
BC7 or ASTC out of a picture.

### Pack a picture for the card

`PackedPicture.of_dots` makes BC7 from plain dots, with every smaller size, and `to_ktx2` writes it down. Say what the numbers mean: `.Flat` and `.Surface` are colours, `.Bumps` are directions, `.Numbers` are amounts. Cards of desktop computers read BC7 as it is, and `rubra.draw` unpacks it where a card does not. ASTC, for telephones, comes with them.

<!-- at hand: dots: Vec<u8> -->
```blood
let picture = rubra.model.PackedPicture.of_dots(dots, 256, 256, .Surface)
let file = picture.to_ktx2(true) catch { _ => return }
let bytes = file.len()
```

## Limits

Files are never trusted. What a file may ask for is in `Limits`, and each number is for the whole file. The usual ones:

| | |
|---|---:|
| The file | 512 MB |
| Everything unpacked from it | 1 GB |
| Nodes, and also parts | 65,536 |
| Nodes that hang on each other in a row | 1,024 |
| Skins, and bones of all of them | 4,096 and 65,536 |
| Movements, and tracks of all of them | 4,096 and 1,048,576 |
| Shapes to change into, of all meshes | 4,096 |
| Materials, and also pictures | 4,096 |
| Sides of a packed picture | 16,384 dots |

- glTF 2.0 with triangles, strips and fans. Points, lines, cameras and lights are left out and named in `left_out`. A file that cannot be shown without an extension that is not known here is
  refused, such as one with Draco.
- Pictures packed with Basis Universal, which `KHR_texture_basisu` is for, cannot be unpacked. Where a file has a PNG or JPEG as well, that one is taken.
- A corner hangs on 4 bones at most. Of 8 the strongest 4 are kept. `pack_bones` takes 64 bones for each mesh
  unless a game says otherwise. `rubra.draw` does not need it, and has no such limit.
- Pictures in PNG and JPEG are handed on as they are in the file. `rubra.draw` reads them.
- A state mixes 16 movements at most, and 8 states can fade into each other at once. With more the weakest is dropped. There can be 64 signals.
- States change at the same moment at any frame rate. What a game sets counts from the next `advance` on, so a value that changes all the time still comes out a little differently with longer frames.
- In a frame that takes longer than a whole movement each of its marks is told once. Movements that fade out tell nothing any more.
- The thing that `grab` reaches for must not hang on the arm that reaches.
- Reaching expects that what a figure hangs on has the same size along all axes. A chain has 128 joints at most.
- Tangents that are missing are worked out from the triangles alone, and not with MikkTSpace. Bumps that were made for that can look slightly different at seams.
- A face of an OBJ file that is bent inwards may have 64 corners. Curves are left out.
- Making a mesh simpler keeps borders and seams, so it can stop above the number that was asked for. Points with more than 256 triangles stay where they are.
- ASTC is read for the range of a display. Blocks for light without a limit become magenta, as on a card.

## How fast it is

The middle of three runs of `rubra bench models` on 29 December 2026, on one thread of a MacBook with an M5, with Blood 0.0.26. No rival does the same work there by itself. Whole pictures with
100 figures are compared on [the page of `rubra.draw`](../draw/README.md).

| Work | Time |
|---|---:|
| Two movements mixed for a figure with 60 bones, up to the matrices for the card | 4.95 microseconds |
| 25,280 triangles made 6,320 | 36.4 ms |
| 1024 by 1024 dots unpacked from BC3 | 2.2 ms |
| The same from BC7 | 5.3 ms |
| The same from ASTC | 17.7 ms |

Standing a figure, going through states, holding, bending a mesh again and reaching ask for no memory. Reading files and going through states were not measured.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`model.blood`](model.blood): what was in one file, and how it is read.
2. [`mesh.blood`](mesh.blood): the surface of a thing, as corners and triangles.
3. [`figure.blood`](figure.blood): the tree of places and the bones of a model.
4. [`glb/read.blood`](glb/read.blood): how a glTF file becomes all of these.
5. [`player.blood`](player.blood): how its movements are played and faded.

The folders:

- [`glb/`](glb/) and [`obj/`](obj/): reading the two formats of models.
- [`packed/`](packed/): meshes in fewer bytes.
- [`pictures/`](pictures/): pictures that a card reads as they are, read and written.
- [`detail/`](detail/): simpler versions of a mesh for far away.
- [`reaching/`](reaching/): arms and heads that reach for places, and things held.
- [`states/`](states/): movements as states of a figure.

## What it needs

[`rubra.core`](../core/README.md) of Rubra, for `Placing`. Of Blood's own packages: `math`.
