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

Standing a figure, bending a mesh again and reaching ask for no memory. Reading files was not measured.

## What it needs

[`rubra.core`](../core/README.md) of Rubra, for `Placing`. Of Blood's own packages: `math`.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 6 | `model.states`, `model.holding` |
