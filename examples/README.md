# What can be made with Rubra

Whole programs, from a few lines to a small open world. Each shows something that the others do not, and says from which stage of the [roadmap](../ROADMAP.md) on it can be made.

**Only the first table is planned.** It stands in [PARITY.md](../PARITY.md), and those programs will be here. Everything below it is an idea to pick from: for a first game of one's own, or for a day on which
one wants to see whether a part of Rubra is any good.

No game is said to be possible before 6a, even when all of its parts are there: until then there are no menus, no levels and no saved games.

## Planned

| | What it is | From stage |
|---|---|---:|
| [The smallest ones](smallest) (done) | A picture without a window, a window, and physics alone, each on one page. Run one with `blood run smallest.window.main`. A game to begin from is written by `rubra new my_game`: `show.smallest` | 6a |
| [Collect the Balls](balls/README.md) (done) | Three levels against the clock, with lifts and a pit | 6a |
| [Coins](coins/README.md) (done) | Walk about and pick up coins, in one file, and send the meadow to a friend | 6a |
| [Breakout](breakout/README.md) | A flat game with sharp text, a bat and bricks: five levels that can be drawn in an editor for text while it runs | 6a |
| [Shooting range](range/README.md) (done) | Hit targets that pop up, for points and time, in first person, and watch the round again | 6c |
| [A tour](tour/README.md) (done) | One scene for each thing that Rubra can do, twenty-three in all: `show.features` | 8c |
| [The island](island/README.md) (done) | Walk and drive over 2 by 2 km, through day and night, without a loading screen: `better.large` | 18 |

## In which order to read them

Each needs a little more than the one before.

1. [The smallest ones](smallest): `picture`, `window`, `physics` and `flat`, each in one short file.
2. [Coins](coins/README.md): a whole game in one file.
3. [Collect the Balls](balls/README.md): the same kind of game with rules, levels and menus apart.
4. [Breakout](breakout/README.md): a flat game.
5. [Shooting range](range/README.md): first person, and a round that can be watched again.
6. [A tour](tour/README.md): one scene for each thing that Rubra can do. Read only those that you are after.
7. [The island](island/README.md): a large world that comes and goes around whoever walks.

## Flat games

| | What one does | What it shows | From stage |
|---|---|---|---:|
| **Rooftops** | Run and jump from roof to roof, slide down walls, and drop through awnings | `physics2d.characters`, `physics2d.one-way`, `draw2d.tiles`, `game.levels` | 6a |
| **Night shift** | Hold out for ten minutes while hundreds come from all sides | `game.columns`, `draw2d.sprites`, `draw2d.particles`, `core.neighbours` | 6a |
| **Three in a row** | Swap stones until three match, and watch the rest fall down | `core.springs`, `core.easing`, `draw2d.masks`, `ui.basics` | 6a |
| **Catapult** | Throw stones at a castle made of planks | `physics2d.solver`, `physics2d.joints`, `draw2d.camera` | 6a |
| **The pass** | Build towers beside a road before the next wave comes | `nav.flow`, `ui.context-menus`, `game.saves` | 9 |
| **Paper theatre** | Tell a short story with figures of paper, in the light of a lamp | `draw2d.bones`, `draw2d.lights`, `ui.languages` | 16 |

## Games in 3D

| | What one does | What it shows | From stage |
|---|---|---|---:|
| **Marble** | Roll a ball over narrow bridges without falling | `physics.surfaces`, `game.camera-walls`, `game.levels` | 6a |
| **Demolition** | Bring a tower down with three balls | `physics.solver`, `physics.sleep`, `draw.particles` | 6a |
| **Dust road** | Race against one's own best lap | `physics.vehicles`, `draw.terrain`, `core.replays` | 8 |
| **Puppets** | Throw puppets down stairs, and see how they land | `physics.ragdolls`, `physics.joints`, `draw.lamp-shadows` | 8 |
| **Market day** | Get through a crowd without bumping into anybody | `nav.mesh`, `nav.flocks`, `game.gait` | 9 |

## No games at all

| | What it does | What it shows | From stage |
|---|---|---|---:|
| **Bounce** | Prints how high a ball bounces, for a lesson in physics | `physics.bodies`, `core.steps` | 1 |
| **Turntable** | Turns a model from a file, and lets it walk | `model.gltf`, `model.movements`, `game.camera` | 3 |
| **Postcard** | Makes a picture of a scene without a window, for tests or a book | `draw.software`, `sys.offscreen` | 2 |
| **Sound box** | Makes sounds from waves with sliders, and writes them into a file | `audio.made`, `audio.effects`, `ui.basics` | 6a |
| **Look in here** | Shows whatever model is dropped onto the window | `core.desktop`, `model.gltf`, `ui.basics` | 6a |

## Where to begin

- **Today:** Bounce, Postcard and Turntable need only what is finished.
- **As a first game after 6a:** Marble. It has one figure that is only a ball, needs few models, and is fun with a single level.
- **As a first flat game:** Three in a row. It needs no physics and no levels, so all of the work goes into how it feels.
- **To put Rubra under strain:** Night shift for many things at once, and Demolition for stacks.

Whoever wants to sell a game later should finish a small one first. The island took until stage 18 for a good reason.

## When one of them is made

It gets a folder here with a page like [that of Collect the Balls](balls/README.md): the rules, what it proves, and when it is done. The rules know no window, so that a test can play them. When it needs a
detour around something in Rubra, that is worth more than the game: it goes into the notes for the next lines of PARITY.md.
