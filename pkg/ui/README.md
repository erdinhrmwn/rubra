# rubra.ui

Menus and tools: panels, buttons, sliders, windows and lists that scroll, for mouse, keys, gamepad and fingers.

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

Two widgets with the same text in one panel need a name of their own, or they would be taken for one. Without it the program stops, and says which text it was:

<!-- at hand: mut ui: rubra.ui.Ui, worlds: Vec<str>, mut gone: u64 -->
```blood
for i in 0..worlds.len() {
    ui.begin_row([3.0, 1.0])
    ui.label(worlds[i])
    if ui.button("Delete", "delete $i") { gone = i }
    ui.end_row()
}
```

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
if input.is_clicking(.Left) && !ui.has_pointer() { shots += 1 }
```

What is held down on a widget can still be seen as held, so a game that shoots for as long as a button is down asks `has_pointer` first. One that looks around with the mouse shows the pointer again for a menu, with
`input.pointer_mode = .Shown`, as a held one clicks on nothing here.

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

## Limits

- Programs that read the screen aloud cannot see any of it, as it is only drawn. That is not planned.
- It works from a window of 320 by 240 points on. Text of twice the size still fits into that, but much has to be scrolled.
- One thing can pop up at a time, and none out of another.
- Only one finger is used by widgets at a time, and a list stops as soon as it is let go. Fingers were only tried in tests, as a Mac has no touch screen.
- Enter, Space, Escape, buttons of the mouse and fingers that are used by a widget are still seen as held down. What happened to them is taken out.
- An arrow that is held goes on as fast as the system repeats keys, and not at all where the player switched that off.
- A gamepad has to be told anew in each frame, with `Input.hold_pad`, as a window does.
- More than some hundred widgets in one frame take longer than they should, as each looks whether its name is taken.

## How fast it is

Not measured yet. A frame that goes on as before asks for no memory.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.input`](../input/README.md) and [`rubra.draw2d`](../draw2d/README.md), with [`rubra.shader`](../shader/README.md) below that. Of Blood's own packages: `math`.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md), and is ticked at the end of its stage.

| Stage | |
|---:|---|
| 6a | `ui.basics`, `ui.looks`, `ui.layout`, `ui.scrolling`, `ui.windows`, `ui.gamepad`: built, and ticked once the stage is checked |
| 6b | `ui.text-boxes`, `ui.dropdowns`, `ui.tabs`, `ui.split-panes`, `ui.context-menus`, `ui.colour-picker`, `ui.long-lists`, `ui.outlines`, `ui.anchors`, `ui.languages`, `ui.for-everyone` |
| 6 | `game.menus`, `game.settings` |

The last two are ready menus and pages for settings, made with these widgets in [`rubra.game`](../game/README.md).
