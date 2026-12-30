# Guide

How to make a game with Rubra, page by page. What a single package can do stands on [its own page](../../ROADMAP.md#packages). Here is what takes several of them.

Pages without a link are not written yet. They come with the stage behind them.

| Page | After it one can | From stage |
|---|---|---:|
| [Begin](begin.md) | open a window, and change what is in it | 2 |
| [Vectors and turns](vectors.md) | say where something is, and where it goes | 1 |
| [When something is wrong](wrong.md) | look up a message, or what is seen on the screen | 3 |
| [Making assets](assets.md) | make a crate with its wood, and know the tool for everything else | 3 |
| [Trees, rocks and plants](plants.md) | plant a small wood | 3 |
| [Surfaces and skies](surfaces.md) | have grass, bricks and clouds, and pack them for the card | 3 |
| [Animals and monsters](creatures.md) | let a skeleton walk, and find a fox, a horse and a dragon | 3 |
| [Making sounds](making-sounds.md) | have clicks, coins and a song of one's own | 5 |
| [Voices](voices.md) | let somebody speak, with a mouth that moves | 5 |
| [A first game](coins.md) | make a small [Coins](../../examples/coins/README.md), from an empty file to the end | 6a |
| The stage | put bodies, looks and time together, and add things of one's own | 6a |
| Somebody to play | let a figure run, jump and be followed by the camera | 6a |
| Levels | move a crate without building the game again | 6a |
| Text and menus | write the score, and have a first menu, a pause and settings | 6a |
| Sounds | let the right one be heard at the right moment | 6a |
| Saving | close the game, and go on where one was | 6a |
| A flat game | make one in 2D, with tiles, sprites and sharp text | 6a |
| Playing in a test | let the computer win the game each time something was changed | 6a |
| Faster | find out what takes the time, and move thousands of things | 6a |
| Large levels | use prefabs, and split a level into files | 6b |
| In first person | hold something, aim and shoot | 6c |
| In a browser | put the same game on a page | 7 |
| Giving it away | make an `.app` that others can open | 13 |

## How a page is written

- **It begins with what one has at the end**, and shows it.
- **One game goes through it all.** "A first game" makes Coins, and most pages after it add one thing to that. "A flat game" and "In first person" begin anew, as they have to.
- **It explains why, and links to how.** What a function takes stands on the page of its package, and is not said again here.
- **It ends with something to try**, whose answer one sees on the screen.
- **At most 120 lines.** A longer one is two pages.
- **Every piece of Blood is compiled** by `rubra check`. What cannot work yet is not written yet.
- The files have names without numbers, as their order is in this table alone.

It is done when somebody who has never seen Rubra makes a small game with nothing but this guide. That has to be a person, and not a test.
