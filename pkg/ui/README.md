# rubra.ui

Menus and tools: panels, buttons, boxes to write in, windows, lists of any length and more, for mouse, keys, gamepad and fingers, in the language of the player.

**When to leave it out:** A score in a corner needs only the text of `rubra.draw2d`.

## Smallest example

A panel in the middle of the window, with a slider that makes sounds louder. "Done" ends it.

<!-- opens a window -->
```blood
namespace loudness

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("Loudness") else { return 1 }
        let ui = rubra.ui.Ui.new()
        let volume = 0.8f32
        while window.next_frame() {
            ui.begin(mut window.input, window.sheet, window.seconds)
            ui.panel(.Middle, 320.0)
            ui.label("Sound")
            if ui.slider("Volume", mut volume) { window.mixer.set_volume(.Effects, volume) }
            if ui.button("Done") { window.quit() }
            ui.end(mut window.sheet)
            window.show()
        }
        window.close()
    }
    0
}
```

## What it can do

A game asks for its widgets in each frame, and each says at once what the player did with it. Nothing has to be built, kept or taken away: what is not asked for is not there. The values stay with the
game, and `Ui` only remembers what is chosen, dragged, open or scrolled. `end` draws everything on the sheet, on top of what is there.

### Ask for widgets

<!-- at hand: mut ui: rubra.ui.Ui, mut degrees: f32, mut players: i64, mut has_shadows: bool, loaded: f32 -->
```blood
ui.panel(.UpperLeft, 340.0)
ui.title("Settings")
ui.slider("Field of view", mut degrees, from: 60.0, to: 110.0, step: 5.0, shows: .Number(0))
ui.tip("A wide one shows more, and makes some people sick.")
ui.stepper("Players", mut players, from: 1, to: 4)
ui.checkbox("Shadows", mut has_shadows)
ui.line()
ui.progress(loaded, "Loading the forest")
ui.is_off = loaded < 1.0
if ui.button("Play") { ui.note("Here it begins.") }
```

`title`, `label` and `note` write a text, and `tip` explains the widget before it. What comes after `is_off` is seen, but does nothing. A panel lies at a place of the window, or wherever `at` says. It is as
high as what is in it, and scrolls when the window is too small for that. Long text wraps.

Two widgets with the same text in one panel need a name of their own, which nobody sees. Without it they still work, but a red line at the upper edge says which text it was, as they would change places when one of them goes:

<!-- at hand: mut ui: rubra.ui.Ui, worlds: Vec<str>, mut gone: u64 -->
```blood
for i in 0..worlds.len() {
    ui.begin_row([3.0, 1.0])
    ui.label(worlds[i])
    if ui.button("Delete", "delete $i") { gone = i }
    ui.end_row()
}
```

The same red line tells of every other mistake in how widgets are asked for, such as a row that was not ended. It is there in every build, for five seconds after the last time, and nothing stops because of it. `ui.problem` is the
sentence, and `ui.tell_problem` shows one of the game's own.

### Put things side by side

`begin_row` takes the shares of its columns, and begins a new line after as many widgets, so nine buttons with `[1.0, 1.0, 1.0]` make a square. Without shares everything stands in one line. `begin_column` puts
several things below each other into one place of a row, and `space` leaves some room.

<!-- at hand: mut ui: rubra.ui.Ui, mut sheet: rubra.draw2d.Sheet, picture: rubra.draw2d.ImageId -->
```blood
ui.begin_row([1.0, 2.0])
let map = ui.room("map", 90.0)
ui.begin_column()
ui.label("The old forest")
let does_travel = ui.button("Travel")
ui.end_column()
ui.end_row()
ui.end(mut sheet)
if map is .Some(area) { sheet.picture(picture, area) }
```

`room` keeps a place for something that the game draws itself, after `end`.

### Scroll

<!-- at hand: mut ui: rubra.ui.Ui, names: Vec<str>, mut chosen: u64 -->
```blood
ui.begin_scroll("names", 200.0)
for i in 0..names.len() {
    if ui.button(names[i], "name $i") { chosen = i }
}
ui.end_scroll()
```

The wheel, a finger, the bar at the side, and Page Up and Page Down move it. What is chosen with arrows comes into view by itself, and a text without any widgets scrolls with the arrows.

### Show very many rows

A list only asks for the rows that are seen, so a million of them cost as much as twenty. An `entry` is a line to choose, and `outline_row` one of a tree, whose arrow opens it. What lies below is asked for only when it is
open.

<!-- at hand: mut ui: rubra.ui.Ui, names: Vec<str>, mut chosen: u64, mut has_trees: bool -->
```blood
let rows = ui.begin_list("names", 300.0, names.len())
for i in rows.first..rows.past {
    if ui.entry(names[i], i == chosen, "name $i") { chosen = i }
}
ui.end_list()

let nothing = false
if ui.outline_row("Trees", 0, mut has_trees) { chosen = 1 }
if has_trees && ui.outline_row("Oak", 1, mut nothing, is_leaf: true) { chosen = 2 }
```

### Let somebody write

<!-- at hand: mut ui: rubra.ui.Ui, mut name: str, mut letter: str, mut port: str, mut is_ready: bool -->
```blood
ui.text_box("Name", mut name, most: 20, hint: "How shall others call you?")
if ui.was_entered() { is_ready = true }
ui.text_box("Letter", mut letter, lines: 6)
ui.text_box("Port", mut port, only: .Whole)
```

- A click or Enter begins to write, and Enter, Escape, Tab or a click elsewhere ends it. With a gamepad the letters are chosen from a field.
- Shift marks, Option or Control goes by words, two clicks mark a word and three a line. Command or Control with A, C, X, V, Z and Y do what they do everywhere.
- Letters that are put together, as in Japanese, stand underlined at the cursor. `input.writing_at` says where that is, for the list of words of the system.
- `is_secret` shows dots, and lets nobody copy.

Only the window has the clipboard, so `main` hands it on:

<!-- at hand: mut ui: rubra.ui.Ui; needs: rubra.macos.Host -->
```blood
if ui.take_copied() is .Some(text) { let _ = rubra.macos.set_clipboard(text) }
if ui.wants_paste() { ui.paste(rubra.macos.clipboard() ?? "") }
```

### Choose one of many

<!-- at hand: mut ui: rubra.ui.Ui, mut shadows: u64, mut page: u64, mut coat: rubra.core.Colour -->
```blood
ui.tabs(["Picture", "Clothes"], mut page)
if page == 0 { ui.dropdown("Shadows", mut shadows, ["Off", "Soft", "Sharp"]) }
if page == 1 { ui.colour_picker("Coat", mut coat) }
```

The shoulders of a gamepad, or Control and Tab, go to the next tab from anywhere in the panel. Left and right change a dropdown without opening it. The colour picker has a field for the eye, sliders for keys, and the number, such as
`#ff8000`, which `colour_of` and `number_of` read and write.

### Ask a question over everything

As long as a window is asked for, nothing behind it can be used, and neither the pointer nor the arrows reach the game. Of several the last one is on top.

<!-- at hand: mut ui: rubra.ui.Ui, mut is_asking: bool, mut is_playing: bool -->
```blood
if is_asking {
    ui.window("Leave the game?", 300.0)
    ui.label("What was not saved is lost.")
    if ui.button("Leave") { is_playing = false }
    if ui.button("Stay") || ui.went_back() { is_asking = false }
}
```

A panel or a window goes on up to the next one. So ask for windows last.

### Let something pop up

<!-- at hand: mut ui: rubra.ui.Ui, mut is_hard: bool -->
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

It lies below the widget before it, or above where there is no room. A click beside it or Escape closes it, and does nothing else.

A menu for what is clicked with the right button belongs to the widget before it. It also opens with a finger that rests, with Shift and F10, and with the upper button of a gamepad. For something that the game draws itself, give
`open_popup` the place.

<!-- at hand: mut ui: rubra.ui.Ui, files: Vec<str>, mut gone: u64 -->
```blood
for i in 0..files.len() {
    let is_opened = ui.entry(files[i], false, "file $i")
    if ui.begin_menu(150.0) {
        if ui.entry("Delete") { gone = i }
        ui.end_popup()
    }
}
```

### Divide a panel in two

<!-- at hand: mut ui: rubra.ui.Ui, mut part: f32 -->
```blood
ui.begin_split("editor", mut part, high: 400.0)
ui.label("Things")
ui.next_pane()
ui.label("What can be set on them")
ui.end_split()
```

`part` is how much of the room the first pane has, and changes when the border is dragged. With `is_below: true` the second one lies below.

### Fit every screen

Panels hold on to the edge, the corner or the middle that they were given, whatever shape the window has. `fills_wide` and `fills_high` make one as long as the window. Say once in each frame what the system covers, and everything keeps
clear of that. `held_at` gives a place to what the game draws itself.

<!-- at hand: mut ui: rubra.ui.Ui, mut sheet: rubra.draw2d.Sheet, picture: rubra.draw2d.ImageId -->
```blood
ui.edges = rubra.ui.Edges { left: 44.0, right: 44.0, bottom: 21.0, corner: 40.0 }
ui.panel(.Lower, 100.0, fills_wide: true)
sheet.picture(picture, ui.held_at(.UpperRight, 160.0, 160.0))
```

### Speak the language of the player

A game writes its texts in English, and nothing else has to be done for them: widgets look each one up. Another language is a file such as `languages/de.txt`, with a line for each text:

```text
# German
language = Deutsch
Play = Spielen
{who} is waiting = {who} wartet
balls.one = 1 Ball
balls.other = {n} Bälle
```

<!-- at hand: mut ui: rubra.ui.Ui, name: str, left: u64; needs: rubra.core.Files, std.sys.Stdio -->
```blood
ui.texts.choose("de") catch { wrong => std.sys.Stdio.eprintln("${wrong.file}: ${wrong.why}") }
ui.label(ui.texts.fill("{who} is waiting", [("who", name.clone())]))
ui.label(ui.texts.count("balls", left))
ui.is_as_written = true
ui.label(name)
for text in ui.texts.missing { std.sys.Stdio.eprintln("not translated: $text") }
```

- The language can change at any time. Widgets stay the same ones, with whatever is chosen in them.
- **What is missing is shown in English,** and stands in `missing` once.
- `fill` and `count` put each value in as it is: a `{name}` within a value is never filled.
- **Plural forms** are those of each language: Russian has `one`, `few` and `many`, and Japanese only `other`. English ones stand in `languages/en.txt`, which is only needed for them.
- `number` writes 1234.5 as `1,234.5` or `1.234,5`. `languages()` lists what the game has files for.
- What comes from a player or a file is shown with `is_as_written`, or it might be taken for a text of the game.

### Let everybody play

<!-- at hand: mut ui: rubra.ui.Ui, mut subtitles: rubra.ui.Subtitles, mut sheet: rubra.draw2d.Sheet, health: f32, seconds: f32; needs: std.sys.Stdio -->
```blood
subtitles.say("Who goes there?", who: "Guard", from: .Some(1.2))
subtitles.say("A door creaks", is_sound: true, from: .Some(-2.0))
subtitles.show(mut ui, mut sheet, seconds)

let colours = rubra.ui.sign_colours(.GreenWeak)
sheet.bar(ui.held_at(.UpperLeft, 200.0, 16.0), health, rubra.draw2d.BarKind { colour: colours.good })
for problem in ui.looks.problems() { std.sys.Stdio.eprintln(problem) }
ui.has_less_movement = true
```

- **Subtitles** say who speaks, with an arrow to where it comes from: 0 is ahead, and above 0 to the right. Sounds stand in brackets.
- **`sign_colours`** has four colours for good, bad, careful and told, which each kind of sight can tell apart. `seen_by` shows what a colour looks like to somebody. Say everything with a sign or a word as well.
- **`problems`** tells what in looks of your own is hard to read.
- The page "Accessibility" of [`rubra.game`](../game/README.md) lets players choose all this.

### Play without a mouse

Nothing has to be done for it:

| | Keys | Gamepad |
|---|---|---|
| Go to the nearest widget there | arrows, W A S D | cross, left stick |
| Go on in order | Tab, and back with Shift | |
| Press | Enter, Space | lower button |
| Change a slider or a stepper | left and right | left and right |
| Go back | Escape | right button |
| Scroll | Page Up, Page Down, Home, End | right stick |

What is chosen has a ring around it as soon as keys or a gamepad are used, and goes on while something is held. `went_back` tells the panel or window on top that the player wants to leave it. When nobody asks,
the game gets that key. `choose` lets the keys begin at another widget than the first.

### Keep the game from doing it as well

`begin` takes out of the input what is meant for a widget: a click on a button is no shot, and with a menu open the arrows do not move the hero. Look at the input after `begin`, and what no widget wanted is there
as always. Buttons beside a game that is played with the keys leave these alone:

<!-- at hand: mut ui: rubra.ui.Ui, input: rubra.input.Input, mut sheet: rubra.draw2d.Sheet, mut shots: u64 -->
```blood
ui.panel(.LowerLeft, 200.0, has_keys: false)
let does_build = ui.button("Build")
ui.end(mut sheet)
if input.is_clicking(.Left) { shots += 1 }
```

What went down on a widget stays hidden until it is up, also when the menu is gone by then. A game that looks around with the mouse shows the pointer again for a menu, with `input.pointer_mode = .Shown`, as a held one
clicks on nothing here.

### Look different

<!-- at hand: mut ui: rubra.ui.Ui, title: rubra.draw2d.FontsId -->
```blood
ui.looks = rubra.ui.Looks {
    accent: rubra.core.Colour.GOLD
    round: 0.0
    title_fonts: title
    ..rubra.ui.Looks.LIGHT
}
ui.size = 1.5
assert rubra.ui.contrast(ui.looks.text, ui.looks.panel) >= 4.5
```

All colours, sizes and fonts are in one struct. `DARK`, `LIGHT` and `ARCADE` are ready, and text has a contrast of at least 4.5 to 1 in all three, also where it is switched off. `size` makes everything larger, for
players who want that.

### Draw something of your own on the same sheet

`end` draws the widgets at once. When something comes on the sheet afterwards that shall lie below them, end the frame with `end_unseen` and draw them with `draw`:

<!-- at hand: mut ui: rubra.ui.Ui, mut sheet: rubra.draw2d.Sheet, land: rubra.draw2d.Area -->
```blood
ui.end_unseen(sheet)
sheet.area(land, rubra.core.Colour.GREEN)
ui.draw(mut sheet)
```

## Limits

- Programs that read the screen aloud cannot see any of it, as it is only drawn. That is not planned.
- It works from a window of 320 by 240 points on. Text of twice the size still fits into that, but much has to be scrolled.
- One thing can pop up at a time, and none out of another. So a dropdown works in a panel and a window, and not in what popped up.
- A line of a list or a tree that is too long is cut off, as is what a dropdown shows.
- All rows of a list are equally high.
- A box to write in lays out its whole text in each frame. It is for letters and not for books.
- Panels do not change sides for languages that are written to the left. Their texts run as they should.
- No system tells its notches yet, so a game sets `edges` itself. The list of words of macOS does not follow `input.writing_at` yet.
- The font inside has no Japanese, Hebrew or Arabic letters. Give `looks.fonts` one that does.
- Only one finger is used by widgets at a time, and a list stops as soon as it is let go. Fingers were only tried in tests, as a Mac has no touch screen.
- A menu takes the input from its second frame on, as it looks at what was seen last.
- More than some hundred widgets in one frame take longer than they should, as each looks whether its name is taken.

## How fast it is

Not measured yet. A frame that goes on as before asks for no memory.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`ui.blood`](ui.blood): what a game holds, and a frame from its beginning to its end.
2. [`widgets.blood`](widgets.blood): the simple widgets, and how a game asks for one.
3. [`items.blood`](items.blood): what is kept of each widget from one frame to the next.
4. [`laying.blood`](laying.blood): where everything stands.
5. [`pointer.blood`](pointer.blood): what the mouse and fingers do to them.
6. [`drawing.blood`](drawing.blood): how they are drawn on the sheet.

The folders:

- [`writing/`](writing/): boxes of text and what is typed into them.
- [`languages/`](languages/): texts in other languages, and their plurals.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.input`](../input/README.md) and [`rubra.draw2d`](../draw2d/README.md), with [`rubra.shader`](../shader/README.md) below that. Of Blood's own packages: `math`.
