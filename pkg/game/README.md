# rubra.game

> **Only the files are built yet.** The rest comes in stage 6. The page follows [the outline for packages](../../docs/package-page.md), and grows with the package.

Does what each game needs and no player notices until it is missing: a first menu, a pause, settings that are remembered, keys that can be changed, and saved games.

**When to leave it out:** A game that puts its packages together by itself, or needs only one of them.

## Smallest example

A whole game with menus, a pause and settings: a ball that hops when Space is pressed. It was compiled against a stand-in, and is marked as text until the package is there.

```text
namespace hop

@derive(Copy, Eq)
priv enum Act { Jump }

priv struct Yard { stage: rubra.scene.Stage, ball: rubra.core.Entity }

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("Hop") else { return 1 }
        let controls: rubra.input.Controls<Act> = rubra.input.Controls.new()
        controls.bind(.Jump, .Key(.Space))
        let play = rubra.game.Play.new("Hop", move controls)
        let yard = new_yard()
        let camera = rubra.camera.Camera.new()
        while window.next_frame() {
            match play.begin(mut window.input, mut window.sheet, window.seconds) {
                .Start => { yard = new_yard() }
                .Quit => { window.quit() }
                .Nothing => {}
            }
            if play.pressed(window.input, .Jump) { yard.stage.push(yard.ball, math.Vec3.new(0.0, 6.0, 0.0)) }
            yard.stage.advance(play.seconds)
            camera.follow(yard.stage.position(yard.ball) ?? math.Vec3.ZERO, play.seconds)
            yard.stage.draw(camera, mut window.picture)
            window.show()
        }
        window.close()
    }
    0
}

priv fn new_yard() -> Yard {
    let stage = rubra.scene.Stage.new()
    let ground = rubra.physics.Shape.Box(math.Vec3.new(20.0, 0.5, 20.0))
    stage.add(rubra.physics.Body.fixed(ground, math.Vec3.new(0.0, -0.5, 0.0)))
    let ball = stage.add(rubra.physics.Body.loose(.Ball(0.5), math.Vec3.new(0.0, 4.0, 0.0), 300.0))
    Yard { stage, ball }
}
```

## What it can do

### Load what the game brings along

Each file is asked for by its name in one line, and read once, however often it is asked for.

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.core.Files, std.sys.Stdio -->
```blood
let assets = rubra.game.Assets.new()
let crate = assets.model(mut window.picture, "models/crate.glb")
let coin = assets.sound(mut window.mixer, "sounds/coin.wav")
let song = assets.music(mut window.mixer, "music/meadow.ogg")
let logo = assets.picture(mut window.sheet, "logo.png")
for problem in assets.problems { std.sys.Stdio.eprintln("${problem.file}: ${problem.why}") }
```

What is missing or damaged does not end the game. A grey crate of one metre stands in for a model, checks for a picture, silence for a sound, and the font of `rubra.draw2d` for a font. A model may be a GLB, an OBJ, or a glTF
with its numbers and pictures in files beside it.

### Notice that a file was saved again

So that a level that somebody works on in an editor for text is seen at once in the game that runs.

<!-- at hand: mut watch: rubra.game.Watch, reader: rubra.core.LevelReader, seconds: f32; needs: rubra.core.Files, std.sys.Stdio -->
```blood
watch.add("levels/harbour.toml")
// In every frame:
for file in watch.saved(seconds) {
    let level = reader.read(file) catch {
        // The last good one goes on.
        bad => {
            std.sys.Stdio.eprintln(bad.text())
            continue
        }
    }
    dbg(level.things.len())
}
```

### Stop time, and see where it goes

For whoever makes the game. A game that is given to others leaves these calls out.

<!-- at hand: mut developer: rubra.game.Developer, mut window: rubra.headless.Window, mut stage: rubra.scene.Stage, camera: rubra.camera.Camera; needs: std.sys.Clock -->
```blood
let seconds = developer.begin(window.input, window.seconds)
developer.part("rules")
stage.advance(seconds)
developer.part("picture")
stage.draw(camera, mut window.picture)
developer.end(mut window.sheet)
```

| Key | |
|---|---|
| F1 | Shows how long each part of the last 240 frames took, or hides it. The lines are where 120 and 60 frames a second would be missed |
| F2 | The game stands still, or goes on |
| F3 | One step of a sixtieth of a second |
| F4 | Half as fast, a quarter, a tenth, and as usual again |

`DeveloperKeys` takes other keys. `developer.average("rules")` gives the time of a part for a test.

## How it is meant

- **It knows no stage**, neither the one for 3D nor the flat one, so both kinds of games can have it.
- **The window stays with the package of the system.** `rubra.game` gets its input, sheet and picture, and knows no system. So the game is the same everywhere, and only `main` differs: under 20 lines for each
  system, when the rest is in a function of its own.
- **A game for a browser has to be divided like that**, as [a page has no loop](../web/README.md#how-it-is-meant). The example above keeps its loop, which is shorter, and stays on the Mac. From 6a on
  `rubra new` begins a game that is divided: a struct with all that it remembers, a function for one frame, and `main`.
- **`play.seconds` is the time for the game.** It is 0 while a menu is open and less in slow motion, so a game that uses it can be paused without another line.
- **`.Start` comes when a game begins**, the first time and after "Start again".
- **`play.pressed` keeps quiet while a menu is open.** Keys that were changed in the settings are in there already.
- **Volume, size of the text, full screen and keys** are saved as soon as they are changed, and there again the next time. What only the window can do, such as full screen, `main` hands on in one line.
- **Saved games** are packed by [`rubra.saves`](../saves/README.md). `rubra.core` gets a service for files, so that a test can keep them in memory.
- **Files of the game come by their name**, such as `"models/crate.glb"`, from the folder beside the program, the inside of an `.app` or the page of a browser. The game does not know which. A name
  that begins with `/`, or has `..` or `:` in it, is refused, so that a level from a stranger reaches nothing else.
- **What is missing does not end the game.** A grey crate, a checked picture or silence stands in, and the message has the name of the file and what was wrong with it. A game can ask for the reason, and stop.
- **What developers need** comes in 6c: single steps, slow motion and the graph of times. A game that is given away can leave it out.

**Needs, once complete:** [`rubra.core`](../core/README.md), [`rubra.input`](../input/README.md), [`rubra.saves`](../saves/README.md), [`rubra.audio`](../audio/README.md), [`rubra.draw`](../draw/README.md), [`rubra.draw2d`](../draw2d/README.md), [`rubra.model`](../model/README.md), [`rubra.ui`](../ui/README.md).

## What is missing

Everything. Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 6 | `sys.umbrella` |
