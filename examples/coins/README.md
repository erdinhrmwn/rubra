# Coins

Play it with `rubra play coins`. The [guide](../../docs/guide/coins.md) makes a small one like it from an empty file.

Somebody walks over a meadow and picks up twelve coins as fast as they can. Then they send the meadow to a friend, who tries to be faster.

It is there for two things: to be **read**, as the first whole game that somebody sees, and to prove what [Collect the Balls](../balls/README.md) leaves open.

## The rules

- Twelve coins lie on a meadow of 30 by 30 metres, every third one on a stone that wants a jump. Their places come by chance from one number, so the same number always gives the same meadow.
- The clock begins with the first step, and ends with the last coin.
- Nobody can lose. Whoever is slow is only slow.
- The best time for each meadow is remembered, up to 100 meadows.

| | Keys | Gamepad |
|---|---|---|
| Walk, run, jump | W A S D or arrows, Shift, Space | left stick, further out to run, lower button |
| Look around | drag | right stick |
| The same meadow again | R | left button |
| Another meadow | N | upper button |
| Copy the code | C | |
| Take a code | V, or drop a file with one onto the window | |
| Open this page | L | |

## A meadow to send

A code is a short text such as `coins-…`. In it are the number of the meadow, the best time on it, and a sum that finds typing mistakes. Whoever takes it gets the same meadow, with "12.4 seconds to beat" above.

- It fits into a line of a chat: 40 letters and digits at most.
- It comes from a stranger. Whatever is no code, is damaged or too long is refused with a sentence, and the game goes on as it was.
- A time can be made up. The game says so nowhere, and gives nothing for it.

## Where to begin reading

Nearly all is in [`main.blood`](main.blood), from top to bottom: what is remembered between two frames, the loop of the window, how a meadow begins, one frame, and at the end the drawing. Begin with `main`, which says what is
called in which order. [`main_tests.blood`](main_tests.blood) plays it without a window.

## What it proves

| Part of the game | Lines of [PARITY.md](../../PARITY.md) |
|---|---|
| A code to send, and what is refused | `core.codes` |
| Copying and pasting, a file dropped onto the window, a link to this page | `core.desktop` |
| One file that can be read from top to bottom | `better.simple` |
| Each step of it on a page that somebody follows | `better.guide` |

`core.codes` also has zlib, zstd and SHA-256, which no game here needs. Their proof is that they give the bytes of the examples in their standards.

## When it is done

- [x] One file of at most 200 lines, without its tests. No level from a file and no model, only shapes, so that nothing has to be explained that is not in it.
- [x] A test walks to all twelve coins, for ten numbers, and none lies where nobody gets to.
- [x] A test makes a code, takes it, and has the same meadow and time. One with a letter changed is refused, for each letter.
- [x] A test takes 10,000 texts that are no codes, and the game goes on after each.
- [ ] Somebody who has never seen Rubra makes it with the guide alone, and says where they got stuck.
- [ ] A code is copied out of one window and pasted into another, by hand.
