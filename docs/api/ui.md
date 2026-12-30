# rubra.ui

Everything that a game can use. How to use it is on [its page](../../pkg/ui/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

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
pub fn Ui.open_popup(mut ui: Ui, name: str)
```

Opens what `begin_popup` with this name asks for in the same panel. Another one that is open closes.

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
