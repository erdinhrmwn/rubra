# rubra.ui

Everything that a game can use. How to use it is on [its page](../../pkg/ui/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Edges

```blood
@derive(Copy, Eq)
pub struct Edges {
    pub left: f32 = 0.0
    pub top: f32 = 0.0
    pub right: f32 = 0.0
    pub bottom: f32 = 0.0
    /// The radius of the corners of the screen.
    pub corner: f32 = 0.0
}
```

What of a window is covered, in points from each side: a notch, a line at the lower edge, rounded corners.
The system knows it, and a television loses some of its edge as well.

## Ui.held_at

```blood
pub fn Ui.held_at(
    ui: Ui,
    spot: rubra.draw2d.Spot,
    wide: f32,
    high: f32,
    room: f32 = 12.0,
) -> rubra.draw2d.Area
```

An area of this size at a place of the window, for something that the game draws itself, such as a map in
a corner. It keeps clear of `ui.edges`, and `room` points away from them.

```blood
let map = ui.held_at(.UpperRight, 160.0, 160.0)
```

## ColourKind

```blood
pub struct ColourKind {
    /// Whether it also says how solid the colour is.
    pub has_solid: bool = false
    /// A name of its own, for two with the same text in one panel. Nobody sees it.
    pub name: str = ""
}
```

What a colour picker can be told.

## Ui.colour_picker

```blood
pub fn Ui.colour_picker(
    mut ui: Ui,
    text: str,
    mut colour: rubra.core.Colour,
    kind: ColourKind = ColourKind {},
) -> bool
```

Lets the player choose a colour. It changes `colour`, and says whether it did.

```blood
if ui.colour_picker("Coat", mut coat) { hero.paint(coat) }
```

## number_of

```blood
pub fn number_of(colour: rubra.core.Colour) -> str
```

A colour as others write it: `#ff8000`, with two more signs for one that is not quite solid.

## colour_of

```blood
pub fn colour_of(number: str) -> Option<rubra.core.Colour>
```

The colour of a number, with 3, 4, 6 or 8 signs and with # or without, or nothing when it is none.

## Ui.dropdown

```blood
pub fn Ui.dropdown(mut ui: Ui, text: str, mut chosen: u64, choices: [str], name: str = "") -> bool
```

A box that shows one of several texts, and all of them when it is pressed. It changes `chosen`, the place
in the list, and says whether it did. Left and right change it as well, without opening it.

```blood
if ui.dropdown("Shadows", mut shadows, ["Off", "Soft", "Sharp"]) { set_shadows(shadows) }
```

## OutlineKind

```blood
pub struct OutlineKind {
    /// Whether nothing can lie below it, so that it has no arrow.
    pub is_leaf: bool = false
    /// Whether it is what the player has chosen. It gets a mark at its side.
    pub is_chosen: bool = false
    /// A name of its own, for two with the same text in one panel. Nobody sees it.
    pub name: str = ""
}
```

How a line of a tree stands in it.

## Ui.entry

```blood
pub fn Ui.entry(mut ui: Ui, text: str, is_chosen: bool = false, name: str = "") -> bool
```

A line that can be pressed, such as one of a list. It says whether it was. What is chosen has a mark at
its side.

```blood
for i in 0..names.len() {
    if ui.entry(names[i], chosen == i, "name $i") { chosen = i }
}
```

## Ui.outline_row

```blood
pub fn Ui.outline_row(
    mut ui: Ui,
    text: str,
    depth: u64,
    mut is_open: bool,
    kind: OutlineKind = OutlineKind {},
) -> bool
```

A line of a tree, as deep as `depth` says. The arrow before it, or right and left, change `is_open`: ask
for what lies below only when it is `true`. It says whether the line itself was pressed.

```blood
if ui.outline_row("Trees", 0, mut is_open) { chosen = trees }
if is_open && ui.outline_row("Oak", 1, mut nothing, is_leaf: true) { chosen = oak }
```

## Texts

```blood
pub struct Texts {
    /// The language that is shown, such as "de" or "pt-BR". It is "en" at the beginning.
    pub language: str
    /// What a language lacks, each once.
    pub missing: Vec<str>
}
```

Texts by their English ones, or by names that the game gives them.

`ui.texts` is one, and widgets look their texts up by themselves. What is missing in a language is shown
in English, and told once in `missing`.

## Language

```blood
pub struct Language {
    /// Such as "de", which `Texts.choose` takes.
    pub code: str
    /// What it is called in itself, such as "Deutsch".
    pub name: str
}
```

A language that a game has a file for.

## Texts.new

```blood
pub fn Texts.new() -> Texts
```

Only English, as the game has written it.

## languages

```blood
pub fn languages() -> Vec<Language> needs { rubra.core.Files }
```

The languages that a game has files for, English always being the first, in the order of their codes.

## Texts.choose

```blood
pub fn Texts.choose(
    mut texts: Texts,
    code: str,
) needs { rubra.core.Files } fails { rubra.core.FileProblem }
```

Shows another language from now on, from the file `languages/CODE.txt`. Without one everything stays as it
was. `languages/en.txt` is only needed for texts that have names, and for plural forms.

```blood
ui.texts.choose("de")?
```

## Texts.set

```blood
pub fn Texts.set(mut texts: Texts, code: str, move own: Map<str, str>, move english: Map<str, str>)
```

The same with tables that a program has already, such as from a file of its own.

## Texts.fill

```blood
pub fn Texts.fill(mut texts: Texts, text: str, values: [(str, str)] = []) -> str
```

A text in the language of the player, with what stands in braces filled in. A `{name}` within a value
stays as it is, as a name that a player typed may have braces.

```blood
ui.label(ui.texts.fill("{who} is waiting", [("who", name.clone())]))
```

## Texts.count

```blood
pub fn Texts.count(mut texts: Texts, name: str, number: u64, values: [(str, str)] = []) -> str
```

A text that goes with a number, in the form that the language has for it: "1 ball", "2 balls". A file has
a line for each of its forms, such as `balls.one`. `{n}` in it becomes the number.

```blood
ui.label(ui.texts.count("balls", left))
```

## Texts.number

```blood
pub fn Texts.number(texts: Texts, value: f64, digits: u8 = 0) -> str
```

A number as the language writes it: 1234.5 is "1,234.5" in English, and "1.234,5" in German.

## Rows

```blood
@derive(Copy, Eq)
pub struct Rows { pub first: u64, pub past: u64 }
```

The rows of a list that have to be asked for: from `first` up to `past`, without that one.

## Ui.begin_list

```blood
pub fn Ui.begin_list(mut ui: Ui, name: str, high: f32, count: u64, row_high: f32 = 0.0) -> Rows
requires high > 0.0 && row_high >= 0.0
```

Begins a list of `count` rows, of which `high` points are seen. Ask for one thing for each row that comes
back, such as an `entry` or a row of widgets, and then for `end_list`. All rows are as high as `row_high`
says, or as an entry with one line. A list of a million rows costs as much as one of twenty.

```blood
let rows = ui.begin_list("names", 300.0, names.len())
for i in rows.first..rows.past {
    if ui.entry(names[i], i == chosen, "name $i") { chosen = i }
}
ui.end_list()
```

## Ui.end_list

```blood
pub fn Ui.end_list(mut ui: Ui)
```

Ends a list.

## Looks

```blood
@derive(Copy)
pub struct Looks {
    /// Behind everything in a panel, and the line around it.
    pub panel: rubra.core.Colour
    pub edge: rubra.core.Colour
    /// A button, with the pointer over it, and while it is pressed.
    pub control: rubra.core.Colour
    pub under_pointer: rubra.core.Colour
    pub pressed: rubra.core.Colour
    /// What is on, full, or slid so far, and signs on top of that.
    pub accent: rubra.core.Colour
    pub on_accent: rubra.core.Colour
    pub text: rubra.core.Colour
    /// Text that matters less or is switched off, and the edges of what is empty.
    pub faint: rubra.core.Colour
    /// Around what is chosen with keys or a gamepad.
    pub ring: rubra.core.Colour
    /// Small explanations beside a widget.
    pub tip: rubra.core.Colour
    pub on_tip: rubra.core.Colour
    /// Laid over everything behind a window.
    pub behind: rubra.core.Colour
    /// Points in one em of text, of titles, and of tips.
    pub text_size: f32 = 16.0
    pub title_size: f32 = 26.0
    pub tip_size: f32 = 14.0
    /// Points between the edge of a panel and what is in it, and between two widgets.
    pub room: f32 = 18.0
    pub gap: f32 = 10.0
    /// How high a button is with one line of text. A finger covers about 40.
    pub control_high: f32 = 38.0
    /// How thick lines around things are, and how round their corners.
    pub edge_thick: f32 = 1.0
    pub round: f32 = 7.0
    /// Fonts for text and for titles, from `Sheet.keep_fonts`.
    pub fonts: rubra.draw2d.FontsId = rubra.draw2d.PLAIN_FONTS
    pub title_fonts: rubra.draw2d.FontsId = rubra.draw2d.BOLD_FONTS
}
```

Colours, sizes in points, and fonts. Take a ready one and change what should be different:

```blood
ui.looks = rubra.ui.Looks { accent: rubra.core.Colour.GOLD, ..rubra.ui.Looks.DARK }

```
The colours are meant to be solid, as a game may have any colour behind a panel. Text has a contrast of at
least 4.5 to 1 in the ready ones, which `contrast` tells for others.

## Looks.DARK

```blood
pub const Looks.DARK: Looks = Looks {
```

Light text on dark blue grey. A `Ui` begins with it.

## Looks.LIGHT

```blood
pub const Looks.LIGHT: Looks = Looks {
```

Dark text on a light grey that does not dazzle.

## Looks.ARCADE

```blood
pub const Looks.ARCADE: Looks = Looks {
```

Square, with thick white lines on black, as on an old machine for coins.

## contrast

```blood
pub fn contrast(one: rubra.core.Colour, other: rubra.core.Colour) -> f32
```

How much two solid colours stand out from each other, from 1 for the same up to 21 for black and white.
Text needs 4.5, and lines and signs 3.

## Ui.begin_menu

```blood
pub fn Ui.begin_menu(mut ui: Ui, wide: f32) -> bool requires wide > 0.0
```

Begins the menu of the widget before it, if it is open. It opens with a right click there, with a finger
that rests, with Shift and F10, or with the upper button of a gamepad. End it with `end_popup`.

```blood
if ui.entry(files[i], false, "file $i") { open(i) }
if ui.begin_menu(150.0) {
    if ui.entry("Delete") { delete(i) }
    ui.end_popup()
}

```
It closes when something in it is pressed. For something that the game draws itself, open one with
`open_popup` and the place.

## Shows

```blood
@derive(Copy, Eq)
pub enum Shows {
    /// 0.5 is 50%, and 1.2 is 120%.
    Percent
    /// Its number, with so many digits behind the point.
    Number(u8)
    Nothing
}
```

What a slider writes at its right side.

## SliderKind

```blood
pub struct SliderKind {
    pub from: f32 = 0.0
    pub to: f32 = 1.0
    /// It only stops at every so many, counted from `from`. With 0 it stops anywhere.
    pub step: f32 = 0.0
    pub shows: Shows = .Percent
    /// A name of its own, for two with the same text in one panel. Nobody sees it.
    pub name: str = ""
}
```

How far a slider goes.

## StepperKind

```blood
pub struct StepperKind {
    pub from: i64 = 0
    pub to: i64 = 100
    pub step: i64 = 1
    /// A name of its own, for two with the same text in one panel. Nobody sees it.
    pub name: str = ""
}
```

How far a stepper goes, and how much each press changes.

## Ui.slider

```blood
pub fn Ui.slider(mut ui: Ui, text: str, mut value: f32, kind: SliderKind = SliderKind {}) -> bool
requires kind.to > kind.from && kind.step >= 0.0
```

A bar with a knob to drag. It changes `value`, and says whether it did. A value outside of its range stays
as it is until the player moves the knob.

```blood
if ui.slider("Volume", mut volume) { window.mixer.set_volume(.Effects, volume) }
ui.slider("Field of view", mut degrees, from: 60.0, to: 110.0, step: 5.0, shows: .Number(0))
```

## Ui.stepper

```blood
pub fn Ui.stepper(mut ui: Ui, text: str, mut value: i64, kind: StepperKind = StepperKind {}) -> bool
requires kind.to >= kind.from && kind.step > 0
```

A whole number with a button for less and one for more, which go on while they are held. It changes
`value`, and says whether it did.

```blood
ui.stepper("Players", mut players, from: 1, to: 4)
```

## PanelKind

```blood
pub struct PanelKind {
    /// A name of its own. Two panels at one place are told apart by which comes first, and one that is not
    /// always there needs a name, so that the other keeps what is chosen and scrolled.
    pub name: str = ""
    /// The upper left corner, in the place of the spot.
    pub at: Option<math.Vec2> = .None
    /// How high it is at least, in points.
    pub high: f32 = 0.0
    /// Whether arrows and gamepads go into it. Without that it is only for the pointer, such as buttons
    /// beside a game that is played with the keys.
    pub has_keys: bool = true
    /// Whether it is as wide or as high as the window lets it, such as a bar along the lower edge.
    pub fills_wide: bool = false
    pub fills_high: bool = false
}
```

What a panel can be told beyond its place and width.

## Ui.panel

```blood
pub fn Ui.panel(mut ui: Ui, spot: rubra.draw2d.Spot, wide: f32, kind: PanelKind = PanelKind {})
requires wide > 0.0
```

Begins a panel at a place of the window. Everything goes into it up to the next panel or window. It is as
high as what is in it, and scrolls when the window is too small for that.

```blood
ui.panel(.UpperLeft, 240.0, has_keys: false)
```

## Ui.window

```blood
pub fn Ui.window(mut ui: Ui, title: str, wide: f32, kind: PanelKind = PanelKind {}) requires wide > 0.0
```

Begins a window in the middle, over everything else. As long as a game asks for it, nothing behind it can
be used, and neither the pointer nor the arrows reach the game. Of several the last one is on top.

```blood
if is_asking {
    ui.window("Leave the game?", 300.0)
    if ui.button("Leave") { window.quit() }
    if ui.button("Stay") || ui.went_back() { is_asking = false }
}
```

## Ui.open_popup

```blood
pub fn Ui.open_popup(mut ui: Ui, name: str, at: Option<math.Vec2> = .None)
```

Opens what `begin_popup` with this name asks for in the same panel. Another one that is open closes. It
lies below the widget before it, or at a place of the window, such as where something of the game was
clicked.

## Ui.close_popup

```blood
pub fn Ui.close_popup(mut ui: Ui)
```

Closes what popped up, such as when something in it was chosen.

## Ui.begin_popup

```blood
pub fn Ui.begin_popup(mut ui: Ui, name: str, wide: f32) -> bool requires wide > 0.0
```

Begins something that pops up below the widget before it, if it is open. Then it has to be ended with
`end_popup`. It closes by itself when the player clicks beside it or goes back.

```blood
if ui.button("Difficulty") { ui.open_popup("levels") }
if ui.begin_popup("levels", 160.0) {
    if ui.button("Hard") {
        is_hard = true
        ui.close_popup()
    }
    ui.end_popup()
}
```

## Ui.end_popup

```blood
pub fn Ui.end_popup(mut ui: Ui)
```

Ends what popped up. What follows lies in the panel again.

## Ui.tell_problem

```blood
pub fn Ui.tell_problem(mut ui: Ui, problem: str)
```

Shows a sentence in a red line above everything for some seconds, in any build, for mistakes that whoever
makes the game should see. While one is there others wait for their turn.

```blood
ui.tell_problem("the level has no beginning")
```

## Ui.begin_row

```blood
pub fn Ui.begin_row(mut ui: Ui, shares: [f32] = [])
```

Begins a row: what comes next stands side by side, up to `end_row`. `shares` say how wide each column is
against the others. After as many widgets a new line begins, so nine buttons with three shares make a
square. Without shares all of them stand in one line and are equally wide.

```blood
ui.begin_row([2.0, 1.0])
ui.label("Name of the world")
if ui.button("Change") { is_naming = true }
ui.end_row()
```

## Ui.end_row

```blood
pub fn Ui.end_row(mut ui: Ui)
```

Ends a row.

## Ui.begin_column

```blood
pub fn Ui.begin_column(mut ui: Ui)
```

Begins a column: what comes next stands below each other, up to `end_column`. In a row it counts as one
thing.

## Ui.end_column

```blood
pub fn Ui.end_column(mut ui: Ui)
```

Ends a column.

## Ui.begin_scroll

```blood
pub fn Ui.begin_scroll(mut ui: Ui, name: str, high: f32) requires high > 0.0
```

Begins a part that scrolls when more is in it than fits into `high` points. The wheel, a finger, the bar
at its side, and keys move it, and what is chosen with keys comes into view by itself.

## Ui.end_scroll

```blood
pub fn Ui.end_scroll(mut ui: Ui)
```

Ends a part that scrolls.

## Ui.space

```blood
pub fn Ui.space(mut ui: Ui, high: f32) requires high >= 0.0
```

Leaves room, in points, on top of what is between two widgets anyway.

## Ui.room

```blood
pub fn Ui.room(mut ui: Ui, name: str, high: f32) -> Option<rubra.draw2d.Area> requires high > 0.0
```

Leaves room for something that the game draws itself, such as a map, and says where it lies. Draw it after
`end`, so that it is on top. There is nothing in the first frame, and nothing of what is scrolled away.
What is only seen in part belongs into the `cut` of the sheet.

```blood
let map = ui.room("map", 120.0)
ui.end(mut window.sheet)
if map is .Some(area) { window.sheet.picture(picture, area) }
```

## Sight

```blood
@derive(Copy, Eq, Show, std.Json)
pub enum Sight {
    All
    /// Red looks dark, and like green.
    RedWeak
    /// Green looks like red.
    GreenWeak
    /// Blue looks like green, and yellow like pink.
    BlueWeak
}
```

Which colours a player tells apart. One man in twelve and one woman in two hundred do not have all.

## SignColours

```blood
@derive(Copy, Eq)
pub struct SignColours {
    /// What helps, is a friend, or is done.
    pub good: rubra.core.Colour
    /// What harms or is an enemy.
    pub bad: rubra.core.Colour
    /// What needs a look.
    pub careful: rubra.core.Colour
    /// What is only told, such as a place to go to.
    pub told: rubra.core.Colour
}
```

Colours that mean something. Say it with a sign or a word as well: nothing should be told by its colour
alone.

## sign_colours

```blood
pub fn sign_colours(sight: Sight) -> SignColours
```

Four colours that this player can tell from each other.

```blood
let colours = rubra.ui.sign_colours(play.settings.sight)
sheet.bar(area, health, rubra.draw2d.BarKind { colour: colours.good })
```

## seen_by

```blood
pub fn seen_by(colour: rubra.core.Colour, sight: Sight) -> rubra.core.Colour
```

What a colour looks like to somebody, for whoever draws a game and wants to know whether two of them can
be told apart.

## Looks.problems

```blood
pub fn Looks.problems(looks: Looks) -> Vec<str>
```

What in these looks is hard to read or to see, one sentence for each, or nothing. Text needs a contrast of
4.5 to 1, and lines and signs need 3.

```blood
for problem in own_looks.problems() { std.sys.Stdio.eprintln(problem) }
```

## SplitKind

```blood
pub struct SplitKind {
    /// How high both are together, in points.
    pub high: f32 = 300.0
    /// Whether the second one lies below the first, and not beside it.
    pub is_below: bool = false
    /// No pane gets smaller than this, in points.
    pub least: f32 = 60.0
}
```

How two panes lie.

## Ui.begin_split

```blood
pub fn Ui.begin_split(mut ui: Ui, name: str, mut part: f32, kind: SplitKind = SplitKind {})
requires kind.high > 0.0 && kind.least >= 0.0
```

Begins the first of two panes. `part` is how much of the room it has, from 0 to 1, and changes when the
player drags the border. Each pane scrolls by itself.

```blood
ui.begin_split("editor", mut part, high: 400.0)
ui.label("Things")
ui.next_pane()
ui.label("What can be set on them")
ui.end_split()
```

## Ui.next_pane

```blood
pub fn Ui.next_pane(mut ui: Ui)
```

Goes on with the second pane.

## Ui.end_split

```blood
pub fn Ui.end_split(mut ui: Ui)
```

Ends the second pane.

## SaidBy

```blood
pub struct SaidBy {
    /// Who or what it is, such as "Guard". It stands before the text.
    pub who: str = ""
    /// Where it comes from as one looks, in radians: 0 is ahead, and above 0 to the right. An arrow shows it.
    pub from: Option<f32> = .None
    /// Whether it is a sound and no speech. It stands in brackets, such as [A door creaks].
    pub is_sound: bool = false
    /// How long it stays. With 0 that follows from how long it is.
    pub seconds: f32 = 0.0
}
```

How something is said or heard.

## Subtitles

```blood
pub struct Subtitles {
    /// Whether speech is shown, and whether sounds are. Players choose both.
    pub has_speech: bool
    pub has_sounds: bool
}
```

What is said and heard now. Keep one, tell it everything, and show it in each frame.

```blood
subtitles.say("Who goes there?", who: "Guard", from: .Some(angle))
subtitles.say("A door creaks", is_sound: true, from: .Some(angle))
// In every frame, when everything else is drawn:
subtitles.show(mut ui, mut window.sheet, play.seconds)
```

## Subtitles.new

```blood
pub fn Subtitles.new() -> Subtitles
```

Nothing is said yet. Both kinds are shown.

## Subtitles.say

```blood
pub fn Subtitles.say(mut subtitles: Subtitles, text: str, by: SaidBy = SaidBy {})
```

Something is said or heard. What is there already stays on, and only moves to where it comes from now.

## Subtitles.clear

```blood
pub fn Subtitles.clear(mut subtitles: Subtitles)
```

Forgets everything, such as when a level ends.

## Subtitles.show

```blood
pub fn Subtitles.show(
    mut subtitles: Subtitles,
    mut ui: Ui,
    mut sheet: rubra.draw2d.Sheet,
    seconds: f32,
) requires seconds >= 0.0
```

Lets time go by, and draws what is said at the lower edge, in the looks, the size and the language of
`ui`. The latest line is the lowest one.

## Ui.tabs

```blood
pub fn Ui.tabs(mut ui: Ui, names: [str], mut chosen: u64, name: str = "tabs") -> bool
requires !names.is_empty()
```

A row of tabs. It changes `chosen`, and says whether it did. Ask for what is on that page behind it.
Control and Tab, or the shoulders of a gamepad, go to the next one from anywhere in the panel.

```blood
ui.tabs(["Picture", "Sound", "Keys"], mut page)
if page == 0 { ui.slider("Brightness", mut brightness) }
```

## Ui

```blood
pub struct Ui {
    /// Colours, sizes and fonts. It may change at any time between two frames.
    pub looks: Looks
    /// Makes everything so many times as large, for players who want larger text.
    pub size: f32
    /// Whether widgets from here on are switched off: they are seen, but do nothing. Each panel begins with
    /// `false`.
    pub is_off: bool
    /// On which side texts from here on stand. Each panel begins with `.Left`.
    pub align: rubra.draw2d.TextAlign
    /// Whether texts from here on are shown as they are, and not looked up in `texts`, such as a name that a
    /// player chose. Each panel begins with `false`.
    pub is_as_written: bool
    /// Whether nothing shall blink or move by itself, for whoever that makes sick or takes the attention of.
    pub has_less_movement: bool
    /// What of the window is covered by the system, so that panels keep clear of it.
    pub edges: Edges
    /// What is written in the language of the player. Every text of a widget is looked up in it.
    pub texts: Texts

    /// What was wrong with how the game asked for its widgets, which stands in a red line at the upper edge
    /// for some seconds. Nothing stops because of it. See `tell_problem`.
    pub problem: str


}
```

Panels, buttons, sliders and more. Keep one, and ask it for everything anew in each frame.

```blood
ui.begin(mut window.input, window.sheet, window.seconds)
ui.panel(.Middle, 320.0)
if ui.button("Play") { is_playing = true }
ui.end(mut window.sheet)
```

## Ui.new

```blood
pub fn Ui.new(looks: Looks = Looks.DARK) -> Ui
```

Nothing is shown yet.

## Ui.begin

```blood
pub fn Ui.begin(mut ui: Ui, mut input: rubra.input.Input, sheet: rubra.draw2d.Sheet, seconds: f32)
requires ui.size > 0.0 && seconds >= 0.0
```

Begins a frame. What the player meant for a widget is taken out of `input` here, so do this before the
game looks at it. `seconds` is how long the last frame took.

## Ui.end

```blood
pub fn Ui.end(mut ui: Ui, mut sheet: rubra.draw2d.Sheet)
```

Ends the frame: gives everything its place, and draws it on top of what is on the sheet.

## Ui.draw

```blood
pub fn Ui.draw(mut ui: Ui, mut sheet: rubra.draw2d.Sheet)
```

Draws what `end_unseen` has given its place, on top of what is on the sheet by now.

## Ui.end_unseen

```blood
pub fn Ui.end_unseen(mut ui: Ui, sheet: rubra.draw2d.Sheet)
```

Ends the frame without drawing it, for a game that draws something on the same sheet first. Then it needs
`draw`.

## Ui.has_pointer

```blood
pub fn Ui.has_pointer(ui: Ui) -> bool
```

Whether the pointer or a finger is used by widgets now, or a window lies over the game. What they use is
taken out of the input, so a game only needs this to do something else meanwhile, such as hiding what it
shows under the pointer.

## Ui.has_keys

```blood
pub fn Ui.has_keys(ui: Ui) -> bool
```

Whether keys and gamepads move between widgets now. What they use is taken out of the input then.

## Ui.went_back

```blood
pub fn Ui.went_back(mut ui: Ui) -> bool
```

Whether the player wants to leave what is on top, with Escape or the right button of a gamepad. It
belongs to the panel or window that asks, and is only told to the topmost one. When nobody asks, the game
gets the key.

```blood
ui.window("Paused", 300.0)
if ui.went_back() { is_paused = false }
```

## Ui.is_under_pointer

```blood
pub fn Ui.is_under_pointer(ui: Ui) -> bool
```

Whether the pointer is over the widget that was asked for last, for a sound or a picture beside it.

## Ui.is_held

```blood
pub fn Ui.is_held(ui: Ui) -> bool
```

Whether the player holds the widget that was asked for last, such as a slider.

## Ui.shows_text

```blood
pub fn Ui.shows_text(ui: Ui, text: str) -> bool
```

Whether a text stands on some widget now, as the player reads it, for tests of a game that walk through
its menus. What is scrolled away counts as well.

```blood
assert ui.shows_text("Paused")
```

## Ui.is_anything_held

```blood
pub fn Ui.is_anything_held(ui: Ui) -> bool
```

Whether the player holds anything that changes something for as long as that: a knob, a button, an arrow.
A game saves its settings when that is over, and not in each frame of it.

## Ui.is_chosen

```blood
pub fn Ui.is_chosen(ui: Ui) -> bool
```

Whether keys or a gamepad are at the widget that was asked for last, so that it has the ring.

## Ui.choose

```blood
pub fn Ui.choose(mut ui: Ui) requires !ui.items.is_empty()
```

Lets keys and gamepads go on from the widget that was asked for last. Do this once, such as when a menu
opens whose second button is the usual one.

## Ui.label

```blood
pub fn Ui.label(mut ui: Ui, text: str)
```

Shows a text. It wraps where there is no more room.

## Ui.note

```blood
pub fn Ui.note(mut ui: Ui, text: str)
```

Shows a text that matters less, such as a hint.

## Ui.title

```blood
pub fn Ui.title(mut ui: Ui, text: str)
```

Shows a headline.

## Ui.line

```blood
pub fn Ui.line(mut ui: Ui)
```

Draws a thin line, to part what is above it from what is below.

## Ui.button

```blood
pub fn Ui.button(mut ui: Ui, text: str, name: str = "") -> bool
```

A button. It says whether it was pressed. Two with the same text in one panel need a `name` of their own,
which nobody sees.

```blood
for i in 0..worlds.len() {
    if ui.button("Delete", "delete $i") { delete(i) }
}
```

## Ui.checkbox

```blood
pub fn Ui.checkbox(mut ui: Ui, text: str, mut is_on: bool, name: str = "") -> bool
```

A box to tick. It changes `is_on`, and says whether it did.

## Ui.progress

```blood
pub fn Ui.progress(mut ui: Ui, part: f32, text: str = "")
```

Shows how far something is, from 0 to 1, with a text above it or none.

## Ui.tip

```blood
pub fn Ui.tip(mut ui: Ui, text: str)
```

Explains the widget before it. The text comes up when the pointer rests there, when a finger does, and
when it is chosen with keys for a moment.

```blood
ui.slider("Field of view", mut degrees, from: 60.0, to: 110.0)
ui.tip("A wide one shows more, and makes some people sick.")
```

## Only

```blood
@derive(Copy, Eq)
pub enum Only {
    Anything
    /// Digits, and a minus sign before them.
    Whole
    /// The same with one point, for which a comma works as well.
    Number
}
```

What may be written.

## TextKind

```blood
pub struct TextKind {
    /// So many lines are seen. With more than one, Enter begins a new line, and long lines wrap.
    pub lines: u64 = 1
    /// The most letters that fit in.
    pub most: u64 = 10_000
    pub only: Only = .Anything
    /// Stands in the box while it is empty.
    pub hint: str = ""
    /// Shows a dot for each letter, and lets nobody copy it.
    pub is_secret: bool = false
    /// A name of its own, for two with the same text in one panel. Nobody sees it.
    pub name: str = ""
}
```

How a box is written in.

## Ui.text_box

```blood
pub fn Ui.text_box(mut ui: Ui, text: str, mut value: str, kind: TextKind = TextKind {}) -> bool
requires kind.lines > 0 && kind.most > 0
```

A box to write in, with a text above it. It changes `value`, and says whether it did.

A click or Enter begins to write, and Enter, Escape, Tab or a click elsewhere ends it. With a gamepad the
letters are chosen from a field.

```blood
ui.text_box("Name", mut name, most: 20, hint: "How shall others call you?")
if ui.was_entered() { join(name) }
```

## Ui.was_entered

```blood
pub fn Ui.was_entered(ui: Ui) -> bool
```

Whether the player has just ended the box that was asked for last with Enter, such as to send what is in
it.

## Ui.is_writing

```blood
pub fn Ui.is_writing(ui: Ui) -> bool
```

Whether the player writes in a box now.

## Ui.write_here

```blood
pub fn Ui.write_here(mut ui: Ui) requires !ui.items.is_empty()
```

Begins to write in the box that was asked for last, such as when its window opens. Do it once.

## Ui.take_copied

```blood
pub fn Ui.take_copied(mut ui: Ui) -> Option<str>
```

What the player has copied or cut, once. Only the window can put it into the clipboard:

```blood
if ui.take_copied() is .Some(text) { let _ = rubra.macos.set_clipboard(text) }
```

## Ui.wants_paste

```blood
pub fn Ui.wants_paste(mut ui: Ui) -> bool
```

Whether the player wants to paste, once. Then give the text of the clipboard to `paste`:

```blood
if ui.wants_paste() { ui.paste(rubra.macos.clipboard() ?? "") }
```

## Ui.paste

```blood
pub fn Ui.paste(mut ui: Ui, text: str)
```

Writes a text where the cursor stands, as if the player had pasted it.
