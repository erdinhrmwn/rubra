# rubra.input

> **Being built.** The page grows with the package.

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

## What it needs

[`rubra.core`](../core/README.md). Of Blood's own packages: `math`.

## What is missing

Each name is a line of [PARITY.md](../../PARITY.md), and is ticked at the end of its stage.

| Stage | |
|---:|---|
| 2 | `core.keys`, `core.mouse`, `core.gamepads`, `core.touch`, `core.gestures`, `core.text-input`, `game.actions` |
| 6 | `core.replays` |
