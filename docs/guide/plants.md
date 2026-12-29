# Trees, rocks and plants

At the end of this page your crate stands in a small wood with a thousand things in it.

| From | What | In Rubra |
|---|---|---|
| [Kenney, Nature Kit](https://kenney.nl/assets/nature-kit) | 329 simple trees, rocks, flowers, fences and tents as GLB, under CC0 | all of them can be read, see [their colours](#the-colours-of-kenney) |
| [EZ-Tree](https://www.eztree.dev) | Makes ash, aspen, oak and pine in the browser, each a little different. The program is MIT | works after [one command](assets.md#what-rubra-loads) |
| [Poly Haven](https://polyhaven.com/models/nature) | Over a hundred plants, rocks and trunks that look real, under CC0 | works after the same command with `copy`, as their files are in parts |

**Look at the number of triangles** of what looks real. A fern of Poly Haven has 6,000, which is fine for forty of them. One of its fir trees has nearly eight million, and is made for films. The simple trees of Kenney have 200.

Mix them with care. A simple tree beside a real one makes both look wrong.

## A small wood

Put `tree_oak.glb` from the folder `Models/GLTF format` of the kit into `games/first/models/`. Before the loop, and in `main` with [`return 1`](wrong.md#return-in-main) for `return`:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
let bytes = std.sys.Fs.read("games/first/models/tree_oak.glb") catch { _ => return }
let model = rubra.model.read(bytes) catch { _ => return }
for i in 0..model.materials.len() {
    let c = model.materials[i].colour
    model.materials[i].colour = math.Vec4.new(
        std.f32.pow(c.x, 2.2),
        std.f32.pow(c.y, 2.2),
        std.f32.pow(c.z, 2.2),
        c.w,
    )
}
let oak = window.picture.keep_model(model, [0.4, 0.1]) catch { _ => return }

let chance = rubra.core.Random.new(7)
let trees: Vec<rubra.core.Placing> = []
for _ in 0..80 {
    let turn = chance.between(0.0, 2.0 * std.f32.PI)
    let far = chance.between(8.0, 30.0)
    trees.push(rubra.core.Placing {
        position: math.Vec3.new(std.f32.sin(turn) * far, 0.0, std.f32.cos(turn) * far)
        rotation: math.Quat.from_rotation_y(chance.between(0.0, 2.0 * std.f32.PI))
        scale: math.Vec3.splat(4.0 * chance.between(0.8, 1.25))
    })
}

// And in the loop:
for tree in trees { window.picture.model(oak, tree) }
```

- **Load a tree once and draw it often.** All that are alike go to the card together, and those behind you are left out.
- **Turn each one, and change its size a little.** That is what makes one tree a wood.
- **The number in `Random.new` is the wood.** The same number gives the same trees in the same places, so a level needs to keep nothing else.
- A wood of 1,186 trees, rocks, flowers and ferns took the card of an M5 9 ms, at 1200 by 700 dots.

## The colours of Kenney

Without the lines that change `colour` the trees are pale. The files of this kit have the numbers of a screen where glTF wants amounts of light. The power of 2.2 sets that right. Do it for this kit alone: whatever else you load has the
right numbers, and would get too dark.

## What comes later

Leaves that move in the wind are there already, as a shader in [`rubra.draw`](../../pkg/draw/README.md). Land with hills comes in stage 8, and with it `draw.scatter`, which puts trees by height and slope. Grass over wide land is in stage 18.

## Try this

Leave a clearing on one side, so that there is a way out of the wood. You see that it is right when you can walk out of it without going through a trunk.
