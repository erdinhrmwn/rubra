# A tour through Rubra

Play it with `rubra play tour`, or as a page with `rubra serve tour`. It is the proof of stage 8c: one program with a scene for each thing that Rubra can do.

| | Keys | Gamepad |
|---|---|---|
| The next scene, or the one before | right and left, or N and B | the shoulder buttons |
| Do something in it, such as throw a ball | Space | the lowest of the four buttons |
| Begin the scene anew | R | |
| Look around | drag with the left button | right stick |
| Leave | Escape | |

## The scenes

| Scene | What is seen | Lines of [PARITY.md](../../PARITY.md) |
|---|---|---|
| Stacks | A pyramid that stands, falls asleep, and is hit by a heavy ball. The last eight that were thrown stay | `physics.solver`, `physics.sleep` |
| Shapes | Balls, boxes, capsules, cylinders, ramps, stones and hammers in a heap | `physics.more-shapes`, `physics.hulls`, `physics.compounds` |
| Joints | A bridge on hinges, a mill with a motor, a weight on a spring, a pendulum | `physics.joints` |
| Falling down | Three people who are pushed down the stairs, each with limbs | `physics.ragdolls`, `physics.hit-shapes` |
| A car on land | A car, hills with trees, and holes that are dug behind it. The arrows drive, so N and B lead on | `physics.vehicles`, `draw.terrain`, `physics.terrain`, `draw.scatter` |
| Cloth and ropes | A flag in the wind, a blanket on a ball, and ropes | `physics.cloth` |
| Walking | Five people at five speeds, over stairs that their feet stand on | `game.gait`, `game.feet`, `draw.figures` |
| A crowd | Forty-eight who cross between blocks, each with a way of their own, and nobody in another | `nav.mesh`, `nav.path` |
| Lamps | Three lamps and a spot light that throw shadows in a dark hall | `draw.lights`, `draw.lamp-shadows` |
| Mirrors | A wet street at night, and a ball of chrome | `draw.reflections` |
| Materials | Paint, metal, clear coat and glow, from smooth to rough | `draw.materials` |
| Skies | A day, an evening, a night with northern lights, and a morning with fog | `draw.sky`, `draw.fog` |
| A wide land | Hills, woods that become one mesh far off, grass that gives way to who walks there, and shadows to a kilometre | `draw.far-groups`, `draw.grass`, `draw.far-shadows`, `draw.hidden` |
| Weather | A day in a minute, with sun, moon and stars. Space changes the weather | `draw.weather` |
| Water and glass | Waves with foam, coloured glass, reeds in the wind | `draw.ready-shaders`, `draw.states` |
| Sparks, smoke and marks | Sparks that bounce, smoke, a ribbon, and marks where a shot hits | `draw.particles`, `draw.trails`, `draw.decals` |
| Shaders of your own | A ball of lava, moved and painted by one text | `draw.shaders` |
| Flat pictures | Shapes, lines and text that stay sharp, with bloom | `draw2d.shapes`, `draw2d.effects` |
| Paper people | Three flat figures who walk, run, turn around, wave at the mouse and change clothes, on a street with lamps, boards and shadows | `draw2d.bones`, `draw2d.lights` |
| Flat physics | A heap in two dimensions, with a bar on a hinge | `physics2d.solver` |
| Menus | Tabs, a slider, a list, a colour, and buttons | `ui.basics` |
| Sound | A sound that flies around, and others made from waves | `audio.places`, `audio.made` |
| Loading beside the game | A helper reads a model while a ring turns, and lets go of it again | `core.background`, `draw.release` |

What a scene needs is let go of when the next one begins. A test goes through all of them four times, and there is no more in memory after the last time than after the second.

## How it is divided

| File | |
|---|---|
| `tour.blood` | Which scene is shown, what all of them share, and what they are called |
| `words.blood` | What each scene is called, and what is written over it |
| `falling_things.blood` | What falls, swings and hangs |
| `on_the_move.blood` | The car, people who walk, and the crowd |
| `light.blood` | Light, and what it falls on |
| `land.blood` | The wide land, and the village under its weather |
| `flat_things.blood` | Flat pictures, menus, sound and loading |
| `paper_people.blood` | The street with the paper people |
| `main.blood` | The window, and the helper |
| `models/hero.glb` | The figure from [Collect the Balls](../balls/README.md) |

Each scene has a function that begins it, and where it needs them one that lets a frame pass and one that draws. To add one, give it a name in `Scene` and in `SCENES`, and write those.

## Where to begin reading

1. [`main.blood`](main.blood) opens the window and goes round its loop.
2. [`tour.blood`](tour.blood) holds what all scenes share: `Tour.go_to` begins a scene, `Tour.frame` lets a frame pass and `Tour.draw` draws it.
3. [`falling_things.blood`](falling_things.blood) begins with Stacks, the shortest scene: ground, boxes and a place to look at.

Then read the file of whichever scene you want to see the code of. [`tour_tests.blood`](tour_tests.blood) plays all of them without a window.

## In a browser

A page that has the tour in it can ask for one scene by its name in the table, as in `index.html?start=Joints`. That scene is then shown alone, without words, and no key leads away from it.

It is the same program there. A browser has one thread, so the scene about loading holds up a frame while it unpacks the model.
