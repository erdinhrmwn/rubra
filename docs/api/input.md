# rubra.input

Everything that a game can use. How to use it is on [its page](../../pkg/input/README.md).
Written by `rubra docs` from the comments in the code: change those, not this.

## Source

```blood
@derive(Copy, Eq)
pub enum Source { Key(Key), Click(MouseButton), Button(PadButton) }
```

Something that a player presses, for `Controls.bind`.

## Controls

```blood
pub struct Controls<A> { priv bound: Vec<(A, Source)> }
```

What each action is bound to. An action is a choice of the game's own, such as `enum Act { Jump, Fire }`.

## Controls.new

```blood
pub fn Controls.new<A>() -> Controls<A>
```

Nothing is bound yet.

## Controls.bind

```blood
pub fn Controls.bind<A: Copy + Eq>(mut controls: Controls<A>, action: A, source: Source)
```

Lets something cause an action. An action may have several, and one key may cause several actions.

## Controls.unbind

```blood
pub fn Controls.unbind<A: Copy + Eq>(mut controls: Controls<A>, action: A)
```

Takes everything away that causes an action, before a player chooses anew.

## Controls.replace

```blood
pub fn Controls.replace<A: Copy + Eq>(mut controls: Controls<A>, action: A, source: Source) -> Vec<A>
```

Gives an action what the player pressed on a page for this. It goes in the place of what the action had on
that kind of device, so that the key changes and the button of the gamepad stays. Whoever had it before
loses it, and is returned.

## Controls.sources

```blood
pub fn Controls.sources<A: Copy + Eq>(controls: Controls<A>, action: A) -> Vec<Source>
```

Everything that causes an action.

## Controls.actions

```blood
pub fn Controls.actions<A: Copy + Eq>(controls: Controls<A>) -> Vec<A>
```

Every action that something causes, each once, in the order in which they were first bound.

## Controls.held

```blood
pub fn Controls.held<A: Copy + Eq>(controls: Controls<A>, input: Input, action: A) -> bool
```

Whether an action is held down now.

## Controls.pressed

```blood
pub fn Controls.pressed<A: Copy + Eq>(controls: Controls<A>, input: Input, action: A) -> bool
```

Whether an action began since the last frame.

## Controls.released

```blood
pub fn Controls.released<A: Copy + Eq>(controls: Controls<A>, input: Input, action: A) -> bool
```

Whether an action ended since the last frame.

## Controls.way

```blood
pub fn Controls.way<A: Copy + Eq>(
    controls: Controls<A>,
    input: Input,
    left: A,
    right: A,
    up: A,
    down: A,
) -> math.Vec2
```

Where four actions point together, and the left stick of the first gamepad with them, no longer than 1.
`y` is above 0 for up.

## Controls.called

```blood
pub fn Controls.called<A: Copy + Eq>(controls: Controls<A>, input: Input, action: A) -> str
```

What to press for an action, as the player knows it: the key, or the button of the gamepad when that was
used last. Nothing when the action has none there.

## Input.source

```blood
pub fn Input.source(input: Input) -> Option<Source>
```

What the player presses in this frame, for a page on which keys are chosen.

## Source.name

```blood
pub fn Source.name(source: Source) -> str
```

A name that stays the same on every device, for settings that are kept as text: `source_named` finds the
source again.

## source_named

```blood
pub fn source_named(name: str) -> Option<Source>
```

The source with a name that `Source.name` gave.

## MouseButton

```blood
@derive(Copy, Eq)
pub enum MouseButton { Left, Right, Middle, Back, Forward }
```

A button of the mouse. `Back` and `Forward` are at the side.

## Pointer

```blood
@derive(Copy, Eq)
pub enum Pointer {
    Arrow
    Hand
    OpenHand
    ClosedHand
    Text
    Cross
    Forbidden
    LeftRight
    UpDown
    /// From the lower left to the upper right, and the other way.
    Rising
    Falling
}
```

What the pointer looks like.

## PointerMode

```blood
@derive(Copy, Eq)
pub enum PointerMode {
    Shown
    Hidden
    /// Hidden and held in place, so that a game can look around with the mouse without an end.
    Held
}
```

What becomes of the pointer while the window is used.

## PadButton

```blood
@derive(Copy, Eq)
pub enum PadButton {
    South
    East
    West
    North
    LeftShoulder
    RightShoulder
    LeftTrigger
    RightTrigger
    LeftStick
    RightStick
    Up
    Down
    Left
    Right
    Start
    Select
    Home
}
```

A button of a gamepad, by where it is and not by what stands on it: `South` is A on some and a cross on
others.

## PADS

```blood
pub const PADS: u64 = 4
```

So many gamepads can be used at once.

## FINGERS

```blood
pub const FINGERS: u64 = 10
```

So many fingers can be told apart.

## Pad

```blood
pub struct Pad {
    /// What its maker calls it.
    pub name: str
    /// Both sticks, from -1 to 1, with up above 0.
    pub left: math.Vec2
    pub right: math.Vec2
    /// How far both triggers are pulled, from 0 to 1.
    pub left_trigger: f32
    pub right_trigger: f32
}
```

A gamepad.

## Pad.is_down

```blood
pub fn Pad.is_down(pad: Pad, button: PadButton) -> bool
```

Whether a button is down now.

## Pad.was_pressed

```blood
pub fn Pad.was_pressed(pad: Pad, button: PadButton) -> bool
```

Whether a button went down since the last frame.

## Pad.was_released

```blood
pub fn Pad.was_released(pad: Pad, button: PadButton) -> bool
```

Whether a button was let go since the last frame.

## Rumble

```blood
@derive(Copy, Eq)
pub struct Rumble { pub left: f32 = 0.0, pub right: f32 = 0.0, pub seconds: f32 = 0.0 }
```

What a gamepad is told to do with its motors: how strongly, from 0 to 1, and for how many seconds. The
left one is heavy and slow, and the right one light and quick.

## Finger

```blood
@derive(Copy, Eq)
pub struct Finger {
    pub number: u64
    pub place: math.Vec2
    pub way: math.Vec2
}
```

A finger on the screen. It keeps its number until it is lifted.

## Composing

```blood
pub struct Composing {
    pub text: str
    /// Where the next letter goes, in bytes from the beginning.
    pub cursor: u64
}
```

Letters that are still being put together, as for Japanese or an accent. They are shown underlined where
the text goes, and are no text yet.

## Input.was_either_pressed

```blood
pub fn Input.was_either_pressed(input: Input, key: Key, button: PadButton) -> bool
```

Whether a key or a button of any gamepad went down since the last frame. A game whose players can choose
their keys asks `Controls` in place of this.

```blood
if window.input.was_either_pressed(.Space, .South) { jump() }
```

## Gesture

```blood
@derive(Copy, Eq)
pub enum Gesture {
    Tap(math.Vec2)
    DoubleTap(math.Vec2)
    /// A finger rested for half a second. It is told once.
    Hold(math.Vec2)
    /// A finger goes over the screen: where it is, and how far it went since the last frame.
    Drag { place: math.Vec2, way: math.Vec2 }
    /// Which way a quick finger went before it was lifted.
    Swipe(Side)
    /// Two fingers: how far apart they are and how they are turned, both against when they began.
    Pinch { middle: math.Vec2, size: f32, angle: f32 }
}
```

Something that fingers did.

## Side

```blood
@derive(Copy, Eq)
pub enum Side { Left, Right, Up, Down }
```

A direction on the screen.

## Gestures

```blood
pub struct Gestures {
}
```

Watches fingers. Keep one, and ask it once in each frame.

## Gestures.new

```blood
pub fn Gestures.new() -> Gestures
```

Watches from now on.

## Gestures.watch

```blood
pub fn Gestures.watch(mut gestures: Gestures, input: Input, seconds: f32) -> Option<Gesture>
```

What fingers did in this frame, if it means something.

## Input

```blood
pub struct Input {
    /// Where the pointer is, in points from the upper left of the window, and how far it went since the last
    /// frame. While the pointer is held only the second one changes.
    pub mouse: math.Vec2
    pub mouse_way: math.Vec2
    /// How far the wheel or two fingers went: `y` is above 0 when the page goes down.
    pub wheel: math.Vec2
    /// What was written since the last frame, in all languages.
    pub text: str
    /// Letters that are still being put together.
    pub composing: Option<Composing>
    /// What the pointer looks like and does. The game sets these.
    pub pointer: Pointer
    pub pointer_mode: PointerMode
    /// Whether `mouse_way` is what the mouse itself tells while the pointer is held, without what the system
    /// adds for fast moves. The game sets it.
    pub wants_raw_mouse: bool
    /// Whether the player writes, so that keys become letters. The game sets it while a field for text is
    /// open.
    pub is_writing: bool
    /// Where the player writes, for the list of words that a system shows beside letters that are being put
    /// together. A field for text sets it to the lower end of its cursor, in points like the mouse.
    pub writing_at: Option<math.Vec2>
    /// Whether the window went to the back since the last frame, so that everything was let go.
    pub was_left: bool
    /// Whether the player used a gamepad last, so that a hint shows its button and not a key.
    pub is_on_pad: bool
}
```

What the player does. The package for the system fills it before each frame. A test does it by hand, with
`press`, `move_mouse`, `type_text` and the like.

Nothing is lost between two frames: a key that was pressed and let go again in between counts as both.

## Input.new

```blood
pub fn Input.new() -> Input
```

Nothing is pressed.

## Input.is_down

```blood
pub fn Input.is_down(input: Input, key: Key) -> bool
```

Whether a key is down now.

## Input.was_pressed

```blood
pub fn Input.was_pressed(input: Input, key: Key) -> bool
```

Whether a key went down since the last frame. Holding it counts once.

## Input.was_released

```blood
pub fn Input.was_released(input: Input, key: Key) -> bool
```

Whether a key was let go since the last frame.

## Input.was_repeated

```blood
pub fn Input.was_repeated(
    input: Input,
    key: Key,
) -> bool
```

Whether a key was pressed, or is held for so long that it counts again, as when a list is gone through.

## Input.shift

```blood
pub fn Input.shift(input: Input) -> bool
```

Whether one of both Shift keys is down.

## Input.control

```blood
pub fn Input.control(input: Input) -> bool
```

Whether one of both Control keys is down.

## Input.alt

```blood
pub fn Input.alt(input: Input) -> bool
```

Whether one of both Alt keys is down, which are called Option on a Mac.

## Input.command

```blood
pub fn Input.command(input: Input) -> bool
```

Whether one of both Command keys is down, which are the Windows keys elsewhere.

## Input.shortcut

```blood
pub fn Input.shortcut(input: Input, key: Key, shift: bool = false) -> bool
```

Whether a shortcut such as Command and S was pressed, or Control and S where there is no Command key. With
`shift` it has to be held as well, and without it may not.

## Input.arrows

```blood
pub fn Input.arrows(input: Input) -> math.Vec2
```

Where the arrow keys, W A S D, the cross or the left stick of the first gamepad point, no longer than 1.
`y` is above 0 for up.

## Input.is_clicking

```blood
pub fn Input.is_clicking(input: Input, button: MouseButton) -> bool
```

Whether a button of the mouse is down now.

## Input.was_clicked

```blood
pub fn Input.was_clicked(input: Input, button: MouseButton) -> bool
```

Whether a button of the mouse went down since the last frame.

## Input.was_let_go

```blood
pub fn Input.was_let_go(input: Input, button: MouseButton) -> bool
```

Whether a button of the mouse was let go since the last frame.

## Input.pad

```blood
pub fn Input.pad(
    input: Input,
    number: u64,
) -> Option<Pad> requires number < PADS
```

A gamepad by its number, from 0 to 3, or nothing when none is there. It keeps its number while it is.

## Input.rumble

```blood
pub fn Input.rumble(mut input: Input, number: u64, how: Rumble) requires number < PADS
```

Shakes a gamepad. It stops by itself.

## Input.take_rumbles

```blood
pub fn Input.take_rumbles(mut input: Input) -> [Option<Rumble>; 4]
```

What gamepads were told since the last call, for the package that does it.

## Input.set_dead_zone

```blood
pub fn Input.set_dead_zone(mut input: Input, zone: f32) requires zone >= 0.0 && zone < 1.0
```

How far from the middle a stick has to be before it counts, from 0 to 1. It is 0.15 without this.

## Input.fingers

```blood
pub fn Input.fingers(input: Input) -> [Finger] from { input }
```

All fingers that touch the screen, in the order in which they came.

## Input.begin

```blood
pub fn Input.begin(mut input: Input)
```

Begins the next frame: what is held down stays, and all that only happened is forgotten.

## Input.let_go_all

```blood
pub fn Input.let_go_all(mut input: Input)
```

Lets go of everything, as when the window is no longer in front and nobody would tell that a key comes up.

## Input.press

```blood
pub fn Input.press(mut input: Input, key: Key)
```

A key goes down. When it is down already, it counts again as `was_repeated`.

## Input.release

```blood
pub fn Input.release(mut input: Input, key: Key)
```

A key comes up.

## Input.click

```blood
pub fn Input.click(mut input: Input, button: MouseButton)
```

A button of the mouse goes down.

## Input.unclick

```blood
pub fn Input.unclick(mut input: Input, button: MouseButton)
```

A button of the mouse comes up.

## Input.move_mouse

```blood
pub fn Input.move_mouse(mut input: Input, way: math.Vec2, place: Option<math.Vec2> = .None)
```

The mouse goes by so many points. `place` is where it is then, or nothing while the pointer is held.

## Input.scroll

```blood
pub fn Input.scroll(mut input: Input, way: math.Vec2)
```

The wheel turns.

## Input.type_text

```blood
pub fn Input.type_text(mut input: Input, text: str)
```

Something was written. Signs that are no letters, such as those of the arrow keys, are left out, and so is
what is longer than a frame can take.

## Input.compose

```blood
pub fn Input.compose(mut input: Input, text: str, cursor: u64)
```

Letters are being put together, or no longer are when `text` is empty.

## Input.set_pad

```blood
pub fn Input.set_pad(mut input: Input, number: u64, name: Option<str>) requires number < PADS
```

A gamepad comes, or goes when there is no name.

## Input.hold_pad

```blood
pub fn Input.hold_pad(
    mut input: Input,
    number: u64,
    buttons: [PadButton],
    left: math.Vec2,
    right: math.Vec2,
    left_trigger: f32 = 0.0,
    right_trigger: f32 = 0.0,
) requires number < PADS
```

What a gamepad does now: which buttons are down, both sticks and both triggers. Triggers count as
buttons as well, from half of the way on.

## Input.touch

```blood
pub fn Input.touch(mut input: Input, number: u64, place: math.Vec2)
```

A finger touches the screen, or moves on it.

## Input.lift

```blood
pub fn Input.lift(mut input: Input, number: u64)
```

A finger is lifted.

## KEYS

```blood
pub const KEYS: u64 = 82
```

How many keys there are.

## Key

```blood
@derive(Copy, Eq)
pub enum Key {
    A
    B
    C
    D
    E
    F
    G
    H
    I
    J
    K
    L
    M
    N
    O
    P
    Q
    R
    S
    T
    U
    V
    W
    X
    Y
    Z
    Digit0
    Digit1
    Digit2
    Digit3
    Digit4
    Digit5
    Digit6
    Digit7
    Digit8
    Digit9
    F1
    F2
    F3
    F4
    F5
    F6
    F7
    F8
    F9
    F10
    F11
    F12
    Space
    Enter
    Tab
    Escape
    Backspace
    Delete
    Insert
    Home
    End
    PageUp
    PageDown
    Up
    Down
    Left
    Right
    LeftShift
    RightShift
    LeftControl
    RightControl
    LeftAlt
    RightAlt
    LeftCommand
    RightCommand
    Minus
    Equals
    LeftBracket
    RightBracket
    Backslash
    Semicolon
    Apostrophe
    Grave
    Comma
    Period
    Slash
}
```

A key.

## Key.number

```blood
pub fn Key.number(key: Key) -> u64
```

The place of a key in lists of all keys.

## Key.name

```blood
pub fn Key.name(key: Key) -> str
```

What a player calls a key, such as "Left Shift".

## key_named

```blood
pub fn key_named(name: str) -> Option<Key>
```

The key with this name, for settings that were kept as text.

## REPLAY_VERSION

```blood
pub const REPLAY_VERSION: u64 = 1
```

The version of the bytes that this writes and reads.

## BadReplay

```blood
@derive(Eq, Show)
pub enum BadReplay {
    /// It is something else.
    NoReplay
    /// It is cut short or was changed, or what is in it does not fit. The text says what was noticed.
    Damaged(str)
    /// It is whole, but of this version, which another Rubra reads.
    OtherVersion(u64)
}
```

Why a recording cannot be played.

## BadReplay.text

```blood
pub fn BadReplay.text(why: BadReplay) -> str
```

The reason as the rest of a sentence, such as "it is damaged: its sum does not fit".

## Recorder

```blood
pub struct Recorder {
    /// A number for the dice of the game, as chance has to fall the same way again. The game takes it from
    /// `Replay.seed`.
    pub seed: u64
}
```

Writes down what the player does in each frame.

```blood
let recorder = rubra.input.Recorder.new()
// In each frame, before the game or a menu looks at the input:
recorder.record(input, seconds)
// Whenever it is wanted:
let bytes = recorder.finish()
```

## Recorder.new

```blood
pub fn Recorder.new(seed: u64 = 0) -> Recorder
```

Nothing is recorded yet.

## Recorder.record

```blood
pub fn Recorder.record(mut recorder: Recorder, input: Input, seconds: f32) -> bool
```

Adds a frame that takes `seconds`. Call it after the window has filled the input and before anybody looks
at it: what a menu takes out of it, the menu takes again when it is played. Returns whether there was
room, which there is for many hours.

## Recorder.frames

```blood
pub fn Recorder.frames(recorder: Recorder) -> u64
```

How many frames were recorded.

## Recorder.finish

```blood
pub fn Recorder.finish(recorder: Recorder) -> Vec<u8>
```

Everything so far as bytes, for a file or for `rubra.saves`. It can go on after that.

## Replay

```blood
pub struct Replay {
    /// What the recorder was given for the dice of the game.
    pub seed: u64
}
```

A recording that is played.

```blood
let replay = rubra.input.Replay.read(bytes)?
while replay.next(mut input) is .Some(seconds) { play_frame(mut game, mut input, seconds) }
```

## Replay.read

```blood
pub fn Replay.read(bytes: [u8]) -> Replay fails { BadReplay }
```

Reads what `Recorder.finish` made. All of it is looked through here, so nothing can go wrong while it is
played.

## Replay.next

```blood
pub fn Replay.next(mut replay: Replay, mut input: Input) -> Option<f32>
```

Puts the next frame into `input`, in place of whatever a window has put there, and returns how many
seconds it takes, or nothing when all have been played. What the game itself sets in an input stays, such
as how the pointer looks.

## Replay.frames

```blood
pub fn Replay.frames(replay: Replay) -> u64
```

How many frames it has, and how many of them were played.

## Replay.played

```blood
pub fn Replay.played(replay: Replay) -> u64
```

How many frames were played so far.

## Replay.is_over

```blood
pub fn Replay.is_over(replay: Replay) -> bool
```

Whether all frames were played.

## Replay.begin_again

```blood
pub fn Replay.begin_again(mut replay: Replay)
```

Goes back to the first frame.

## Input.take_key

```blood
pub fn Input.take_key(mut input: Input, key: Key)
```

Takes a key: it seems not to be held, and nothing happened to it.

```blood
if input.was_pressed(.Escape) {
    is_paused = true
    input.take_key(.Escape)
}
```

## Input.take_click

```blood
pub fn Input.take_click(mut input: Input, button: MouseButton)
```

Takes a button of the mouse. The way and the wheel can be set to nothing by hand.

## Input.take_finger

```blood
pub fn Input.take_finger(mut input: Input, number: u64)
```

Takes a finger, as if it did not touch the screen.

## Input.take_button

```blood
pub fn Input.take_button(mut input: Input, number: u64, button: PadButton) requires number < PADS
```

Takes a button of a gamepad.

## Input.take_stick

```blood
pub fn Input.take_stick(mut input: Input, number: u64, is_right: bool = false) requires number < PADS
```

Takes the left stick of a gamepad, or the right one, as if it stood in the middle.

## Input.take_all

```blood
pub fn Input.take_all(mut input: Input)
```

Takes everything, as if nobody touched anything: for a page that waits for whatever key comes.

## Controls.bind_ways

```blood
pub fn Controls.bind_ways<A: Copy + Eq>(mut controls: Controls<A>, left: A, right: A, up: A, down: A)
```

Binds the four ways of somebody who runs to W, A, S, D, to the arrows and to the cross of a gamepad. The
left stick goes with them anyway, see `Controls.way`.

```blood
controls.bind_ways(.Left, .Right, .Forward, .Back)
```
