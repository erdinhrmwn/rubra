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

## Where to begin reading

1. [`land.blood`](land.blood) says how high the island is and what grows where, as plain numbers.
2. [`squares.blood`](squares.blood) puts trees, rocks, roads and coins into each square of it.
3. [`game.blood`](game.blood) is the game: `Island.new` sets it up and `Island.frame` is one step.
4. [`main.blood`](main.blood) opens the window, and [`measure.blood`](measure.blood) crosses the island without one.

## How it is measured

`rubra measure island` crosses it from end to end without a window, on a canvas of 1920 by 1200 dots, once running and three times driving. It counts every frame with its steps, laying out and waiting for the card, three times over, and then once more as a program that was just built, whose shaders Metal has not seen.

On 1 January 2027 on a MacBook with an M5, in the first three runs:

| | |
|---|---|
| Frames of a crossing longer than 16 ms | none, out of about 31,500 in each run |
| Median of a crossing | 1.4 to 2.0 ms |
| The worst frame of a crossing | 3.5 ms |
| The first picture | 12 to 16 ms |
| The worst frame while beginning, after that | 3.8 ms |
| Memory after each crossing | 107 to 123 MB, and it stays there |

In a program that was just built the first picture takes 234 ms, as Metal compiles the shaders then, those of the hero among them, and no later frame is over 16 ms. Before they were made together, a later frame also took 137 ms.

The frames are not paced to 60 a second, so the helper has less time for each square than in a game. Nobody was held where the world was not there yet.

## In a browser

`rubra serve island` shows it on a page. There is no second thread, so a square is made within a frame: in Chrome without a window, walking for 40 seconds, 3 of 2,400 frames came late, the latest after 83 ms.

## What is left out

The people are capsules, the shore has no sand, and nothing is heard. Far off, a level square is only seen when its things have no components of the game.
