# The island

Play it with `rubra play island`. It is the proof of stage 18: an island of 2 by 2 km that is walked and driven over without a loading screen.

Hills and woods, a shore with rocks, a road across and one around, and a village whose people go out to the fields in the morning, to the well at noon and home at night. Coins lie along the roads.

| | Keys |
|---|---|
| Walk or drive | W A S D or arrows |
| Look around | drag with the left button |
| Jump, or brake in the car | Space |
| Get into the car, or out of it | E |
| Change the weather | R |
| Leave | Escape |

The land, the woods, the roads and the coins are made from numbers, square by square, and the village is a level in [levels/village](levels/village). A day passes in ten minutes. The game is kept every ten seconds and when it is left:
which coins were taken, and what lies elsewhere. A part of the save that cannot be read is told on the screen and left as it is: the rest is played and saved.

## How it is measured

`rubra measure island` crosses it from end to end without a window, on a canvas of 1920 by 1200 dots, once running and three times driving. It counts every frame with its steps, laying out and waiting for the card, three times over.

On 31 December 2026 on a MacBook with an M5, in all three runs:

| | |
|---|---|
| Frames of a crossing longer than 16 ms | none, out of about 31,500 in each run |
| Median of a crossing | 1.4 to 2.0 ms |
| The worst frame of a crossing | 3.6 ms |
| The worst frame while beginning | 13.8 ms, but see below |
| Memory after each crossing | 106 to 123 MB, and it stays there |

A program that was just built can stutter once as it begins, before anybody moves: in one of three later runs, and in one of two fresh copies, two frames were late, the longest after 127 and 176 ms. Why is not known yet.

The frames are not paced to 60 a second, so the helper has less time for each square than in a game. Nobody was held where the world was not there yet.

## In a browser

`rubra serve island` shows it on a page. There is no second thread, so a square is made within a frame: in Chrome without a window, walking for 40 seconds, 3 of 2,400 frames came late, the latest after 83 ms.

## What is left out

The people are capsules, the shore has no sand, and nothing is heard. Far off, a level square is only seen when its things have no components of the game.
