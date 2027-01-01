# Levels

At the end of this page you have an island that comes from a file, and when you move a crate in that file, it moves in the game that runs.

As long as a level is made of lines of code, each change means to build the game again. In a file it is there as soon as you save.

## The file

Begin a game with `rubra new island`, and write `games/island/levels/island.toml`:

```toml
rubra = 1

[prefab.coin]
area = { ball = 0.4 }
look = { ball = 0.4, colour = "gold" }

[prefab.crate]
body = { box = [1, 1, 1], kind = "loose", material = "wood" }
look = { colour = "orange" }

[thing.ground]
body = { box = [200, 1, 200] }
look = { colour = "green" }
at = [0, -0.5, 0]

[thing.hero]
walker = {}

[thing.first]
is = "coin"
at = [3, 0.7, -5]

[thing.second]
is = "coin"
at = [-4, 0.7, -8]

[thing.crate]
is = "crate"
at = [0, 0.5, -4]
turn = [0, 30, 0]
```

- **Each thing has a name of its own** behind `thing.`, by which the game can ask for it.
- **A prefab is made once and placed often.** Change the colour of the coin there, and all coins change.
- Sizes are whole ones here, and angles are in degrees, as people measure them. What else can be said is in [the files of levels](../../docs/level-files/index.md).

## The game

This is all of `games/island/main.blood`. Two coins can be picked up, and the crate can be pushed:


```blood
namespace island

priv const FILE: str = "levels/island.toml"

priv struct Island { stage: rubra.scene.Stage, hero: rubra.core.Entity }

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("Island") else { return 1 }
        let island = begin() catch { bad => {
            std.sys.Stdio.eprintln(bad.text())
            return 1
        } }
        let camera = rubra.camera.Camera.new()
        let watch = rubra.game.Watch.new()
        watch.add(FILE)
        while window.next_frame() {
            for _ in watch.saved(window.seconds) {
                island = begin() catch { bad => {
                    // The last good one goes on.
                    std.sys.Stdio.eprintln(bad.text())
                    continue
                } }
            }
            let way = camera.along_ground(window.input.arrows())
            island.stage.steer(island.hero, way.scale(4.6))
            island.stage.advance(window.seconds)
            for i in 0..island.stage.entered.len() {
                island.stage.take_away(island.stage.entered[i].area)
            }
            camera.follow(island.stage.position(island.hero) ?? math.Vec3.ZERO, window.seconds)
            island.stage.draw(camera, mut window.picture)
            window.show()
        }
        window.close()
    }
    0
}

priv fn begin() -> Island needs { rubra.core.Files } fails { rubra.core.BadLevel } {
    let level = rubra.scene.level_reader().read(FILE)?
    let stage = rubra.scene.Stage.new()
    // The game is asked for models by their names, and this level names none.
    let built = stage.build(level, { _ => .None })?
    let .Some(hero) = built.find(level, "hero") else {
        fail rubra.core.BadLevel.new([level.mistake("thing.hero", "nobody plays here")])
    }
    Island { stage, hero }
}
```

`read` reads the file, `build` puts everything on the stage, and `find` asks for a thing by its name.

## See it at once

Play it, and leave the window open. Change `at = [0, 0.5, -4]` of the crate to `[2, 3, -4]` and save: `watch` notices, and the crate falls from three metres. Now write `ball = -1` for the coin. The game goes on as it was, and the terminal says in which line the mistake is.

Once a level gets long, [Large levels](../../docs/large-levels/index.md) goes on from here. When you want your own values in the file, such as what a coin is worth, name a struct to the reader: see [`rubra.scene`](../../packages/scene/index.md#build-a-level).

## Try this

Hang a coin on the crate: give a third one `on = "crate"` and `at = [0, 1.2, 0]`. You see that it is right when the coin goes along while you push the crate.
