# rubra.game

Everything that a game can use. How to use it is on [its page](../../pkg/game/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Choice

```blood
@derive(Copy, Eq)
pub enum Choice {
    /// Speech is written: `settings.has_subtitles`, which `show_subtitles` follows.
    Subtitles
    /// Sounds are written: `settings.has_sound_texts`.
    SoundTexts
    /// Colours for those who mix some up: `settings.sight`, for `rubra.ui.sign_colours`.
    Sight
    /// The picture shakes and sways less: `settings.has_less_movement`.
    LessMovement
}
```

Something on the page "Accessibility". List what the game has a use for in `Play.choices`.

## Play.let_switch

```blood
pub fn Play.let_switch<A: Copy + Eq>(mut play: Play<A>, act: A)
```

Lets players choose to press an act once in place of holding it, such as running or aiming. `Play.held`
follows that by itself.

```blood
play.let_switch(.Run)
```

## Play.show_subtitles

```blood
pub fn Play.show_subtitles<A>(mut play: Play<A>, mut sheet: rubra.draw2d.Sheet)
```

Draws what `play.subtitles` was told, as far as the player wants to read it. Do it in each frame, when
everything else is drawn. Time stands still for it while a menu is open.

```blood
play.subtitles.say("Who goes there?", who: "Guard", from: .Some(angle))
play.show_subtitles(mut window.sheet)
```

## Play.choose_language

```blood
pub fn Play.choose_language<A>(mut play: Play<A>, code: str) needs { rubra.core.Files }
```

Shows another language from now on, one of `play.languages`, and keeps that.

```blood
play.choose_language("de")
```

## Play.name_act

```blood
pub fn Play.name_act<A: Copy + Eq>(mut play: Play<A>, act: A, name: str)
```

Gives an act another name for the player than its own in the code. It is looked up in the language of the
player like all texts. An empty name takes it off the page for keys, so that it keeps its usual ones.

```blood
play.name_act(.Use, "Open and take")
```

## Play.called

```blood
pub fn Play.called<A: Copy + Eq>(play: Play<A>, input: rubra.input.Input, act: A) -> str
```

What to press for an act, as it is called on the device that was used last, such as for a hint.

## Assets

```blood
pub struct Assets {
    /// What could not be loaded, in the order in which it was asked for.
    pub problems: Vec<rubra.core.FileProblem>
}
```

What a game has loaded so far. Each file is read once, however often it is asked for.

```blood
let assets = rubra.game.Assets.new()
let crate = assets.model(mut window.picture, "models/crate.glb")
let coin = assets.sound(mut window.mixer, "sounds/coin.wav")
for problem in assets.problems { std.sys.Stdio.eprintln("${problem.file}: ${problem.why}") }
```

## Assets.new

```blood
pub fn Assets.new() -> Assets
```

Nothing is loaded yet.

## Assets.is_whole

```blood
pub fn Assets.is_whole(assets: Assets) -> bool
```

Whether everything that was asked for so far is there and whole.

## Assets.model

```blood
pub fn Assets.model(
    mut assets: Assets,
    mut picture: rubra.draw.Picture,
    name: str,
    simpler: [f32] = [],
) -> rubra.draw.ModelId needs { rubra.core.Files }
```

A model from a GLB, a glTF with the files beside it, or an OBJ. A grey crate of one metre stands in for
one that is missing.

`simpler` are parts of its triangles for versions that are shown from further away.

## Assets.read_model

```blood
pub fn Assets.read_model(
    mut assets: Assets,
    name: str,
) -> Option<rubra.model.Model> needs { rubra.core.Files }
```

What is in the file of a model, for its figure and movements. It is read each time. Nothing comes back
when it is missing or damaged, which is noted.

```blood
let hero = assets.read_model("models/hero.glb")
```

## Assets.texture

```blood
pub fn Assets.texture(
    mut assets: Assets,
    mut picture: rubra.draw.Picture,
    name: str,
) -> rubra.draw.ImageId needs { rubra.core.Files }
```

A picture that lies on something in 3D, from PNG, JPEG, WebP or KTX2. Checks stand in for one that is
missing.

## Assets.picture

```blood
pub fn Assets.picture(
    mut assets: Assets,
    mut sheet: rubra.draw2d.Sheet,
    name: str,
    look: rubra.draw2d.Look = rubra.draw2d.Look {},
) -> rubra.draw2d.ImageId needs { rubra.core.Files }
```

A flat picture, from PNG, JPEG or WebP. Checks stand in for one that is missing. A small one of a game
that was made ready is a part of a large picture, and works like any other.

## Assets.sound

```blood
pub fn Assets.sound(
    mut assets: Assets,
    mut mixer: rubra.audio.Mixer,
    name: str,
) -> rubra.audio.Sound needs { rubra.core.Files }
```

A sound, from WAV, FLAC, QOA, Ogg Vorbis or MP3. Silence stands in for one that is missing.

## Assets.music

```blood
pub fn Assets.music(
    mut assets: Assets,
    mut mixer: rubra.audio.Mixer,
    name: str,
) -> rubra.audio.Music needs { rubra.core.Files }
```

Music, which is read from its file while it plays. A moment of silence stands in for a piece that is
missing.

## Assets.font

```blood
pub fn Assets.font(
    mut assets: Assets,
    mut sheet: rubra.draw2d.Sheet,
    name: str,
) -> rubra.draw2d.FontsId needs { rubra.core.Files }
```

A font, from TrueType, a collection or CFF. The font of `rubra.draw2d` stands in for one that is missing.

## Assets.has

```blood
pub fn Assets.has(assets: Assets, name: str) -> bool
```

Whether something with this name is there already, so that asking for it costs no time. What stands in for
a missing one counts as well.

## Assets.forget

```blood
pub fn Assets.forget(mut assets: Assets, mut picture: rubra.draw.Picture, name: str) -> bool
```

Lets go of a model and of a picture for something in 3D with this name, such as those of a level that is
over. Their memory is free again, and asking for the name reads the file once more. Returns whether there
was one.

## Assets.receive

```blood
pub fn Assets.receive(
    mut assets: Assets,
    mut picture: rubra.draw.Picture,
    mut sheet: rubra.draw2d.Sheet,
    mut mixer: rubra.audio.Mixer,
    move made: Made,
)
```

Takes in what a helper has made of something that was wanted. From then on it is there by its name at
once.

```blood
if helper.take() is .Some(made) {
    assets.receive(mut window.picture, mut window.sheet, mut window.mixer, move made)
}
```

## Assets.text

```blood
pub fn Assets.text(mut assets: Assets, name: str) -> str needs { rubra.core.Files }
```

A text, such as a level or a table. It is read each time, and is empty when it is missing.

## DeveloperKeys

```blood
@derive(Copy)
pub struct DeveloperKeys {
    /// Shows the graph, or hides it.
    pub shows: rubra.input.Key = .F1
    /// Lets the game stand still, or go on.
    pub pauses: rubra.input.Key = .F2
    /// Goes on by one step, and stands still again.
    pub steps: rubra.input.Key = .F3
    /// Half as fast, a quarter, a tenth, and as fast as usual again.
    pub slows: rubra.input.Key = .F4
}
```

What each key does.

## Developer

```blood
pub struct Developer {
    pub keys: DeveloperKeys
    pub is_shown: bool
    pub is_paused: bool
    /// How fast the time of the game goes: 1 is as usual.
    pub speed: f32
}
```

What helps to make a game.

```blood
let developer = rubra.game.Developer.new()
// In every frame:
let seconds = developer.begin(window.input, window.seconds)
developer.part("rules")
game.advance(seconds)
developer.part("picture")
game.draw(mut window.picture)
developer.end(mut window.sheet)
```

## Developer.new

```blood
pub fn Developer.new(keys: DeveloperKeys = DeveloperKeys {}) -> Developer
```

The game goes on as usual, and nothing is shown until its key is pressed.

## Developer.begin

```blood
pub fn Developer.begin(mut developer: Developer, input: rubra.input.Input, seconds: f32) -> f32
```

Begins a frame. Returns how much time passes in the game: `seconds` as usual, less when it goes slowly,
and 0 while it stands still.

## Developer.part

```blood
pub fn Developer.part(mut developer: Developer, name: str) needs { std.sys.Clock }
```

From now on time counts for this part of the frame, until the next one or the end. The same name may come
more than once in a frame.

## Developer.average

```blood
pub fn Developer.average(developer: Developer, name: str) -> f32
```

How long a part took on average in the last frames, up to 240 of them, in thousandths of a second.

## Developer.end

```blood
pub fn Developer.end(mut developer: Developer, mut sheet: rubra.draw2d.Sheet) needs { std.sys.Clock }
```

Ends a frame, and writes the graph into the upper right corner when it is shown. Each column is a frame,
and its colours are the parts. The lines are where 120 and 60 frames a second would be missed.

## Levels

```blood
pub struct Levels {
    /// What is wrong with the levels that were saved last and cannot be used, for whoever works on them. It
    /// is empty again as soon as all are good. Until then the last good ones go on.
    pub problem: str
}
```

All levels of a game, each in its last good state.

```blood
let names = ["levels/meadow.toml", "levels/tower.toml"]
let levels = rubra.game.Levels.with_check(move reader, names, needs_hero)?
// In every frame:
if levels.saved(window.seconds).contains(number) { begin(levels.at(number)) }
sheet.label(levels.problem, .Lower, 18.0, rubra.core.Colour.RED)
```

## Levels.new

```blood
pub fn Levels.new(
    move reader: rubra.core.LevelReader,
    names: [str],
) -> Levels needs { rubra.core.Files } fails { rubra.core.BadLevel }
```

Reads all levels with these names, which are those of `LevelReader.read`. It fails with the mistakes of
all of them together.

## Levels.with_check

```blood
pub fn Levels.with_check(
    move reader: rubra.core.LevelReader,
    names: [str],
    check: fn(rubra.core.Level) -> Vec<rubra.core.Mistake>,
) -> Levels needs { rubra.core.Files } fails { rubra.core.BadLevel }
```

The same for a game that has something to say about its levels itself.

`check` says what else is wrong with a level for this game, such as that nobody plays in it. Mistakes from
`Level.mistake` have the line of what they are about, and an empty list says that it is good.

```blood
priv fn needs_hero(level: rubra.core.Level) -> Vec<rubra.core.Mistake> {
    if level.find("hero").is_some() { return [] }
    [level.mistake("thing.hero", "a level needs a hero")]
}
```

## Levels.len

```blood
pub fn Levels.len(levels: Levels) -> u64
```

How many levels there are.

## Levels.at

```blood
pub fn Levels.at(levels: Levels, number: u64) -> view rubra.core.Level from { levels }
```

The level with this number, in the order of the names, as it was when it was last good.

## Levels.saved

```blood
pub fn Levels.saved(mut levels: Levels, seconds: f32) -> Vec<u64> needs { rubra.core.Files }
```

The numbers of the levels that were saved since the last call and are good. A game begins the one anew
that is played. Call it in every frame with the time of the window, as `Watch.saved`.

A level is read again when any of its files was saved, also one with prefabs, a square or a map from
Tiled.
As long as all are good and nothing is saved it asks for no memory.

## READY_TEXTS

```blood
pub const READY_TEXTS: [str; 36] = [
```

Every text of the ready pages, for whoever translates them. A file in `languages/` has a line for each,
with what is behind `=` in its own language. The acts of a game come to these, and `ui.texts.missing`
tells after a walk through all pages what is still not there.

## Page

```blood
@derive(Copy, Eq, Show)
pub enum Page { Playing, First, Paused, Settings, Keys, Accessibility, Own(u64) }
```

What is open. `Own` are pages of the game, with numbers that it gives them.

## Wish

```blood
@derive(Copy, Eq, Show)
pub enum Wish {
    Nothing
    /// The game begins, the first time or once more. Make everything as it is at the beginning.
    Start
    Quit
}
```

What the player wants from the game.

## Leads

```blood
@derive(Copy, Eq)
pub enum Leads {
    To(Page)
    /// `Play.was_chosen` says so for one frame, and the menu stays open.
    Tells(u64)
}
```

What happens when an entry of the game in a ready menu is pressed.

## Play

```blood
pub struct Play<A> {
    /// Stands above the first menu.
    pub title: str
    /// Seconds that went by for the game: 0 while a menu is open.
    pub seconds: f32
    /// What the player has set. It is kept as soon as it is another one, also when the game changes it.
    pub settings: Settings
    /// Which keys cause what. They are as the player wants them.
    pub controls: rubra.input.Controls<A>
    /// The widgets of the menus. Pages of the game are made with them, and `ui.looks` changes all pages.
    pub ui: rubra.ui.Ui
    /// What "Play" opens in the first menu. Another page than `Playing` is one of the game, such as to choose
    /// a level.
    pub plays: Page
    /// Whether there is a "Quit". A page in a browser cannot end itself. With
    /// `play.can_quit = rubra.macos.CAN_QUIT` it is there on a Mac, and not on the page of the same game.
    pub can_quit: bool
    /// Which volumes the player can set. A game without wind and water leaves `Surroundings` out.
    pub volumes: Vec<rubra.audio.Bus>
    /// What of the page "Accessibility" the game has a use for. It has none of these at the beginning, as a
    /// choice that changes nothing is worse than none.
    pub choices: Vec<Choice>
    /// Whether the game pauses by itself when its window goes to the back.
    pub pauses_in_back: bool
    /// The languages that the game has files for. With more than one the player can choose.
    pub languages: Vec<rubra.ui.Language>
    /// What is said and heard, for `show_subtitles`.
    pub subtitles: rubra.ui.Subtitles
    /// What went wrong with reading or keeping the settings, for the player. It stands on their page.
    pub problem: str
}
```

The menus of a game, its settings, and its keys. Keep one, and give it the input first in each frame.

```blood
match play.begin(mut window.input, mut window.sheet, window.seconds) {
    .Start => { level = first_level() }
    .Quit => { window.quit() }
    .Nothing => {}
}
level.advance(play.seconds)
```

## Play.new

```blood
pub fn Play.new<A: Copy + Eq + std.Show>(
    title: str,
    move controls: rubra.input.Controls<A>,
) -> Play<A> needs { rubra.core.Files }
```

Menus that begin with the first one, and the settings as they were the last time. `controls` have the
usual keys, to which the player can go back.

Every act that has a key stands on the page for keys, by its own name: `RunLeft` as "Run left".

```blood
let play = rubra.game.Play.new("Hop", move controls)
```

## Play.add_entry

```blood
pub fn Play.add_entry<A>(mut play: Play<A>, page: Page, text: str, leads: Leads)
requires page is .First | .Paused | .Settings
```

Adds an entry of the game to a ready menu: the first one, the pause or the settings.

```blood
play.add_entry(.Paused, "Levels", .To(.Own(LEVELS)))
play.add_entry(.Paused, "Save", .Tells(SAVE))
```

## Play.was_chosen

```blood
pub fn Play.was_chosen<A>(play: Play<A>, number: u64) -> bool
```

Whether an entry was pressed in this frame that tells this number.

## Play.page

```blood
pub fn Play.page<A>(play: Play<A>) -> Page
```

What is open now.

## Play.is_playing

```blood
pub fn Play.is_playing<A>(play: Play<A>) -> bool
```

Whether no menu is open, so that the game goes on. What the game writes over its picture, such as points,
would lie over a menu, so leave it out then.

## Play.open

```blood
pub fn Play.open<A>(mut play: Play<A>, page: Page)
```

Opens a page, or closes all with `.Playing`. From a page of the game, Escape leads back to the menu that
it was opened from. When it was opened while the game went on there is none, so ask `ui.went_back` when
Escape shall close it.

```blood
if level.is_won() { play.open(.Own(WON)) }
```

## Play.pause

```blood
pub fn Play.pause<A>(mut play: Play<A>)
```

Pauses the game, if no menu is open, such as when something outside of it wants the player.

## Play.go_back

```blood
pub fn Play.go_back<A>(mut play: Play<A>)
```

Goes back to the page before this one, or into the game when there is none.

## Play.begin

```blood
pub fn Play.begin<A: Copy + Eq>(
    mut play: Play<A>,
    mut input: rubra.input.Input,
    mut sheet: rubra.draw2d.Sheet,
    seconds: f32,
) -> Wish needs { rubra.core.Files }
```

Begins a frame: shows the menu that is open, takes out of the input what is meant for it, and says what
the player wants. Do it before the game looks at the input.

## Play.draw

```blood
pub fn Play.draw<A>(mut play: Play<A>, mut sheet: rubra.draw2d.Sheet)
```

Puts the menu above everything that the game has drawn on the sheet by now. Do it at the end of each
frame.

A flat game needs it, as its picture lies on the same sheet. In 3D the menu lies over the picture without
it, and under whatever the game writes on the sheet.

```blood
stage.draw(camera, mut window.sheet)
play.draw(mut window.sheet)
window.show()
```

## Play.shows

```blood
pub fn Play.shows<A>(play: Play<A>, number: u64) -> bool
```

Whether the game shall ask for the widgets of one of its pages now. End it with `end_page`.

```blood
if play.shows(LEVELS) {
    play.ui.window("Choose a level", 320.0)
    if play.ui.button("The meadow") { play.open(.Playing) }
    play.end_page(mut window.sheet)
}
```

## Play.end_page

```blood
pub fn Play.end_page<A>(mut play: Play<A>, mut sheet: rubra.draw2d.Sheet)
```

Ends a page of the game, and draws it. Escape goes back from it, if it was opened from another page.

## Play.pressed

```blood
pub fn Play.pressed<A: Copy + Eq>(play: Play<A>, input: rubra.input.Input, act: A) -> bool
```

Whether an act began since the last frame. It keeps quiet while a menu is open, as the others here do.

## Play.held

```blood
pub fn Play.held<A: Copy + Eq>(play: Play<A>, input: rubra.input.Input, act: A) -> bool
```

Whether an act is held, or switched on by a player who chose to press once in place of holding it.

## Play.released

```blood
pub fn Play.released<A: Copy + Eq>(play: Play<A>, input: rubra.input.Input, act: A) -> bool
```

Whether an act ended since the last frame.

## Play.way

```blood
pub fn Play.way<A: Copy + Eq>(
    play: Play<A>,
    input: rubra.input.Input,
    left: A,
    right: A,
    up: A,
    down: A,
) -> math.Vec2
```

Where four acts point together, and the left stick with them, no longer than 1. `y` is above 0 for up.

## SETTINGS

```blood
pub const SETTINGS: str = "settings"
```

The settings are kept under this name, beside the saves of the game.

## Settings

```blood
@derive(std.Json, Eq)
pub struct Settings {
    /// From 0 to 1: everything together, and its parts.
    pub volume: f32 = 1.0
    pub music: f32 = 1.0
    pub effects: f32 = 1.0
    pub surroundings: f32 = 1.0
    /// How many times as large as usual, from 1 to 2.
    pub text_size: f32 = 1.0
    pub is_full_screen: bool = false
    /// The language of the texts, such as "de", or nothing for English.
    pub language: str = ""
    /// Whether speech and sounds are written as well.
    pub has_subtitles: bool = true
    pub has_sound_texts: bool = false
    /// Which colours the player tells apart, for `rubra.ui.sign_colours`.
    pub sight: rubra.ui.Sight = .All
    /// Whether the picture shall shake and sway less. The game sees to that itself.
    pub has_less_movement: bool = false
    /// Acts that are switched on and off with one press each, and not held, by their names in the code.
    pub switched: Vec<str> = []
    /// Keys and buttons that the player has changed. It is empty as long as all are the usual ones.
    pub keys: Vec<ActKeys> = []
    /// Those for the pause.
    pub pause: Vec<str> = []
}
```

Volumes, size of the text, full screen and keys.

## ActKeys

```blood
@derive(std.Json, Eq)
pub struct ActKeys { pub act: str, pub keys: Vec<str> }
```

Keys and buttons of an act, by the names that `Source.name` of `rubra.input` gives them.

## Play.set_volumes

```blood
pub fn Play.set_volumes<A>(mut play: Play<A>, mut mixer: rubra.audio.Mixer)
```

Makes everything as loud as the player wants it. Do it in each frame: the mixer is only told what is new.

```blood
play.set_volumes(mut window.mixer)
```

## Play.wants_full_screen

```blood
pub fn Play.wants_full_screen<A>(mut play: Play<A>) -> Option<bool>
```

Whether the window shall fill the screen or no longer do so, once after each change. Only the window can
do that:

```blood
if play.wants_full_screen() is .Some(yes) { window.set_full_screen(yes) }
```

## Wanted

```blood
pub struct Wanted {
}
```

A file of the game that is to be read and unpacked. `rubra.core.with_helper` does it beside the game, and
`Assets.receive` takes in what came of it.

```blood
rubra.core.with_helper<rubra.game.Wanted, rubra.game.Made>({ mut helper =>
    helper.begin(rubra.game.Wanted.model("models/castle.glb", [0.4, 0.1]))
    // In every frame:
    if helper.take() is .Some(made) {
        assets.receive(mut window.picture, mut window.sheet, mut window.mixer, move made)
    }
})
```

## Made

```blood
pub struct Made {
    /// What was missing or damaged on the way.
    pub problems: Vec<rubra.core.FileProblem>
}
```

What came of something that was wanted.

## Wanted.model

```blood
pub fn Wanted.model(name: str, simpler: [f32] = []) -> Wanted
```

A model, as for `Assets.model`.

## Wanted.figure

```blood
pub fn Wanted.figure(name: str) -> Wanted
```

What is in the file of a model, as for `Assets.read_model`. `Made.model` has it.

## Wanted.texture

```blood
pub fn Wanted.texture(name: str) -> Wanted
```

A picture for something in 3D, as for `Assets.texture`.

## Wanted.picture

```blood
pub fn Wanted.picture(name: str, look: rubra.draw2d.Look = rubra.draw2d.Look {}) -> Wanted
```

A flat picture, as for `Assets.picture`.

## Wanted.sound

```blood
pub fn Wanted.sound(name: str) -> Wanted
```

A sound, as for `Assets.sound`.

## Wanted.music

```blood
pub fn Wanted.music(name: str) -> Wanted
```

Music, as for `Assets.music`.

## Wanted.font

```blood
pub fn Wanted.font(name: str) -> Wanted
```

A font, as for `Assets.font`.

## Made.name

```blood
pub fn Made.name(made: Made) -> str
```

The name of the file that was asked for.

## Made.model

```blood
pub fn Made.model(mut made: Made) -> Option<rubra.model.Model>
```

The model that `Wanted.figure` asked for, once.

## Watch

```blood
pub struct Watch {
}
```

Keeps an eye on files of the game.

```blood
let watch = rubra.game.Watch.new()
watch.add("levels/harbour.toml")
// In every frame:
for file in watch.saved(window.seconds) { begin_anew(file) }
```

## Watch.new

```blood
pub fn Watch.new() -> Watch
```

Watches nothing yet.

## Watch.add

```blood
pub fn Watch.add(mut watch: Watch, name: str) needs { rubra.core.Files }
```

Watches a file from now on. One that is not there yet is noticed when it comes.

## Watch.clear

```blood
pub fn Watch.clear(mut watch: Watch)
```

Watches nothing any more, such as before the next level.

## Watch.saved

```blood
pub fn Watch.saved(mut watch: Watch, seconds: f32) -> Vec<str> needs { rubra.core.Files }
```

The names of the files that were saved since the last call, each once. Call it in every frame with the
time of the window, also while the game stands still. It looks four times a second, and asks for no memory
as long as nothing was saved. A file that is gone is not told, as editors take one away for a moment while
they save it.
