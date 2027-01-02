# Collect the Balls

Play it with `rubra play balls`.

Somebody runs over a meadow, up stairs and over a pit, and picks up all balls before the time is over. Three levels, each harder than the one before.

The game exists already, made without Rubra. Here it is made anew, with the same rules, so that both can be laid side by side. **Nothing is added to it**, however easy it would be: a proof that grows is never done.

## The rules

| | |
|---|---|
| Won | All balls are picked up. The next level opens |
| Lost | The time is over. Nothing goes on after that |
| Points | 100 for each ball. In a level that was won also 10 for each whole second that is left |
| A fall | Costs 3 seconds, and one goes on at the last place of rest that one came to. Before the first of them: where the level began |
| The record | How many levels are open, and the most points in each |

| Level | Time | Balls | What is new in it |
|---|---:|---:|---|
| The meadow | 45 s | 8 | running, stairs, crates to push, a jump onto a block |
| The towers | 75 s | 10 | a lift, and a ferry with a ball on it |
| Over the pit | 100 s | 12 | falling, places of rest, a bar that turns, a turntable, jumps from block to block |

## What one sees and hears

- **Above:** how many balls there are of how many, the clock with a bar below it, red in the last 10 seconds. On a window narrower than 600 points the clock goes into the corner.
- **For a moment:** the name of the level for 2.5 seconds, the keys for 9 seconds, and "3 seconds lost" after a fall.
- **Pages:** first menu, choosing a level with the locked ones shown, pause, settings with keys, and what comes after a level: next, again, levels.
- **Sounds:** a ball, higher with each one; feet when they come down, each a little different; jump, fall, the last seconds, won and lost. Music that is quieter behind a menu.
- **Camera:** follows, is turned by mouse or stick, and does not go into walls.

| | Keys | Gamepad |
|---|---|---|
| Run | W A S D or arrows | left stick |
| Jump | Space, or the right mouse button | lower button |
| Look around | drag with the left mouse button | right stick |
| Pause | Escape | Start |

## How it is divided

| File | |
|---|---|
| `rules.blood` | Balls, clock, falls, points and record. It knows no window, no sound and no menu, so that a test can play it |
| `balls.blood` | What is around the rules: levels one after the other, pages, sounds, and what is written over the picture. It knows no system |
| `main.blood` | The window of the Mac. Under 20 lines, as each system needs one of these |
| `rules_tests.blood` | Somebody who plays all three levels |
| `levels/*.toml` | In [the format of Rubra](../../docs/levels.md), with a prefab for the ball, the crate and the place of rest |
| `models/` | The hero and the crate |

What a level has to have is asked for once, when it is read: a thing `hero` that is a walker, at least one ball, and `seconds`. Without one of them the message says which, and in which file.

## Where to begin reading

1. [`levels/meadow.toml`](levels/meadow.toml) is the first level, in words that the game reads.
2. [`rules.blood`](rules.blood) is the game itself: `Round.new` starts a level and `Round.advance` lets it go on.
3. [`balls.blood`](balls.blood) puts levels, pages, sounds and words around the rules, and [`main.blood`](main.blood) gives it a window.

[`rules_tests.blood`](rules_tests.blood) shows how somebody made of code plays the levels.

## What it proves

Each part stands for lines of [PARITY.md](../../PARITY.md). When the game needs a detour around one of them, the package is changed and not the game.

| Part of the game | Lines |
|---|---|
| Three levels, with values of the game and things found by id, prefab or tag | `game.levels` |
| A ball that goes along with the ferry, and floats on it | `game.hanging` |
| Bodies, looks, a hero and time in one place | `game.stage` |
| The hero, the crate and the three levels, each by its name | `game.assets` |
| A level that is saved in an editor for text is seen at once in the game that runs | `game.reload` |
| The record is there again the next time, also after the program was stopped while it saved | `game.saves`, and the folder for data of `core.desktop` |
| Volume, size of the text, full screen and keys are there again as well | `game.settings` |
| All pages, by mouse, by keys alone and by gamepad alone | `game.menus`, `ui.basics`, `ui.looks`, `ui.layout`, `ui.windows`, `ui.gamepad` |
| The page for keys in a small window | `ui.scrolling` |
| `main.blood` | `sys.umbrella` |

**What it does not prove**, and what therefore needs another proof in 6a:

- `core.codes`, `better.simple` and `better.guide`, and from `core.desktop` the clipboard, files that are dropped, and links: all of that is for [Coins](../coins/README.md)
- `show.smallest`, and Breakout from `show.games`, which is also for `game.flat-stage`

## When it is done

- [x] A test plays each level to the end, beginning at once, after 1.3 and after 2.9 seconds, as lifts are elsewhere then. More than half of the time is left each time.
- [x] A test lets the time run out. After that nothing moves.
- [x] A test falls before and after a place of rest. Each fall costs 3 seconds, and ends where it should.
- [x] A test hears 5 to 7 feet in two seconds of running, and none in the air.
- [x] A test opens levels with a record, keeps the best, and makes sense of a record with nonsense in it.
- [x] A test takes `hero`, the balls or `seconds` out of a level, and reads the message.
- [ ] Somebody plays all three levels by hand, once with keys and mouse and once with a gamepad.
- [x] 120 frames a second in 2560 by 1440 dots on the M5, in each level, and memory that comes to rest in ten minutes. Measured on 30 December 2026 without a window: 0.8 ms for a frame at most in the middle, 2.0 ms the longest, and 41 MB from the first minute to the tenth.
- [x] No memory is asked for in a frame in which nothing new happens.
- [x] The program stays under 4.5 MB, without models and levels: 4.3 MB.
- [x] The code is shorter than before, with 553 lines. It was 554 lines without tests, levels and the page for browsers, counted with comments and empty lines.

The last one counts only when the lines are as [docs/style.md](../../docs/style.md) wants them. A game that is short because it is cramped proves nothing.

## In which order

Each step can be played or tested before the next one begins.

1. `rules.blood` with levels from files, and the tests that play them, without a window
2. The window: stage, camera, models, and what is written above
3. Pages, settings and the record
4. Sounds
5. Reading a level again while the game runs

In stage 7 the same game runs in a browser, without a change to `rules.blood` and `balls.blood`.
