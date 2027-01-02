# Shooting range

Play it with `rubra play range`. It is the proof of stage 6c: in first person a weapon is held, shot and never goes through a wall, and a recording ends where the game did.

Somebody stands behind a counter in a yard, and boards come out from behind walls and plates for a moment. Hit as many as you can in a minute.

It is small on purpose: one yard, one weapon, no enemies. Everything that is seen is made of boxes, tubes and balls, and everything that is heard is made in the code, so it needs no files but its level.

## The rules

| | |
|---|---|
| Points | 50 for the white middle, 25 for the red ring around it, and 10 for the rest of the board |
| Targets | One comes out every half second to a second, by chance, and stays for 2 to 3 seconds. One that was hit is thrown back |
| The weapon | 8 shots, and 1.3 seconds to load it again. Pulling at an empty one loads it |
| The end | After 60 seconds. Missing costs nothing but time |
| What is remembered | The most points, and how fast the mouse turns |

| | Keys | Gamepad |
|---|---|---|
| Walk | W A S D or arrows | left stick |
| Look around | mouse | right stick |
| Shoot | left button | right trigger |
| Aim | hold the right button | left trigger |
| Load | R | the left one of the four buttons |
| Pause, and begin anew from there | Escape | Start |

Over the sights things look larger, the mouse turns slower by as much, and one walks slower. A shot goes where the crosshair is, also while the picture is kicked.

At the end "Watch again" plays the whole round again from its recording, with the same shots and the same points.

"Mouse" in the menu says how fast it turns, as every mouse is another one. In the settings, "Accessibility" turns the shaking off, writes where a target comes out, and lets one press once for aiming in place of holding the button.

## How it is divided

| File | |
|---|---|
| `rules.blood` | Targets, the weapon, clock and points. It knows no window, no sound and no menu, so that a test can play it |
| `seen.blood` | The weapon before the eye, its flash, holes, sparks, the crosshair and the points |
| `shapes.blood` | The weapon, the hands and the boards, as lists of boxes, tubes and balls |
| `sounds.blood` | What is heard, and what is written for it |
| `range.blood` | Menus, the recording, and the best score. It knows no system |
| `main.blood` | The window of the Mac |
| `levels/range.toml` | The yard, in [the format of Rubra](../../docs/levels.md). Saved while the game runs, the round begins anew in it |

Read [`rules.blood`](rules.blood) first, where `Round.new` sets up the yard and `Round.frame` is one step of a round. Then `Game.frame` in [`range.blood`](range.blood), and last [`seen.blood`](seen.blood), which only draws.

**What is recorded** are not the keys of the player but the orders that came of them: walk, look, shoot, aim, load, as an `Input` of the game's own. So it does not matter which keys somebody has chosen, which menu was open meanwhile, or how fast
their mouse is.

## What it proves

| Part of the game | Lines of [PARITY.md](../../PARITY.md) |
|---|---|
| The weapon, before every wall and in every corner | `draw.in-hand` |
| The kick of a shot, steps, and turning both off | `game.camera-shake` |
| Holes with the colour of what was hit | `draw.decals` |
| Looking around with the way that the mouse itself tells | `core.raw-mouse` |
| "Watch again" | `core.replays` |
| A hole that goes along with a crate or a board | `game.hanging` |

## When it is done

- [x] A test walks to each wall and into each corner. On a picture of the CPU as much of the weapon is seen there as in the open, to 3 in 100 dots.
- [x] A test shoots at places of a board that were worked out by hand, and gets the points for them.
- [x] A test plays a round without any sense, with frames of 4 to 40 ms and with pauses. Watched again with other frames, it ends with the same points and the same bits of the world.
- [x] A test begins in the first menu, plays, and has the best score again the next time.
- [x] No memory is asked for in a frame in which nothing new happens.
- [ ] Somebody plays it by hand, once with a mouse and once with a gamepad: aiming feels right, and nobody feels sick.
- [ ] 120 frames a second in 2560 by 1440 dots on the M5.
