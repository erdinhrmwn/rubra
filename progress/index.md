# Progress

237 of the 257 lines of [PARITY.md](../progress/index.md) are ticked.

## Not there yet

- **No Linux or Windows.** A game does not run there.
- **No phones.** A game cannot be made into an app for a phone.
- **No editor.** A level is written by hand in its file.
- **No app that opens without a warning on any Mac.** Whoever gets a game from you is warned by their Mac first.

## Milestones





- **There:** the command `rubra`; the comparison with the rivals in `bench/`; `rubra.core`, `rubra.physics` and `rubra.character`; pictures with `rubra.shader`, `rubra.draw` and
  `rubra.metal`, and the same ones on the CPU with `rubra.headless`; models with `rubra.model`, whose figures bend on the card and walk without sliding feet; flat pictures, text and effects with `rubra.draw2d`, and flat physics with joints and runners
  with `rubra.physics2d`; sound and music with `rubra.audio`, mixed on a thread of its own; `rubra.input`, `rubra.camera`,
  and a window, sound and files on a Mac with `rubra.macos`. Games come together with `rubra.scene` and `rubra.scene2d`, levels from files, menus and widgets with `rubra.ui`, saves with `rubra.saves`, and
  settings, models by their name and tools for developers with `rubra.game`. `rubra new`, `rubra play` and `rubra share` begin, play and give away a game.
- **To play:** [Collect the Balls](../demos/balls/index.md), [Coins](../demos/coins/index.md), [Breakout](../demos/breakout/index.md), the [Shooting range](../demos/range/index.md), and [a tour](../demos/tour/index.md) with a scene for each thing that there is, and [the island](../demos/island/index.md).
- **Measured:** on one thread, faster than every rival in 16 of 17 scenes of physics, and ahead by 17% with 4,000 boxes that fall. A loose tower of as many
  comes down here and stands in the rival, which then has half the work. Rays are a draw. On four threads the rival is faster with the pit and the net of joints, and the heap is a draw. Making, finding and changing entities is faster, but for making
  them in columns, which is a draw, and moving many of them is a draw or slower. The hall in `bench/` with 100 figures that bones bend takes 2.38 ms for a picture, and 4.20 ms in the rival at its fastest. Flat physics is faster in six of
  seven scenes, and the pit is a draw. 20,000 sprites with 200 texts take 1.63 ms, and 1.99 ms in the rival at its fastest, which draws them without smooth edges. The numbers are on the pages
  of the packages.
- **In a browser:** the same games with [`rubra.web`](../packages/web/index.md), through WebGPU or WebGL 2. `rubra serve` shows one on this computer, and `rubra share NAME --web` packs it for a host of games. The hall takes 3.10 ms there, and 4.37 ms in the rival.
- **Physics in 3D** also has every shape, ground from meshes and heights, joints, going back to an earlier moment, and steps on several threads.
- **On that stand** ragdolls that fall and get up, shots that know the limb they met, cars, cloth and rope, and feet on slopes and stairs.
- **Land and light:** land from heights or a picture with trees and stones on it, lamps that throw shadows, and mirrors that show what stands around them.
- **Beside the game** a helper loads models, pictures and sounds, and what is dropped is gone from memory and from the card.
- **Ways:** over grids and over maps made from any triangles, for one or for a crowd whose members keep clear of each other, and flocks.
- **Flat figures and light:** figures with bones that bend, change clothes, reach and turn, and lamps in a flat world with shadows behind walls, tiles and bodies, and bumpy pictures.
- **Large worlds:** squares of land that come and go without a loading screen, far things as one light mesh, grass, day and weather, people who go on with their day far away, and saved games in parts, shown by [the island](../demos/island/index.md).


| Milestone | Proof | State |
|---|---|---|
| 1. It stands | The towers and pyramids of `bench` stay up, in less time than in the fastest rival there, on one thread | done |
| 2. A game on the Mac | The game "Collect the Balls", in few lines | done |
| 3. The same game in a browser | It plays there without a change to the game | done |
| 4. All that a game needs | Every line of [PARITY.md](../progress/index.md) is ticked but those for what is not there yet | done |
| 5. For everyone to see | The website, with games that run in it | done |
| 6. Other systems | The demo runs on real Linux and Windows machines, and on real phones | not begun |
| 7. Made by sight, and given away | A level made in the editor, in an `.app` that opens on another Mac. | not begun |
| 8. Flat games for phones | A flat game with figures that bend, on a real phone, with something to buy in it | not begun |
| 9. A large world | An island of 2 by 2 km that is crossed without a loading screen | done |
| 10. Faster than its rivals | Every scene that `bench` prints, after a review of the whole code | all but the loose tower of 4,000 boxes, which stands only in the rival, some of them as a draw |



































































## What Rubra has to have
















### Core
- [x] `core.colours`: colours with tint, fade, HSV and linear light; 23 named ones; degrees and radians
- [x] `core.rectangles`: rectangles in whole and broken numbers: inside, overlap, common part
- [x] `core.keys`: 82 keys: down, pressed, released, repeated; shift, control, alt and command; shortcuts; the same by hand for tests
- [x] `core.mouse`: place, way, wheel, 5 buttons, 11 pointers, hiding and locking
- [x] `core.raw-mouse`: the way of the mouse as the mouse tells it, without what the system adds for fast moves, for a game that asks for it
- [x] `core.gamepads`: 4 gamepads with names, buttons, sticks, dead zone and rumble
- [x] `core.touch`: 10 fingers with numbers of their own
- [x] `core.gestures`: tap, double tap, hold, drag, swipes in four directions, pinch with size and angle
- [x] `core.text-input`: letters of all languages, text that is still being composed, strict UTF-8
- [x] `core.window`: title, size, full screen, sharp displays, being asked to close, a picture of the screen
- [x] `core.time`: time, frames, a wished frame rate, a clock by hand for tests
- [x] `core.steps`: steps of a fixed length with a limit, and how far between two of them
- [x] `core.desktop`: clipboard, dialogs for opening and saving that do not stop the game, dropped files, opening links safely, the folder for data
- [x] `core.replays`: recorded input that plays a game again, as bytes. **Better:** also the right stick, triggers, gamepads 2 to 4, touch and text
- [x] `core.easing`: 27 curves; numbers, vectors and colours that go along them once, again and again, or to and fro
- [x] `core.springs`: springs for numbers and vectors
- [x] `core.splines`: Bezier and Catmull-Rom in 2D and 3D, open and closed, with their length
- [x] `core.tree`: things that hang on others: placing, moving to another parent, removing with all below
- [x] `core.neighbours`: a grid that finds what is in a box, around a point, and in pairs
- [x] `core.codes`: deflate, zlib, zstd, base64 for links, SHA-256, codes to share a level or a save
- [x] `core.background`: work beside the game, such as reading and unpacking a file, that is handed over when it is done and never holds up a frame

### Physics in 3D
- [x] `physics.bodies`: loose, fixed and driven bodies; mass, place, turn and speeds, to read and to change
- [x] `physics.shapes`: ball, box and capsule
- [x] `physics.more-shapes`: cylinder and tapered capsule. **Better:** up to four contacts also for cylinders and capsules on flat sides
- [x] `physics.hulls`: convex hulls from points or a mesh, wedge, prism, octahedron; 64 corners. **Better:** full faces in contact
- [x] `physics.compounds`: 16 shapes in one body. **Better:** a middle of mass of its own, so that lopsided things tip over
- [x] `physics.meshes`: ground and walls from triangles, without bumps at the edges between them. **Better:** a floor and two walls at once
- [x] `physics.height-fields`: uneven ground from heights
- [x] `physics.terrain`: bodies, balls and capsules on the terrain that is drawn. **Better:** whole faces and not only corners
- [x] `physics.solver`: stacks, friction, bounce, numbers about each step. **Better:** see `better.stacks` and `better.fast`; when room for contacts runs out it grows
- [x] `physics.sleep`: groups that rest and wake together, waking by place or all. **Better:** on from the start
- [x] `physics.fast`: fast bodies that do not pass through things. **Better:** for all bodies, also turning ones and in pairs, and they bounce off
- [x] `physics.forces`: forces, pushes and turns, at any place; damping and gravity for each body
- [x] `physics.locks`: directions and axes that a body cannot move along or turn around
- [x] `physics.filters`: layers, ready kinds (player, others, props, debris, shots, glass, grates), groups that ignore each other, exceptions for one body
- [x] `physics.surfaces`: 12 materials with friction, bounce, density and drag, and tags for sounds, marks and dust; slippery, climbable, liquid, breakable
- [x] `physics.contents`: what is at a point: water, ladder, window and so on
- [x] `physics.areas`: areas and water that notice who comes and goes. **Better:** nothing is too fast for them
- [x] `physics.events`: contacts that begin, end and hit, with place, strength and material
- [x] `physics.casts`: rays, first hit or all; searches in a box or shape; nearest point
- [x] `physics.sweeps`: moving a shape along a line, distance between shapes
- [x] `physics.trees`: trees for rays, searches and pairs. **Better:** also for moving bodies right after a step, without looking at every one
- [x] `physics.characters`: slopes, steps up and down, jumping late or a little early, growing and ducking, pushing, moving and turning ground, ladders, ice, swimming with lift and
      drag
- [x] `physics.characters-anywhere`: the same on terrain and on walls of any kind
- [x] `physics.joints`: distance, spring, ball, hinge, fixed, slider, swing and twist, all six ways; limits, motors, driven to a goal, breaking with an event, forces to read, 1,024 or more
- [x] `physics.ragdolls`: a body of ten limbs or of one's own, following a movement, falling, hit at one limb, and back to a pose
- [x] `physics.hit-shapes`: a shape for each limb that goes along with the bones, so that a shot knows head, body, arm and leg. They push nobody, and take no time while nobody shoots
- [x] `physics.cloth`: cloth and rope with wind, folds, pins, also pinned to bodies, against shapes, terrain and the world
- [x] `physics.snapshots`: the whole world as bytes, going back to it, and a sum to compare two worlds
- [x] `physics.threads`: groups solved on several threads with the same outcome. **Better:** also inside one large pile
- [x] `physics.debug`: outlines of bodies and contacts
- [x] `physics.debug-joints`: outlines of joints
- [x] `physics.vehicles`: cars and others on wheels, with springs, motor, brakes, steering and tyres that slip

### Physics in 2D
- [x] `physics2d.bodies`: as in 3D, with one angle
- [x] `physics2d.shapes`: circle, box, capsule, polygon with 8 corners and round edges, compound
- [x] `physics2d.chains-tiles`: lines of ground, open and closed, one or both sides; tiles joined into such lines; a material for each tile
- [x] `physics2d.one-way`: platforms to jump up through and drop down from
- [x] `physics2d.solver`: stacks, contacts that are kept, events. **Better:** small steps, and stacks as steady as in 3D
- [x] `physics2d.trees`: trees for fixed, driven and loose bodies
- [x] `physics2d.casts`: rays, circles and shapes along a line, points, searches, distances
- [x] `physics2d.areas`: areas, water, and contacts that begin, end and hit
- [x] `physics2d.moving`: moving a shape that slides, stops, passes or bounces, with any direction as up
- [x] `physics2d.joints`: distance, spring, hinge, slider, weld, wheel, motor, rope, and pairs that ignore each other; limits, motors, breaking
- [x] `physics2d.characters`: slopes, snapping to the ground, ducking, jumping late or early, higher when held, sliding and jumping off walls, slipping round corners, moving platforms
- [x] `physics2d.snapshots`: the whole world as bytes, going back, and a sum
- [x] `physics2d.debug`: outlines

### Drawing in 3D
- [x] `draw.meshes`: meshes kept on the card, changed and removed, and cubes, planes and balls at once. **Better:** everything is kept on the card by itself
- [x] `draw.mesh-making`: cube, plane, ball, cylinder, cone, ring, land from a picture, sky dome
- [x] `draw.instances`: many of one mesh with places and tints of their own
- [x] `draw.figures`: figures with 64 bones, bent on the card, also in shadows and with shaders of the game. **Better:** each in its own pose
- [x] `draw.lights`: sun, point and spot lights, 16 at once. **Better:** at least 30, worked out for each pixel
- [x] `draw.materials`: plain, rough and metal (GGX), clear coat, light through skin, glow. **Better:** right brightness on every kind of screen
- [x] `draw.maps`: maps for normals, roughness and metal, dark corners and glow, with directions worked out when a mesh has none
- [x] `draw.shadows`: soft shadows, two layers by distance, softer further off. **Better:** they do not shimmer, and things are put in by themselves
- [x] `draw.sky`: skies from colours with sun, stars and northern lights, and skies of the game's own
- [x] `draw.surroundings`: light and reflections from the sky. **Better:** blurred on rough things
- [x] `draw.fog`: by distance in three ways, by height, mixed with the sky
- [x] `draw.states`: what covers what, which side is seen, see-through and glowing things. **Better:** see-through things are sorted by themselves
- [x] `draw.shaders`: shaders of the game in WGSL, moving corners as well, with values, pictures, depth and the surroundings, for all systems from one source
- [x] `draw.ready-shaders`: water with waves, leaves in the wind, layered rock
- [x] `draw.cameras`: free, around something, first and third person; wide or without perspective; from the world to the screen and back
- [x] `draw.billboards`: pictures that face the camera
- [x] `draw.lines`: lines, grids, rays, outlines of boxes, balls and meshes
- [x] `draw.culling`: what is out of sight is left out, for boxes, balls and models. **Better:** by itself, for the eye and for the sun
- [x] `draw.particles`: bursts and streams with speed, size, colour, drag and gravity, bouncing off the world. **Better:** made into pictures on the card
- [x] `draw.trails`: ribbons behind things
- [x] `draw.decals`: marks on ground and walls that fade, also from a hit with the colour of its material
- [x] `draw.terrain`: land from heights or a picture: in parts, height and slope anywhere, rays, changing it
- [x] `draw.scatter`: trees and stones spread over land, by height, slope and distance
- [x] `draw.release`: pictures, materials and shaders that are let go of as meshes are, so that memory comes to rest
- [x] `draw.lamp-shadows`: lamps and spot lights that throw shadows, as many as a game allows, those that matter most first
- [x] `draw.reflections`: mirrors and wet ground show what stands around them, caught from places that the game chooses, and not only the sky
- [x] `draw.far-groups`: many things that are far away, such as a wood or a village, as one light mesh, made beforehand, without a jump that is seen
- [x] `draw.hidden`: what is behind hills and houses is left out
- [x] `draw.far-shadows`: shadows of the sun up to a kilometre away, in more layers
- [x] `draw.grass`: grass over wide land that bends in the wind and gives way to who walks there
- [x] `draw.weather`: day, night, rain, snow and mist that go over into one another, with sky, light and wet ground
- [x] `draw.picking`: rays against balls, boxes, triangles and whole meshes through a tree; boxes and balls against each other
- [x] `draw.in-hand`: what the player holds in first person, with a lens of its own, in the light of the world and never through a wall
- [x] `draw.software`: the same picture worked out on the CPU, for tests

### Models
- [x] `model.gltf`: GLB with several meshes and materials, pictures, clear coat, reflection strength and glow strength. **Better:** also see-through, cut-out and two-sided
- [x] `model.obj`: OBJ
- [x] `model.bones`: skins, also without the card
- [x] `model.movements`: all movements of a file, in steps, straight and curved; fading from one to another, layers for parts of the body
- [x] `model.morphs`: changing shapes, such as faces, 16 for each part, also moved by movements
- [x] `model.reaching`: arms and legs that reach a place, chains, looking at something
- [x] `model.detail`: simpler meshes made without cracks, and changing between them without flicker
- [x] `model.packed-meshes`: meshopt, reading and writing, with its three filters
- [x] `model.packed-textures`: KTX2 with BC3, BC7 and ASTC, reading and writing, on the card or unpacked
- [x] `model.states`: movements as states, with rules for when one gives way to another, how long that takes, and movements that are mixed by one or two values such as speed and way
- [x] `model.holding`: things that hang on a bone, such as a weapon in a hand or a hat, with a place and turn of their own, and the other hand that reaches for them

### Drawing in 2D
- [x] `draw2d.camera`: a camera with place, turn and size
- [x] `draw2d.shapes`: pixels, lines, thick and dashed lines, curves, rectangles, round corners, colour runs, circles, rings, slices, ellipses, polygons
- [x] `draw2d.touching`: whether shapes, points and lines touch
- [x] `draw2d.paths`: paths from lines, curves and arcs, moved and turned; filled in two ways; outlines with ends, corners and dashes; even edges
- [x] `draw2d.pictures`: making pictures from colours, checks, runs and three kinds of noise; pixels, blur, normals from heights, reading and writing PNG
- [x] `draw2d.textures`: pictures on the card: changing parts, smoothing, repeating, smaller copies, sharp at an angle, right colours
- [x] `draw2d.nine-patches`: frames that grow without stretching their corners
- [x] `draw2d.sprites`: sheets, movements with events for frames, once, again and to and fro; states that change by rules
- [x] `draw2d.tiles`: maps of tiles, solid ones, sliding along them, only drawn where seen
- [x] `draw2d.particles`: as in 3D, bouncing off the world
- [x] `draw2d.trails`: ribbons
- [x] `draw2d.targets`: drawing into pictures, smooth, with bright light and with depth
- [x] `draw2d.masks`: masks of any shape, inside or outside, and cutting to a rectangle
- [x] `draw2d.blending`: normal, add, multiply, already multiplied, screen, subtract
- [x] `draw2d.fonts`: a small font inside, TrueType, collections, CFF; other fonts for letters that one lacks
- [x] `draw2d.sharp-text`: letters that stay sharp at any size
- [x] `draw2d.text-layout`: lines that wrap, four ways to align, kerning, joined letters, marks, right to left
- [x] `draw2d.shaders`: shaders of the game, many at once, that see the picture behind them and the depth, on the card and on the CPU
- [x] `draw2d.effects`: all 16: none, bloom in two ways (three passes), screen lines, colour fringes, vignette and grading, ripples, edges, AgX tone, tilt blur, corner and contact shadow, mist,
      sharpening, reflections, smoothing
- [x] `draw2d.software`: the same picture worked out on the CPU, for tests
- [x] `draw2d.bones`: flat figures with bones: pictures that hang on them or bend with them, clothes to change, reaching, and movements that fade into one another
- [x] `draw2d.lights`: lamps in a flat world, with shadows behind walls and tiles, and maps for normals

### Sound
- [x] `audio.wav`: WAV with 8 to 32 bits and floats, 1 to 8 channels
- [x] `audio.flac`: FLAC. **Better:** also as music
- [x] `audio.qoa`: QOA, reading as it plays, and writing
- [x] `audio.ogg`: Ogg Vorbis as it plays, going to any place, loops from the file. **Better:** right sides with 7 and 8 channels
- [x] `audio.mp3`: MP3 as it plays, without gaps, going to any place. **Better:** not fooled by rubbish before the music
- [x] `audio.voices`: 32 sounds at once: volume, side, speed, pause, stop. **Better:** more than 32 when a game asks for it
- [x] `audio.priorities`: which sound gives way when there are too many
- [x] `audio.music`: 16 pieces at once, pieces that start together, loop points, fading, from one into the next, going to a time
- [x] `audio.buses`: volumes for music, effects, surroundings and all
- [x] `audio.ducking`: music that steps back for effects, by itself or when told
- [x] `audio.effects`: gain, low and high pass, sharp low pass, high shelf, echo, room, chorus, soft limit, for a bus or for all
- [x] `audio.places`: sounds in the world: distance in three ways, side, pitch when moving, dull behind walls
- [x] `audio.made`: eight ready effects, and one's own from waves and noise
- [x] `audio.thread`: mixed on a thread of its own on every system, and loudspeakers that come and go. **Better:** no gaps at 44,100 samples a second

### Interface
- [x] `ui.basics`: panels, labels, buttons, checkboxes, sliders, steppers, progress, tooltips
- [x] `ui.looks`: three styles, sizes, any font
- [x] `ui.layout`: rows and columns
- [x] `ui.text-boxes`: one line and many: marking, copy, cut, paste, wrapping, undo, letters being composed
- [x] `ui.scrolling`: parts that scroll
- [x] `ui.windows`: windows that hold back what is behind, and things that pop up
- [x] `ui.dropdowns`: choosing one of many
- [x] `ui.tabs`: tabs
- [x] `ui.split-panes`: panes with a border to drag
- [x] `ui.context-menus`: menus at the pointer
- [x] `ui.colour-picker`: a colour picker, also by number
- [x] `ui.long-lists`: lists of any length
- [x] `ui.outlines`: trees that open and close
- [x] `ui.gamepad`: all of it with keys or a gamepad
- [x] `ui.anchors`: things that hold on to an edge, a corner or the middle, for screens of every shape, and that keep clear of notches and round corners
- [x] `ui.languages`: texts from a table for each language, with numbers and plurals, changed while the game runs, and a message for each text that is missing
- [x] `ui.for-everyone`: subtitles for what is said and heard, with who or what it is, and colours to choose for those who mix some up. Nothing is said by its colour alone

### Finding ways
- [x] `nav.grid`: the shortest way over a grid
- [x] `nav.flow`: one map of ways for a whole crowd
- [x] `nav.flocks`: seeking, fleeing, arriving, chasing, dodging, and moving as a flock
- [x] `nav.mesh`: where one can walk, from triangles or terrain with obstacles, with costs for kinds of ground. **Better:** the width and height of who walks, and found through a tree
- [x] `nav.path`: ways with corners cut, rays over the mesh, sliding along its edge. **Better:** no silent limit on its size, and people keep clear of each other
- [x] `nav.parts`: a mesh to walk on in parts that come and go with the land, and ways that lead from one into the next

### Systems
- [x] `sys.metal`: the picture through Metal, for macOS and later iOS. **Better:** without Objective-C
- [x] `sys.macos`: window, loudspeaker, gamepads, dialogs and clipboard on macOS. **Better:** without Objective-C
- [x] `sys.offscreen`: pictures without a window, with sums to compare them
- [x] `sys.web`: browser with WebGPU and WebGL 2, sound, gamepads, touch, storage, files, links. Left out: a third way without either
- [ ] `sys.vulkan`: the picture through Vulkan
- [ ] `sys.linux`: Linux with Wayland and X11
- [ ] `sys.windows`: Windows, through Vulkan
- [ ] `sys.ios`: iPhone and iPad
- [ ] `sys.android`: Android
- [ ] `sys.ios-services`: buying things inside of the game, adverts and notices on iPhone and iPad
- [ ] `sys.android-services`: the same on Android
- [x] `sys.umbrella`: one package that ties the usual ones together, and a game that begins with them listed. They cannot be handed on under one name, which Blood does not allow to games

### What a game is built with
- [x] `game.entities`: entities, and stores of components that are found at once
- [x] `game.columns`: vectors kept in columns, for thousands of things
- [x] `game.systems`: systems in an order that they ask for, and a message when that is impossible
- [x] `game.events`: events that each reader sees once
- [x] `game.random`: chance that comes out the same again
- [x] `game.stage`: one stage for bodies, looks, figures and time, so that the smallest game stays small
- [x] `game.paths`: lifts and other things that are sent somewhere, and carry who stands on them
- [x] `game.flat-stage`: the same for flat games: bodies of `physics2d`, looks, maps of tiles, somebody who runs, and time, without a package for 3D
- [x] `game.hanging`: things that hang on others and go along with them
- [x] `game.smooth`: things drawn between two steps, so that nothing trembles at any frame rate
- [x] `game.camera`: a camera that follows softly, looks around with mouse and stick, and aims
- [x] `game.camera-walls`: a camera that comes nearer when a wall is in the way
- [x] `game.camera-shake`: kicks from shots that come back softly, shaking from blasts by distance, and swaying with the steps. The same at any frame rate, and players can turn it down or off
- [x] `game.gait`: standing, walking, running and falling mixed by the real speed, so that feet do not slide
- [x] `game.actions`: actions such as "jump" in place of keys, which players can change, and what each is called on the device in use
- [x] `game.levels`: levels from files with kinds, paths, areas, points and data of the game, and messages that name the line
- [x] `game.reload`: levels that begin anew as soon as their file is saved
- [x] `game.ids`: every thing in a level file has an id that stays, so that what points to it still does after it was renamed or moved
- [x] `game.level-parts`: a level in several files, one for each square of the land, with ids that are there only once in all of them
- [x] `game.level-shapes`: cylinders, wedges, hulls from corners, and several shapes in one body, in the files of levels
- [x] `game.prefabs`: things made once and placed many times, each with changes of its own, also inside of one another. Changing the first one changes all
- [x] `game.properties`: what can be set on a component, with name, kind, limits and usual value, said once beside the component. Levels are checked by it, and the editor shows it
- [x] `game.assets`: models, pictures, sounds, fonts and levels by their name in the folder of the game, in one line and the same on every system. Also a glTF with files beside it. What is missing or
      damaged is named, and something plain stands in for it, so that the game goes on
- [x] `game.saves`: saved games that survive a crash while writing, fall back to the one before, and know their version
- [x] `game.settings`: volumes, text size, full screen and keys that are remembered
- [x] `game.menus`: ready menus for start, pause, settings and keys, with pages of the game's own among them
- [x] `game.sheet`: text, bars and pictures over the game, in a few words
- [x] `game.developer`: for whoever makes the game: pause, single steps, slow motion, and how long each part of a frame took, as a graph
- [ ] `game.rules`: rules that are chosen and not written, kept in the files of levels: when something happens, such as a touch, a key, a time that is over or a number that is reached, something is
      done, such as taking away, counting, a sound, opening a door or going to the next level. The list is short, a game can add to it in Blood, and a mistake names its line
- [x] `game.feet`: feet that stand on slopes and stairs, with hips that follow
- [x] `game.streaming`: the squares of a large world come before somebody gets there and go behind them, within the memory that the game allows
- [x] `game.far-people`: people who are far away go on with their day in few and simple steps, and are where they should be when somebody comes near
- [x] `game.saves-parts`: a saved game keeps only what was changed, for each square

### Tools and examples



- [x] `tool.check`: one command that checks types, style, tests, the code on every page, and this list
- [x] `tool.measure`: the same command times each part beside its rivals, compares where things end up, and lets a game play for hours. Measured on 29 December 2026 with `rubra bench` and `rubra measure`
- [x] `tool.play`: begin a game of one's own, build it and play it
- [x] `tool.docs`: the list of functions of each package, made from the comments in the code
- [x] `tool.web`: build a game for the browser, and serve it on this computer
- [x] `tool.site`: the website, made from what the repository says
- [x] `show.smallest`: the smallest programs: a picture without a window, a window, physics alone, and a game to begin from
- [x] `show.features`: one demo with a scene for each thing that Rubra can do
- [x] `show.games`: whole games: "Collect the Balls", a small collecting game, and Breakout

### Making games and giving them away



- [ ] `tool.export-mac`: one command makes an `.app` with name, icon and version, signed and checked by Apple, that opens on another Mac without a warning
- [x] `tool.export-web`: one command packs the page of a game into a zip that a host for games takes as it is
- [ ] `tool.export-desktop`: the same for Windows and Linux, as something that players can start without installing Blood
- [ ] `tool.export-phones`: the same for the App Store and the Play Store, signed
- [ ] `tool.crash-notes`: when a game stops at once, a file on the computer of the player says where in the game, on which system and in which version. It names no person and is sent by
      nobody but the player, who is shown where it lies
- [x] `tool.import`: pictures, models and sounds in the folder of a game are made ready by themselves, only those that changed, with settings that are kept beside them. Models come as glTF or OBJ; whatever
      else there is goes through Blender first
- [x] `tool.atlas`: many small pictures packed into a few large ones, without a change to the game
- [x] `tool.packing`: pictures and sounds packed in the way that suits each system
- [ ] `tool.editor-view`: the level in a window: looking around, choosing, moving, turning and sizing things, with a grid to snap to
- [ ] `tool.editor-things`: a tree of all things, and what can be set on the chosen one, from `game.properties`
- [ ] `tool.editor-prefabs`: making, placing and changing prefabs, and seeing what differs from the first one
- [ ] `tool.editor-undo`: every change can be undone and done again
- [ ] `tool.editor-files`: levels are saved to the same files that are written by hand, in the same order, so that Git shows only what was changed
- [ ] `tool.app`: Rubra as a program for the Mac: begin with a game that is ready, change its levels and rules with the editor, play it, and give it away as an `.app` or a page. It needs no Blood, no
      compiler and no terminal, as a player that was built before reads the files of the game
- [ ] `tool.editor-land`: brushes for land, for what it is made of, and for trees, stones and grass

### How well it works

These have no function to point to, so each has its proof. None may be given up for speed or for a feature.

| Name | What | Proof |
|---|---|---|
| [x] `better.stacks` | Boxes that are stacked stay stacked | Towers of 20 and 40, pyramids of 210 and 465 and a block of 512 stand after a minute, with the settings that a game gets from the start |
| [x] `better.fast` | Slower than no rival in `bench` in any part, on one thread, but for the tower of 4,000 loose boxes that stands in the rival and comes down here, see `better.columns`. In physics, in 3D and in 2D, faster or a draw in every other scene | `bench`, with scenes chosen beforehand and each engine in the fastest way that it offers; less than 10% apart is a draw; each part when its stage is done. Measured on 1 January 2027 for physics in 3D and 2D, rays, joints, entities, sound and pictures |
| [x] `better.rubble` | Large heaps that fall over are as fast as well | The scene of `bench` in which 4,000 tipped boxes fall in every engine takes no longer than in the fastest rival, on one thread. Measured on 2 January 2027, the middle of five rounds: 3.24 ms for a step, and 3.79 in the rival |
| [ ] `better.columns` | Loose columns stay up as well | `rubra measure` drops 100 columns of 20 boxes that lie up to 20 cm beside each other. After 11 seconds at most five fewer stand than in the rival. Measured on 2 January 2027: 7, and 82 in the rival |
| [x] `better.right` | Things end up where they should | Formulas for falling, sliding, bouncing and billiards. Beside the steadiest rival in `bench`, in every scene that is not chaos: each box at most 5 cm higher or lower than there, and none gone aside more than 1 cm further than the furthest there. Measured on 1 January 2027 |
| [x] `better.rivals-tests` | What the rivals in `bench` test holds here too | 84 of their tests from the start, and 36 for joints, meshes and shapes since stage 8a |
| [x] `better.long` | It runs for hours | 4 hours of game time with memory that comes to rest, in six games that begin differently. Measured on 2 January 2027: 7.4 MB from the first hour to the fourth, and nobody fell out |
| [x] `better.files` | Files from strangers do no harm | Each reader limits each part and the sum; 10,000 broken files for each, with checksums put right |
| [x] `better.pure` | No C and no Objective-C | `check` refuses a file in another language outside the page and the rivals |
| [x] `better.small` | Small programs | A small game with physics, sound and a camera stays under 3 MB, and a whole one with menus, levels from files and models under 4.5 MB. Measured on 30 December 2026: Coins 2.0 MB, Collect the Balls 4.3 MB |
| [x] `better.small-pages` | Small pages in the browser | JavaScript stays under 60 KB |
| [x] `better.sound-at-once` | Sound plays within 0.1 seconds, and comes back after the lid was shut | Heard on a real loudspeaker, together with a flash, and again after the lid was shut. Measured on 30 December 2026: 34 to 43 milliseconds, counted from what waits in the queue and what the Mac says of its loudspeaker |
| [x] `better.hidden` | A hidden window costs nothing | Memory stays flat for ten minutes. Measured on 29 December 2026: 76 MB after half a minute and 65 MB after ten, with 1.5 seconds of work in all |
| [x] `better.simple` | Easy to begin | The smallest game under 40 lines; one command to begin, run and share one |
| [x] `better.guide` | A guide and pages that are right | Every piece of code in them is compiled; each package has its page; each public function has a comment and an entry in the API |
| [x] `better.same-game` | The same game on a Mac and in a browser | "Collect the Balls" needs no change, and its entry stays under 20 lines |
| [x] `better.no-alloc` | No memory is asked for in a step or a frame that goes on as before | Tests with a budget of none |
| [x] `better.large` | A large world runs as smoothly as a small one | An island of 2 by 2 km is crossed from end to end, walking and driving, without a loading screen. No frame takes longer than 16 milliseconds, and memory comes to rest. Measured on 1 January 2027 with `rubra measure island`: no frame of a crossing over 16 ms in four runs, and 107 to 126 MB. A program that was just built can stutter once as it begins: the first picture, 239 ms |









