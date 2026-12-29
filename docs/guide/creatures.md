# Animals and monsters

At the end of this page a skeleton walks through your game, and you know where a fox, a horse and a dragon come from.

Animals are hard to make, and there are good ones that anybody may use. All of these are CC0, so nobody has to be named:

| From | What | In Rubra |
|---|---|---|
| [KayKit Skeletons](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0) | Four skeletons with 95 movements each, and their weapons. The files are on GitHub as GLB | works |
| [Mesh2Motion](https://app.mesh2motion.org) | Fox, bird, dragon, giant lizard, spider, snake, fish and horse, with 7 to 21 movements each. Cats, dogs and pandas have the bones of the fox. Choose an animal and its movements in the browser, and press "Download" | the dragon works. Fox, horse and spider work after [one command](assets.md#what-rubra-loads). The others were not tried |
| [Quaternius](https://quaternius.com/packs/ultimateanimatedanimals.html) | 12 farm and forest animals, and [50 monsters](https://quaternius.com/packs/ultimatemonsters.html) | not tried, as too many people had loaded them on that day |

For what nobody has made there is [imaginu](https://github.com/vicotrbb/imaginu), a program in Rust that makes monsters, trees and rocks from a few words. Its sample spider, wyrm and oak can be read. Its sample warrior cannot, as the parts of
that file do not fit together, so take people from [elsewhere](assets.md).

## A skeleton that walks

Load `Skeleton_Minion.glb` from the folder `Characters/gltf` of KayKit, and put it into `games/first/models/`. Before the loop, and in `main` with [`return 1`](wrong.md#return-in-main) for `return`:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
let bytes = std.sys.Fs.read("games/first/models/Skeleton_Minion.glb") catch { _ => return }
let model = rubra.model.read(bytes) catch { wrong => {
    std.sys.Stdio.eprintln(wrong.why())
    return
} }
let bones = window.picture.keep_model(model, [0.4, 0.1]) catch { _ => return }
let pose = model.figure.rest()
let player = rubra.model.Player.new(model.figure)
if model.figure.find_movement("Walking_A") is .Some(walk) { player.play(walk, 0.2) }

// And in the loop:
player.advance(window.seconds)
player.pose(model.figure, mut pose)
let placing = rubra.core.Placing { scale: math.Vec3.splat(0.7), ..rubra.core.Placing.SAME }
window.picture.figure(bones, pose, placing)
```

## What to look at

- **The size.** Hardly any of them is as large as it should be: this skeleton is 2.2 metres high, and the fox 3.5 metres long. `model.extent().size()` says it, and the `scale` of a `Placing` sets it right.
- **The names of the movements.** Each maker has other ones: `Walking_A`, `Walk` or `Fly_Flap`. `model.figure.movements` has them all, and `find_movement` wants the name as it is there, with large and small letters.
- **How it stands without a movement.** The horse lies on the ground then, as its file was saved that way. Always play one, if only `Idle`.
- **The licence of each pack**, also from a maker whom you know. Write it into the list of your game.

## Try this

Let the skeleton rise out of the ground when the game begins, with `Spawn_Ground_Skeletons`, and walk after that. `play` takes `false` as its third argument for a movement that is not repeated, and `player.is_over(model.figure)` says when it has
ended. You see that it is right when it does not jump between the two.
