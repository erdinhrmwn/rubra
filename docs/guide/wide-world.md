# A wide world

At the end of this page somebody runs over hills with firs, two kilometres from one end to the other. Only what is around them is there, so it begins at once and never stops to load.

Begin a new game with `rubra new wide`. Land in one piece, as in [plants](plants.md#the-same-wood-on-hills), is right up to a few hundred metres. For more, the world is cut into squares: **those near are whole, those further away are one light mesh each, and all others do not exist.** A `Region` lets them come and go, and asks your game what is in each one.

## 1. What is in a square

Write `games/wide/land.blood`, with `namespace wide` as its first line. Everything comes from numbers, and the same square has to come out the same each time, as it goes and comes again:

```blood
priv const SIDE: f32 = 128.0
priv const SQUARES: i32 = 8
priv const FIR: rubra.core.Colour = rubra.core.Colour { r: 48, g: 100, b: 46 }

/// How high the land is. Where one begins it is level.
pub fn height(x: f32, z: f32) -> f32 {
    let far = std.num.clamp(std.f32.hypot(x, z) / 60.0 - 0.3, 0.0, 1.0)
    far * (6.0 + 6.0 * std.f32.sin(x * 0.021) * std.f32.cos(z * 0.017))
}

/// The middle of each fir in a square. They are five metres high.
priv fn firs_of(square: rubra.core.Square) -> Vec<math.Vec3> {
    let dice = rubra.core.Random.new(((square.x + 500) * 1000 + square.z + 500).to_u64())
    let firs: Vec<math.Vec3> = []
    for _ in 0..60u64 {
        let x = (square.x.to_f32() + dice.between(0.0, 1.0)) * SIDE
        let z = (square.z.to_f32() + dice.between(0.0, 1.0)) * SIDE
        if std.f32.hypot(x, z) > 15.0 { firs.push(math.Vec3.new(x, height(x, z) + 2.5, z)) }
    }
    firs
}

pub struct Hills { fir: rubra.draw.MeshId }

impl rubra.scene.SquareSource for Hills {
    fn duplicate(hills: Hills) -> Hills { Hills { fir: hills.fir } }
    fn has(hills: Hills, square: rubra.core.Square) -> bool {
        square.x >= -SQUARES && square.x < SQUARES && square.z >= -SQUARES && square.z < SQUARES
    }
    fn next_file(hills: Hills, square: rubra.core.Square, files: [rubra.core.Gathered]) -> Option<str> { .None }

    fn heights(hills: Hills, square: rubra.core.Square, across: u64) -> Vec<f32> {
        let step = SIDE / across.to_f32()
        let (x, z) = (square.x.to_f32() * SIDE - step, square.z.to_f32() * SIDE - step)
        let count = across + 3
        [ height(x + (i % count).to_f32() * step, z + (i / count).to_f32() * step) for i in 0..count * count ]
    }

    fn things(hills: Hills, square: rubra.core.Square, files: [rubra.core.Gathered]) -> rubra.scene.SquareThings {
        let things: Vec<rubra.scene.SquareThing> = []
        for at in firs_of(square) {
            let body = rubra.physics.Body.fixed(.Cylinder { half: 2.5, radius: 0.4 }, at)
            let look = rubra.scene.Look { colour: FIR, form: .Mesh(hills.fir) }
            things.push(rubra.scene.SquareThing { id: "fir${things.len()}", at, body: .Some(body), look })
        }
        rubra.scene.SquareThings { things }
    }

    fn view(hills: Hills, square: rubra.core.Square, files: [rubra.core.Gathered]) -> rubra.scene.SquareView {
        let things: Vec<rubra.draw.FarThing> = []
        for at in firs_of(square) {
            things.push(rubra.draw.FarThing { mesh: 0, placing: rubra.core.Placing.at(at), colour: FIR })
        }
        rubra.scene.SquareView { meshes: [rubra.draw.cone_mesh(1.5, 5.0, 8)], things }
    }

    fn made(hills: Hills, square: rubra.core.Square, kind: u32) -> rubra.scene.SquareThing {
        rubra.scene.SquareThing { id: "", kind, at: math.Vec3.ZERO }
    }
}

pub fn new_land(mut picture: rubra.draw.Picture) -> rubra.scene.Region<Hills> {
    let hills = Hills { fir: picture.keep(rubra.draw.cone_mesh(1.5, 5.0, 8)) }
    rubra.scene.Region.new(move hills, rubra.scene.RegionSet { size: SIDE })
}
```

- **`heights` gives one row more on every side**, so that no seam is seen between two squares.
- **`things` is for near, `view` for far.** Both ask `firs_of`, or a fir would jump as one comes closer.
- `next_file` is for squares that lie in files, and `made` for what the game adds itself. Neither happens here.

## 2. Let them come and go

A helper makes the squares beside the game. In `main.blood`:

| Where | What |
|---|---|
| `struct Game` | One more field: `land: rubra.scene.Region<Hills>` |
| `new_game` | It takes `mut picture: rubra.draw.Picture`, and gives `land: new_land(mut picture)`. The two lines with `ground` go |
| `main` | `provide { rubra.macos.Host, std.tasks.PoolTasks }`, and around all that is in it `rubra.core.with_helper<rubra.scene.SquareJob<Hills>, rubra.scene.SquareMade>({ mut helper =>` and `})`. In there `return 1` is `return` |
| The loop | The piece below, right before `frame`. There it is `game.land`, `game.stage` and `game.hero` |
| `frame` | `game.land.draw(mut picture)` behind `game.stage.draw` |

<!-- at hand: mut land: rubra.scene.Region<rubra.scene.LevelSquares>, mut stage: rubra.scene.Stage, hero: rubra.core.Entity, mut helper: rubra.core.Helper<rubra.scene.SquareJob<rubra.scene.LevelSquares>, rubra.scene.SquareMade>; needs: rubra.core.Files, std.sys.Clock -->
```blood
if stage.world.body(hero) is .Some(body) {
    land.update(mut stage, mut helper, [(body.position, body.velocity)], { => std.sys.Clock.now() })
}
```

Take `main_tests.blood` out for now, as it knows no helper. [The tests of the island](../../examples/island/island_tests.blood) show how one looks that does. Whoever is faster than the helper is held at the edge until the land is there, and never falls.

**Squares out of files** take no `SquareSource` of your own: `rubra.scene.LevelSquares` reads those of [large levels](large-levels.md). What was changed in a square is kept while it is away, and in a saved game: [`rubra.scene`](../../pkg/scene/README.md#come-and-go-with-a-large-world). [The island](../../examples/island/README.md) has all of it, with a village, a car and coins. In a browser there is no helper, and now and then a frame comes late.

## Try this

Add [grass and weather](weather.md). Then set `far: 300.0` beside `size: SIDE`, and run. You see what it does when the furthest hills are missing.
