# Trees, rocks and plants

At the end of this page your crate stands in a small wood, and the wood on hills.

| From | What | In Rubra |
|---|---|---|
| [Kenney, Nature Kit](https://kenney.nl/assets/nature-kit) | 329 simple trees, rocks, flowers, fences and tents as GLB, under CC0 | all of them can be read, see [their colours](#the-colours-of-kenney) |
| [EZ-Tree](https://www.eztree.dev) | Makes ash, aspen, oak and pine in the browser, each a little different. The program is MIT | works. [One command](assets.md#what-rubra-loads) makes the files much smaller |
| [Poly Haven](https://polyhaven.com/models/nature) | Over a hundred plants, rocks and trunks that look real, under CC0 | works. Put all of its files into one folder, with `textures/` as it is |

**Look at the number of triangles** of what looks real. A fern of Poly Haven has 6,000, which is fine for forty of them. One of its fir trees has nearly eight million, and is made for films. The simple trees of Kenney have 200.

Mix them with care. A simple tree beside a real one makes both look wrong.

## A small wood

Put `tree_oak.glb` from the folder `Models/GLTF format` of the kit into `games/first/models/`. This function belongs at the end of `main.blood`:

```blood
/// A model of the Nature Kit in its right colours, or a grey crate when it is missing.
priv fn from_kit(
    mut assets: rubra.game.Assets,
    mut picture: rubra.draw.Picture,
    name: str,
) -> rubra.draw.ModelId needs { rubra.core.Files } {
    let .Some(model) = assets.read_model(name) else { return assets.model(mut picture, name) }
    for i in 0..model.materials.len() {
        let c = model.materials[i].colour
        model.materials[i].colour = math.Vec4.new(
            std.f32.pow(c.x, 2.2),
            std.f32.pow(c.y, 2.2),
            std.f32.pow(c.z, 2.2),
            c.w,
        )
    }
    picture.keep_model(model, [0.4, 0.1]) catch { _ => assets.model(mut picture, name) }
}
```

And this into `main`, above the loop. `stage` is `game.stage` in a game from `rubra new`, and `oak` is `from_kit(mut assets, mut window.picture, "models/tree_oak.glb")`, with `rubra.game.Assets.new()` for `assets`:

<!-- at hand: mut stage: rubra.scene.Stage, oak: rubra.draw.ModelId -->
```blood
let chance = rubra.core.Random.new(7)
for _ in 0..80 {
    let turn = chance.between(0.0, 2.0 * std.f32.PI)
    let far = chance.between(8.0, 30.0)
    let look = rubra.scene.Look.model(oak, 4.0 * chance.between(0.8, 1.25))
    look.placing.rotation = math.Quat.from_rotation_y(chance.between(0.0, 2.0 * std.f32.PI))
    // The model begins at the ground, and the trunk in its middle.
    look.placing.position = math.Vec3.new(0.0, -1.5, 0.0)
    let place = math.Vec3.new(std.f32.sin(turn) * far, 1.5, std.f32.cos(turn) * far)
    stage.add(rubra.physics.Body.fixed(.Box(math.Vec3.new(0.25, 1.5, 0.25)), place), look)
}
```

- **Only the trunk is in the way.** Its body is thin, so one walks below the leaves.
- **Load a tree once and draw it often.** All that are alike go to the card together, and those behind you are left out.
- **Turn each one, and change its size a little.** That is what makes one tree a wood.
- **The number in `Random.new` is the wood.** The same number gives the same trees in the same places, so a level needs to keep nothing else.
- A wood of 1,186 trees, rocks, flowers and ferns took the card of an M5 9 ms, at 1200 by 700 dots.

## The same wood on hills

A `Terrain` is land from heights. This one has 129 of them in each direction, a metre apart, and is level in the middle, where one begins:

```blood
priv fn hills() -> rubra.draw.Terrain {
    let heights: Vec<f32> = []
    for row in 0..129u64 {
        for column in 0..129u64 {
            let (x, z) = (column.to_f32() - 64.0, row.to_f32() - 64.0)
            let rise = std.num.clamp(std.f32.sqrt(x * x + z * z) / 30.0 - 0.2, 0.0, 1.0)
            heights.push(rise * (2.0 + 2.0 * std.f32.sin(x * 0.15) * std.f32.cos(z * 0.15)))
        }
    }
    rubra.draw.Terrain.of_heights(heights, 129) ?? rubra.draw.Terrain.nothing()
}
```

Take out the ground that the game had, and the loop from above. `land` is `hills()`:

<!-- at hand: mut stage: rubra.scene.Stage, oak: rubra.draw.ModelId, move land: rubra.draw.Terrain -->
```blood
let trees = land.spread(rubra.draw.Spread {
    count: 80,
    apart: 4.0,
    most_slope: 0.5,
    sunk: 0.1,
    free: [(math.Vec3.ZERO, 8.0)],
})
let _ = stage.add_terrain(move land, rubra.scene.Look { colour: rubra.core.Colour.GREEN })
for tree in trees {
    let look = rubra.scene.Look.model(oak, 4.0 * tree.placing.scale.x)
    look.placing.rotation = tree.placing.rotation
    look.placing.position = math.Vec3.new(0.0, -1.5, 0.0)
    let place = tree.placing.position.add(math.Vec3.new(0.0, 1.5, 0.0))
    stage.add(rubra.physics.Body.fixed(.Box(math.Vec3.new(0.25, 1.5, 0.25)), place), look)
}
```

`spread` leaves out what is too steep, and what is `free`: here eight metres around the beginning. Land can also come from a picture, and be dug while one plays: [`rubra.draw`](../../pkg/draw/README.md#land).

## The colours of Kenney

Without the lines that change `colour` the trees are pale. The files of this kit have the numbers of a screen where glTF wants amounts of light. The power of 2.2 sets that right. Do it for this kit alone: whatever else you load has the
right numbers, and would get too dark.

## What moves

Leaves that move in the wind are there already, as a shader in [`rubra.draw`](../../pkg/draw/README.md). Grass that bends where somebody runs is on the page about [grass and weather](weather.md), and land of several kilometres in [a wide world](wide-world.md).

## Try this

Leave a clearing on one side, so that there is a way out of the wood. You see that it is right when you can run out of it without bumping into a trunk.
