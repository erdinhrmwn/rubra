# rubra.input

What the player does, on any device: keys, mouse, gamepads, fingers and text. A game asks for actions such as "jump" and not for keys, so that players can change them.

**When to leave it out:** Every game with a window has it. The package for its system fills it.

## Smallest example

Somebody jumps with a key that the game never names again. Here the key is pressed by hand, as in a test. It prints `jump with Space`.

```blood
namespace jumping

@derive(Copy, Eq)
priv enum Act { Jump }

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let controls: rubra.input.Controls<Act> = rubra.input.Controls.new()
    controls.bind(.Jump, .Key(.Space))
    controls.bind(.Jump, .Button(.South))

    let input = rubra.input.Input.new()
    input.press(.Space)
    if controls.pressed(input, .Jump) {
        std.sys.Stdio.write_out("jump with ${controls.called(input, .Jump)}\n")?
    }
}
```

## What it can do

### Bind actions to keys, and let players change them

A game asks for its own actions. One may have several sources, and what a player chooses instead takes that key away from whoever had it.

<!-- at hand: mut controls: rubra.input.Controls<u8>, input: rubra.input.Input -->
```blood
let jump: u8 = 1
controls.bind(jump, .Key(.Space))
controls.bind(jump, .Button(.South))
let hint = "Press ${controls.called(input, jump)}"
if input.source() is .Some(chosen) {
    // In the menu for keys: whatever is pressed next becomes the key.
    let lost_theirs = controls.replace(jump, chosen)
}
```

`actions` lists every action that has a key. `called` gives the name of what fits the device that was used last. `Source.name` and `source_named` turn a source into text and back, for a file with settings.

### Ask for a key or a button at once

A game that lets nobody change its keys needs no `Controls`. `was_either_pressed` asks for a key and for a button of any gamepad:

<!-- at hand: input: rubra.input.Input, mut jumps: u64 -->
```blood
if input.was_either_pressed(.Space, .South) { jumps += 1 }
```

### Walk with keys or a stick

`arrows` is a way from the arrow keys or WASD, and never longer than 1, so that nobody runs faster aslant. `Controls.way` makes the same of any four actions.

<!-- at hand: input: rubra.input.Input -->
```blood
let way = input.arrows()
let stick = if input.pad(0) is .Some(pad) { pad.left } else { math.Vec2.ZERO }
```

### Look around with the mouse

<!-- at hand: mut input: rubra.input.Input -->
```blood
input.pointer_mode = .Held
let turn = input.mouse_way.x * 0.003
if input.was_clicked(.Left) { input.pointer = .Cross }
```

`Held` hides the pointer and keeps it in place, so that the way never ends. `mouse_place` counts from the upper left in points.

For fast moves the system adds something to the way, as the player has set it for the desktop. A game that asks gets the way as the mouse tells it:

<!-- at hand: mut input: rubra.input.Input, mut camera: rubra.camera.Camera, dots_per_inch: f32, inches_around: f32 -->
```blood
input.wants_raw_mouse = true
camera.mouse_speed = std.f32.TAU / (dots_per_inch * inches_around)
```

`mouse_way` then counts in steps of the mouse and not in points. One with 800 dots for an inch tells 800 steps for each inch, whatever is set for the desktop. So `mouse_speed` of [`rubra.camera`](../camera/README.md) is
radians for a step then. Its usual 0.0033 turns once around in 1,900 steps, or 2.4 inches with that mouse. Put the number into the settings, as every mouse is another one. This only counts while the pointer is
`Held`, and a device that does not tell its own way goes on as usual.

### Shake a gamepad

<!-- at hand: mut input: rubra.input.Input -->
```blood
input.rumble(0, rubra.input.Rumble { left: 1.0, right: 0.4, seconds: 0.2 })
```

### Let somebody write

While `is_writing` is on, `text` has what was written in this frame, in any language, and `composing` what is still being put together, as in Japanese. `writing_at` tells the system where that is. The boxes of
[`rubra.ui`](../ui/README.md) do all of this.

<!-- at hand: mut input: rubra.input.Input, mut name: str -->
```blood
input.is_writing = true
name.push(input.text)
if input.was_pressed(.Enter) { input.is_writing = false }
```

### Understand fingers

<!-- at hand: mut gestures: rubra.input.Gestures, input: rubra.input.Input -->
```blood
match gestures.watch(input, 1.0 / 60.0) {
    .Some(.Tap(place)) => ()
    .Some(.Pinch { .. }) => ()
    _ => ()
}
```

The mouse works like a finger here.

### Keep something from everybody else

Whoever uses a key, such as a menu, can take it out of the input. For all who look later in the same frame it seems not to be touched:

<!-- at hand: mut input: rubra.input.Input, mut is_paused: bool -->
```blood
if input.was_pressed(.Escape) {
    is_paused = true
    input.take_key(.Escape)
}
```

`take_click`, `take_finger`, `take_button` and `take_stick` do the same for the other devices, and `take_all` for everything. The next frame knows again what is held, so take it again until it comes up. The widgets of
[`rubra.ui`](../ui/README.md) do all that by themselves.

### Press keys in a test

`press`, `release`, `click`, `move_mouse`, `scroll`, `type_text`, `set_pad`, `hold_pad`, `touch` and `lift` do what a player would do, and `begin` begins the next frame.

## Limits

82 keys, 5 buttons of a mouse, 4 gamepads and 10 fingers. Keys have the places of an American keyboard: `W` is the one above `S` on any other as well. Fingers were only tried in tests, as a Mac
has no touch screen.

## What it needs

[`rubra.core`](../core/README.md). Of Blood's own packages: `math`.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md), and is ticked at the end of its stage.

| Stage | |
|---:|---|
| 6 | `core.replays` |
