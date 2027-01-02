# rubra.game

Does what each game needs and no player notices until it is missing: a first menu, a pause, settings that are remembered, keys that can be changed, and files by their name.

**When to leave it out:** A game that puts its packages together by itself, or needs only one of them.

## Smallest example

A whole game with menus, a pause and settings: a ball that hops when Space is pressed.

<!-- opens a window -->
```blood
namespace hop

@derive(Copy, Eq, Show)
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
            if play.wants_full_screen() is .Some(yes) { window.set_full_screen(yes) }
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

### Have menus around a game

`Play` begins with the first menu. `begin` shows the page that is open, and says what the player wants from the game: `.Start` for the first time and after "Start again", and `.Quit`. Escape or Start on a gamepad open the pause.
Everything works with a mouse, with keys alone, with a gamepad alone and with a finger.

- **`play.seconds` is the time for the game.** It is 0 while a menu is open, so a game that uses it can be paused without another line.
- **While a ready menu is open, the input after `begin` is empty.** The key or button that closes it is hidden until it is up, so "Continue" with the lower button is no jump.
- **`play.pressed`, `held`, `released` and `way`** ask for acts by the keys that the player has chosen. `play.called` says what to press, for a hint.
- **What the game draws on the sheet lies over the menu**, as it comes later. End the frame with `play.draw(mut window.sheet)`, and the menu lies over everything. A flat game needs that line, as its whole picture is on the
  sheet. In 3D it is only for points and the like, which can also be left out unless `play.is_playing()`.

- **When the window goes to the back, the game pauses by itself,** unless it says `play.pauses_in_back = false`.

Two things only the window knows, in one line each. The loop of a game has them behind `begin`:

<!-- at hand: mut play: rubra.game.Play<u8>, mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
play.set_volumes(mut window.mixer)
if play.wants_full_screen() is .Some(yes) { window.set_full_screen(yes) }
```

### Put pages of your own among them

A page of the game has a number. `shows` says when its widgets are asked for, which are those of [`rubra.ui`](../ui/README.md).

<!-- at hand: mut play: rubra.game.Play<u8>, mut sheet: rubra.draw2d.Sheet, open_levels: u64, mut level: u64, is_won: bool -->
```blood
let levels: u64 = 1
let won: u64 = 2
if is_won && play.is_playing() { play.open(.Own(won)) }

if play.shows(levels) {
    play.ui.window("Choose a level", 320.0)
    for i in 1..=3u64 {
        // Those that are locked are seen, and cannot be pressed.
        play.ui.is_off = i > open_levels
        if play.ui.button("Level $i") {
            level = i
            play.open(.Playing)
        }
    }
    play.end_page(mut sheet)
}
if play.shows(won) {
    play.ui.window("All balls picked up", 320.0)
    if play.ui.button("Next") {
        level += 1
        play.open(.Playing)
    }
    if play.ui.button("Levels") { play.open(.Own(levels)) }
    play.end_page(mut sheet)
}
```

Escape leads back from a page to the menu that it was opened from. One that was opened while the game went on, as the second one here, has nothing behind it, and stays.

What leads to such a page is an entry in a ready menu. It can also tell the game something:

<!-- at hand: mut play: rubra.game.Play<u8>, mut saves: u64 -->
```blood
let (levels, save): (u64, u64) = (1, 2)
play.plays = .Own(levels)
play.add_entry(.Paused, "Levels", .To(.Own(levels)))
play.add_entry(.Paused, "Save", .Tells(save))
// In each frame, behind `begin`:
if play.was_chosen(save) { saves += 1 }
```

`play.plays` is what "Play" opens. With a page there, the game begins when that says `play.open(.Playing)`, and not with `.Start`.

### Let players change the keys

Each act that has a key gets a line on the page for keys, with the pause as the last one. It is called as in the code, `RunLeft` as "Run left". `play.name_act(.Use, "Open and take")` gives it another name, and an empty one takes it off the
page. A player chooses a line and presses whatever shall do it from now on: any key, a button of the mouse or of a gamepad.

- **It takes the place of what the act had on that kind of device.** So another key leaves the button of the gamepad as it is.
- **What is taken already changes places,** and the page says so: "E was used for Use, which has Space now." Nothing is left without a key.
- **Escape and Enter can be chosen as well.** Menus go on working with them, and the pause gets the old key of the act. Therefore no key means "no": who presses nothing for five seconds keeps the old one.
- **"Usual keys"** brings back what the game had bound when it called `Play.new`.

### Speak other languages

With a file in `languages/`, as [`rubra.ui`](../ui/README.md#speak-the-language-of-the-player) reads them, the page for settings gets a choice of languages. Everything on the pages is looked up in it: ready texts, acts, entries, and
whatever a page of the game says. `rubra.game.READY_TEXTS` lists the ready ones for whoever translates them.

### Let everybody play

A page "Accessibility" comes into the settings as soon as the game says what it has a use for:

<!-- at hand: mut play: rubra.game.Play<u8>, mut sheet: rubra.draw2d.Sheet, angle: f32 -->
```blood
let run: u8 = 2
play.choices = [.Subtitles, .SoundTexts, .Sight, .LessMovement]
play.let_switch(run)

// While the game goes on:
play.subtitles.say("Who goes there?", who: "Guard", from: .Some(angle))
play.show_subtitles(mut sheet)
let colours = rubra.ui.sign_colours(play.settings.sight)
let sway: f32 = if play.settings.has_less_movement { 0.0 } else { 1.0 }
```

`let_switch` lets players press an act once in place of holding it, such as running or aiming, and `play.held` follows that. The size of the text is among the settings of every game.

### Remember settings

Volume for everything, music, effects and surroundings, the size of the text, full screen, language, keys and what is on the page "Accessibility" are kept through `rubra.core.Files` as soon as they are changed, or when a slider is let go. `Play.new` has them again the
next time.

<!-- at hand: mut play: rubra.game.Play<u8> -->
```blood
play.volumes = [.All, .Music, .Effects]
play.ui.looks = rubra.ui.Looks.LIGHT
let is_loud = play.settings.volume > 0.5
play.settings.text_size = 1.2
```

What the game itself changes in `play.settings` is kept as well. Settings that are damaged or come from a newer version are replaced by the usual ones, nonsense in them is brought back into its range, and the page for settings says what
happened. The size of the text is that of all of `play.ui`, also on pages of the game.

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

### Have the files made ready

`rubra share` and `rubra serve` make the files of a game ready and take those: WAV and FLAC become QOA, the pictures inside of a model are packed for the card, and `.blend`, `.fbx` and `.stl` go through Blender and become `.glb`, which is the name that the game asks for. Sources are never changed. The ready files lie in `dist/ready/NAME`, and only what differs from the last time is made again. `rubra play` reads the sources, so that saving one is seen at once.

A file beside another, such as `wall.png.toml` for `wall.png`, says what else to do. Every word in it may be left out, and it is not shared.

| Word | For | What it says |
|---|---|---|
| `use = "surface"` | pictures | `"flat"`, `"surface"`, `"bumps"` or `"numbers"`. Without it a picture is flat, and one that a model names gets its use from the material. |
| `largest = 1024` | pictures and models | The most dots along the longer side. |
| `pack = false` | all | The file stays as it is. |
| `atlas = false` | pictures | It is not packed together with others. |
| `rate = 32000` | WAV and FLAC | Fewer samples in a second. |
| `only = "Collection"` | `.blend` | Only what is in that collection. |

Pictures for the card are BC7, which desktop computers and their browsers read; where a card does not, they are unpacked. ASTC comes with the telephones. Sharing Collect the Balls, `examples/balls`, makes 5 files ready, 0.4 MB before and after, as its models have no pictures; `examples/breakout` has only levels.

### Small pictures are packed when the game is shared

`rubra share` and `rubra serve` pack flat pictures of at most 256 by 256 dots into large ones, and `assets.picture` takes them from there, with no change to the game. A picture that repeats or mirrors, one that a tile map or a model names, and one with `atlas = false` in the file beside it (`hero.png.toml`) is read from its own file.

- Ask for the pictures with `assets.picture`. A file that a game reads itself is still there.
- Drawn at less than half of its size, a packed picture may show a little of its neighbour at the very edge. `atlas = false` keeps it apart.

### Load while the game goes on

The same by a helper on another thread, for a level that is entered without waiting. Each `Wanted` is one file, and `receive` takes in what came of it.

<!-- at hand: mut window: rubra.macos.Window, mut assets: rubra.game.Assets; needs: rubra.macos.Host, std.tasks.Tasks -->
```blood
rubra.core.with_helper<rubra.game.Wanted, rubra.game.Made>({ mut helper =>
    helper.begin(rubra.game.Wanted.model("models/castle.glb", [0.4, 0.1]))
    helper.begin(rubra.game.Wanted.music("music/castle.ogg"))
    while window.next_frame() {
        if helper.take() is .Some(made) {
            assets.receive(mut window.picture, mut window.sheet, mut window.mixer, move made)
        }
        if assets.has("models/castle.glb") {
            let castle = assets.model(mut window.picture, "models/castle.glb")
            window.picture.model(castle, rubra.core.Placing {})
        }
        window.show()
    }
})
```

Until `has` says yes, `Assets.model` would load the model itself and hold up the frame. `helper.waiting()` is how much is still to come, for a bar that fills up. `Wanted.figure` reads what `Assets.read_model` reads, and
`Made.model` has it.

### Keep the levels of a game, and see a change at once

`Levels` reads all levels when the game begins, with a `LevelReader` that knows their components. While the game runs it reads one again as soon as any of its files is saved, also one with prefabs.

<!-- at hand: mut sheet: rubra.draw2d.Sheet, seconds: f32, number: u64, begin: rubra.core.Level -> (); needs: rubra.core.Files -->
```blood
let names = ["levels/meadow.toml", "levels/tower.toml"]
let levels = rubra.game.Levels.new(rubra.core.LevelReader.new(), names) catch {
    rubra.core.BadLevel { .. } => return
}
begin(levels.at(number))

// In every frame:
if levels.saved(seconds).contains(number) { begin(levels.at(number)) }
sheet.label(levels.problem, .Lower, 18.0, rubra.core.Colour.RED)
```

A level that is saved with a mistake is not taken over: the last good one goes on, and `problem` says what is wrong until all are good again. `with_check` takes a function of the game as well, which says what
else a level has to have. An empty list means that nothing is missing:

```blood
priv fn needs_hero(level: rubra.core.Level) -> Vec<rubra.core.Mistake> {
    if level.find("hero").is_some() { return [] }
    [level.mistake("thing.hero", "a level needs a hero")]
}
```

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
    std.sys.Stdio.eprintln("${level.things.len()} things")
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

## Limits

- What lies on the sheet by itself, such as points and clocks, is not made larger with the text. Multiply its size by `play.settings.text_size`.
- When the player fills the screen with the button of the system, the box in the settings does not notice.
- Sticks cannot be given to an act, only buttons can. The Command keys stay with the system.
- A key that causes two acts on purpose is one for each: giving another one to the first leaves the second as it is.
- Two games with the same folder for data share their settings, which lie there as `settings`. That name is in `rubra.saves.names` too.
- Why something could not be read or written is told in English.
- An act without any key is on no page. Bind one first.
- Tried in tests and in pictures of the CPU, and not yet by hand in a window.

## How fast it is

Not measured yet. While a game is played, its menus ask for no memory.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`play.blood`](play.blood): the menus around a game.
2. [`pages.blood`](pages.blood): the ready pages of these menus.
3. [`assets.blood`](assets.blood): what a game loads, each by its name.
4. [`levels.blood`](levels.blood): levels that are read again while the game runs.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.input`](../input/README.md), [`rubra.ui`](../ui/README.md), [`rubra.saves`](../saves/README.md), [`rubra.audio`](../audio/README.md), [`rubra.draw`](../draw/README.md),
[`rubra.draw2d`](../draw2d/README.md) and [`rubra.model`](../model/README.md). Of Blood's own packages: `math`. It knows no stage, neither the one for 3D nor the flat one, and no system.
