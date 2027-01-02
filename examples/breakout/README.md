# Breakout

A ball flies up, breaks a brick and comes back, and a bat sends it up again. Five levels, each a file that can be drawn in an editor for text while the game runs.

The game is a test as well as a toy: with [Collect the Balls](../balls/README.md) it is `show.games`, and it stands for flat games. Run it with `rubra play breakout`, or build it with `blood build breakout.main -o breakout` and start
that with the variable `RUBRA_GAME=examples/breakout`.

## The rules

| | |
|---|---|
| Won | All bricks that break are broken. The next level opens |
| Lost | Three balls came down beside the bat. A level that was won gives one more, up to five |
| Points | What the level says for each brick, usually 10 to 80. They go on into the next level |
| The bat | Its middle sends the ball straight up, and its ends to the side, up to 60 degrees |
| Speed | The ball gets faster by 2% each time that it meets the bat, up to 13 metres a second. The next ball is as slow as the first |
| Tough bricks | Grey with a frame. They break with the second hit, and show cracks after the first |
| Steel | Blue with bolts. It never breaks, and is not needed to win |
| Remembered | The most points, and how many levels are open |

So that nobody waits for the ball for ever:

- It never flies flatter than 16 degrees.
- After six seconds without the bat or a brick that breaks, everything it meets turns it a little by chance.
- Steel that moves can press it against a wall. Then it is set free below.

| Level | What is new in it |
|---|---|
| The rainbow | five rows |
| The window | tough bricks, steel, and rooms that the ball gets lost in |
| The mill | a bar of steel that turns in the middle |
| The ferries | bricks and steel that go to and fro |
| The visitor | a picture out of bricks |

## Controls

| | Keys | Mouse | Gamepad | Finger |
|---|---|---|---|---|
| Move the bat | left and right, or A and D | wherever it points | left stick or cross | wherever it is |
| Send the ball off | Space | a click | lower button | a tap |
| Pause | Escape | | Start | |

Keys and buttons can be changed in the settings.

## Draw a level

A mark stands for the left half of a brick, as bricks are twice as wide as high and marks are square. Save the file, and the game begins the level anew with it:

```toml
[map.bricks]
at = [0.25, 0.75]
tile = 0.5
rows = '''
r.r.r.r.r.r.r.r.r.r.r.r.r.r.
......t...............t.....
b.b.b.b.b.b.b.b.b.b.b.b.b.b.
'''
```

Above that there is one line for each kind of brick, with its mark, colour and points. Copy a file in [`levels/`](levels) to a new name, and there is one more level, in the order of the names. When there is a mistake in it, the game says
which and in what line, and goes on with the last good one. The field is 14 metres wide, and bricks lie in its upper 6.5 metres.

## How it is divided

| File | |
|---|---|
| [`rules.blood`](rules.blood) | Ball, bat, bricks, points and lives on a stage of [`rubra.scene2d`](../../pkg/scene2d/README.md). It knows no window, no sound and no menu |
| [`breakout.blood`](breakout.blood) | Levels from files, controls, sounds, and what is remembered. It knows no system |
| [`pages.blood`](pages.blood) | Choosing a level, after a level, and after the last ball |
| [`seen.blood`](seen.blood) | Bricks painted by code, splinters, the trail, and what stands above the field |
| [`main.blood`](main.blood) | The window of the Mac |
| `rules_tests.blood`, `breakout_tests.blood` | Somebody who plays: by the rules alone, and in a window that nobody sees |

Read [`rules.blood`](rules.blood) first, where `new_field` builds a level and `go_on` is one step of the game. Then `frame` in [`breakout.blood`](breakout.blood), and last [`seen.blood`](seen.blood), which only draws.

**Bricks are things from prefabs, and not tiles.** Each has points, hits and a colour of its own, is found by its entity when the ball meets it, and may turn or go somewhere. All tiles of a map are one body, so a tile that breaks would make
the ground of the whole map anew, and the ball would not know which one it met.

**The menu lies over the field, on the same sheet.** So the field is drawn before `Play.begin` while a menu is open. While one plays it is drawn after everything else, as it is after the newest move of the mouse.

## What it proves

| Part of the game | Lines of [PARITY.md](../../PARITY.md) |
|---|---|
| A whole flat game with a beginning and an end | `show.games` |
| Bodies, looks, layers and time in one place, without a package for 3D in the rules | `game.flat-stage` |
| Five levels with values of the game, and mistakes with their line | `game.levels` |
| A level that is seen as soon as it is saved | `game.reload` |
| The first menu, the pause, settings and three pages of its own | `game.menus`, `game.settings`, `ui.basics`, `ui.looks`, `ui.layout`, `ui.windows`, `ui.gamepad` |
| Points and titles in any window, from a phone to a large display | `draw2d.sharp-text` |
| Points and open levels that are there again the next time | `game.saves` |

## When it is done

- [x] A test follows the ball and wins each level three times, with all its points.
- [x] A test plays ten minutes among steel, nine times with three speeds. The ball stays in the field, keeps its speed, and always comes back.
- [x] A test loses three balls, and nothing goes on after that.
- [x] A test goes through all pages with keys, wins with the mouse, and plays with a finger and a gamepad.
- [x] A test finds what was reached the next time, and makes sense of a save that is damaged.
- [x] A test saves a level while the game runs, first good, then with a mistake, and good again.
- [x] A frame in which nothing new happens asks for no memory.
- [ ] Somebody plays all levels by hand with a mouse, and one with keys and with a gamepad, and hears the sounds.
- [ ] Somebody draws a level in an editor beside the game.
- [ ] 120 frames a second in 2560 by 1440 dots on the M5.
