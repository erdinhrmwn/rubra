# Animals and monsters

At the end of this page a skeleton walks through your game, and you know where a fox, a horse and a dragon come from.

Animals are hard to make, and there are good ones that anybody may use. All of these are CC0, so nobody has to be named:

| From | What | In Rubra |
|---|---|---|
| [KayKit Skeletons](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0) | Four skeletons with 95 movements each, and their weapons. The files are on GitHub as GLB | works |
| [Mesh2Motion](https://app.mesh2motion.org) | Fox, bird, dragon, giant lizard, spider, snake, fish and horse, with 7 to 21 movements each. Cats, dogs and pandas have the bones of the fox. Choose an animal and its movements in the browser, and press "Download" | the dragon works. Fox, horse and spider say "this is no picture", and work after [one command](assets.md#what-rubra-loads). The others were not tried as they come |
| [Quaternius](https://quaternius.com/packs/ultimateanimatedanimals.html) | 12 farm and forest animals, and [50 monsters](https://quaternius.com/packs/ultimatemonsters.html) | not tried, as too many people had loaded them on that day |

For what nobody has made there is [imaginu](https://github.com/vicotrbb/imaginu), a program in Rust that makes monsters, trees and rocks from a few words. Its sample spider, wyrm and oak can be read. Its sample warrior cannot, as the parts of
that file do not fit together, so take people from [elsewhere](assets.md).

## A skeleton that walks

Load `Skeleton_Minion.glb` from the folder `Characters/gltf` of KayKit, and put it into `games/first/models/`. Put this into `main`, above the loop. `stage` is `game.stage` in a game from `rubra new`:

<!-- at hand: mut window: rubra.macos.Window, mut stage: rubra.scene.Stage; needs: rubra.macos.Host -->
```blood
let assets = rubra.game.Assets.new()
let look = rubra.scene.Look.model(assets.model(mut window.picture, "models/Skeleton_Minion.glb"), 0.7)
let skeleton = stage.add_place(math.Vec3.new(-2.0, 0.0, -4.0))
stage.looks.insert(skeleton, look)
if assets.read_model("models/Skeleton_Minion.glb") is .Some(model) {
    // What it shows while it stands where it is.
    let gaits = rubra.scene.Gaits { standing: model.figure.find_movement("Walking_A") }
    let figure = stage.keep_figure(model.figure.clone(), gaits)
    stage.give_figure(skeleton, figure)
}
for problem in assets.problems { std.sys.Stdio.eprintln("${problem.file}: ${problem.why}") }
```

It walks on the spot, as nobody sends it anywhere. For one that goes somewhere take `add_walker` and `steer`, as in [Somebody to play](hero.md#legs): the stage then chooses between standing, walking and running by itself.

## What to look at

- **The size.** Hardly any of them is as large as it should be: this skeleton is 2.2 metres high, and the fox 3.5 metres long. `model.extent().size()` says it, and the last number of `Look.model` sets it right.
- **The names of the movements.** Each maker has other ones: `Walking_A`, `Walk` or `Fly_Flap`. `model.figure.movements` has them all, and `find_movement` wants the name as it is there, with large and small letters. `Gaits.find` is content when `walk` is somewhere in it.
- **How it stands without a movement.** The horse lies on the ground then, as its file was saved that way. Always play one, if only `Idle`.
- **The licence of each pack**, also from a maker whom you know. Write it into the list of your game.

## Try this

Let the skeleton rise out of the ground when the game begins, with `Spawn_Ground_Skeletons`, and walk after that. `stage.play(skeleton, number, 0.0, false)` plays a movement once, by the number that `find_movement` gives, and goes back to the usual one by itself. You see that it is right when it does not jump between the two.
