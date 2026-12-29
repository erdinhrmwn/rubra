# rubra.ui

> **Not built yet.** Its first stage is 6. The page follows [the outline for packages](../../docs/package-page.md), and grows with the package.

Menus that are ready to use, with pause, settings and keys, and the widgets of an editor.

**When to leave it out:** A score in a corner needs only the text of `rubra.draw2d`.

## Smallest example

A panel in the middle of the window, with a slider that makes sounds louder. "Done" ends it. It was compiled against a stand-in, and is marked as text until the package is there.

```text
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

## How it is meant

- **A game asks for its widgets in each frame**, and each says at once what the player did with it. Nothing has to be built, kept or taken away. `Ui` only remembers what is chosen, dragged or open.
- **The values stay with the game.** A slider changes the number that it is given.
- **Two with the same text in one panel** need a name of their own, or they would be taken for one. The game stops while it is written, and says which text it was.
- **What was meant for a widget does not reach the game.** `begin` takes it out of the input, so a click on "Done" is not also a shot.
- **Mouse, keys, gamepad and touch from the start**, and not added later: an arrow or the left stick goes to the nearest widget in that direction, and what is chosen has a ring around it.
- **Everything is made of a few numbers:** colours, sizes and room, in one struct. The three styles are three such structs, and a game can have a fourth. Text has a contrast of 4.5 to 1 at least in all three.
- **The ready menus are made with the same widgets**, so a game can do whatever they do.
- **The editor is made with them as well.** What it needs and games seldom do, such as trees and split panes, comes in 6b.

A program that reads the screen aloud cannot see these widgets, as they are only drawn. That is not planned, and it belongs into the limits of this page.

**Needs, once complete:** [`rubra.core`](../core/README.md), [`rubra.input`](../input/README.md), [`rubra.draw2d`](../draw2d/README.md).

## What is missing

Everything. Each name is a line of [PARITY.md](../../PARITY.md).

| Stage | |
|---:|---|
| 6 | `ui.basics`, `ui.looks`, `ui.layout`, `ui.text-boxes`, `ui.scrolling`, `ui.windows`, `ui.dropdowns`, `ui.tabs`, `ui.split-panes`, `ui.context-menus`, `ui.colour-picker`, `ui.long-lists`, `ui.outlines`, `ui.gamepad`, `ui.anchors`, `ui.languages`, `ui.for-everyone`, `game.menus`, `game.settings` |
