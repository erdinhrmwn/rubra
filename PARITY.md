# What Rubra has to have

Every feature of a complete game engine, with the stage that brings it. The list was made from the public functions of two engines and not from memory, and each function belongs to a line.
It is fixed, so that it says at any time how much is left. It grew four times, on 29 December 2026 and with the yes of whoever leads the project: by what makes games easier to build and to give
away, by what large worlds in 3D need, by what shooters need, and by what players who see or hear badly and games that stop at once need. Neither of the two engines has that.

**It is closed now**, until the first game that is made with Rubra is finished. What that game lacks says best what else belongs here.
Five lines came after that, on 30 December 2026 and with the same yes: `game.assets` and `game.flat-stage`, then `game.rules` and `tool.app`, for people who do not write Blood, and `game.level-shapes`.
On 1 January 2027, with the same yes, `better.rubble` was split from `better.fast`, and on 2 January `better.columns` from `better.rubble`.

How to read a line: `[ ]` is not there yet, and `[x]` is there and tested. Then come its name, and the number of the stage in [ROADMAP.md](ROADMAP.md) that brings it.
A letter after the number is a part of the stage: 6a comes before 6b. **Better** is what goes beyond what is usual.

Which package a line belongs to is on the page of that package, in `pkg/`.

A line is ticked when everything in it can be done and a test would fail without it. Leaving something out takes a reason, written on the line, and the yes of whoever leads the project.

## Core
- [x] `core.colours` 1: colours with tint, fade, HSV and linear light; 23 named ones; degrees and radians
- [x] `core.rectangles` 1: rectangles in whole and broken numbers: inside, overlap, common part
- [x] `core.keys` 2: 82 keys: down, pressed, released, repeated; shift, control, alt and command; shortcuts; the same by hand for tests
- [x] `core.mouse` 2: place, way, wheel, 5 buttons, 11 pointers, hiding and locking
- [x] `core.raw-mouse` 6c: the way of the mouse as the mouse tells it, without what the system adds for fast moves, for a game that asks for it
- [x] `core.gamepads` 2: 4 gamepads with names, buttons, sticks, dead zone and rumble
- [x] `core.touch` 2: 10 fingers with numbers of their own
- [x] `core.gestures` 2: tap, double tap, hold, drag, swipes in four directions, pinch with size and angle
- [x] `core.text-input` 2: letters of all languages, text that is still being composed, strict UTF-8
- [x] `core.window` 2: title, size, full screen, sharp displays, being asked to close, a picture of the screen
- [x] `core.time` 1: time, frames, a wished frame rate, a clock by hand for tests
- [x] `core.steps` 1: steps of a fixed length with a limit, and how far between two of them
- [x] `core.desktop` 6a: clipboard, dialogs for opening and saving that do not stop the game, dropped files, opening links safely, the folder for data
- [x] `core.replays` 6c: recorded input that plays a game again, as bytes. **Better:** also the right stick, triggers, gamepads 2 to 4, touch and text
- [x] `core.easing` 1: 27 curves; numbers, vectors and colours that go along them once, again and again, or to and fro
- [x] `core.springs` 1: springs for numbers and vectors
- [x] `core.splines` 1: Bezier and Catmull-Rom in 2D and 3D, open and closed, with their length
- [x] `core.tree` 1: things that hang on others: placing, moving to another parent, removing with all below
- [x] `core.neighbours` 1: a grid that finds what is in a box, around a point, and in pairs
- [x] `core.codes` 6a: deflate, zlib, zstd, base64 for links, SHA-256, codes to share a level or a save
- [x] `core.background` 8c: work beside the game, such as reading and unpacking a file, that is handed over when it is done and never holds up a frame

## Physics in 3D
- [x] `physics.bodies` 1: loose, fixed and driven bodies; mass, place, turn and speeds, to read and to change
- [x] `physics.shapes` 1: ball, box and capsule
- [x] `physics.more-shapes` 8a: cylinder and tapered capsule. **Better:** up to four contacts also for cylinders and capsules on flat sides
- [x] `physics.hulls` 8a: convex hulls from points or a mesh, wedge, prism, octahedron; 64 corners. **Better:** full faces in contact
- [x] `physics.compounds` 8a: 16 shapes in one body. **Better:** a middle of mass of its own, so that lopsided things tip over
- [x] `physics.meshes` 8a: ground and walls from triangles, without bumps at the edges between them. **Better:** a floor and two walls at once
- [x] `physics.height-fields` 8a: uneven ground from heights
- [x] `physics.terrain` 8c: bodies, balls and capsules on the terrain that is drawn. **Better:** whole faces and not only corners
- [x] `physics.solver` 1: stacks, friction, bounce, numbers about each step. **Better:** see `better.stacks` and `better.fast`; when room for contacts runs out it grows
- [x] `physics.sleep` 1: groups that rest and wake together, waking by place or all. **Better:** on from the start
- [x] `physics.fast` 1: fast bodies that do not pass through things. **Better:** for all bodies, also turning ones and in pairs, and they bounce off
- [x] `physics.forces` 1: forces, pushes and turns, at any place; damping and gravity for each body
- [x] `physics.locks` 1: directions and axes that a body cannot move along or turn around
- [x] `physics.filters` 1: layers, ready kinds (player, others, props, debris, shots, glass, grates), groups that ignore each other, exceptions for one body
- [x] `physics.surfaces` 1: 12 materials with friction, bounce, density and drag, and tags for sounds, marks and dust; slippery, climbable, liquid, breakable
- [x] `physics.contents` 1: what is at a point: water, ladder, window and so on
- [x] `physics.areas` 1: areas and water that notice who comes and goes. **Better:** nothing is too fast for them
- [x] `physics.events` 1: contacts that begin, end and hit, with place, strength and material
- [x] `physics.casts` 1: rays, first hit or all; searches in a box or shape; nearest point
- [x] `physics.sweeps` 8a: moving a shape along a line, distance between shapes
- [x] `physics.trees` 1: trees for rays, searches and pairs. **Better:** also for moving bodies right after a step, without looking at every one
- [x] `physics.characters` 1: slopes, steps up and down, jumping late or a little early, growing and ducking, pushing, moving and turning ground, ladders, ice, swimming with lift and
      drag
- [x] `physics.characters-anywhere` 8a: the same on terrain and on walls of any kind
- [x] `physics.joints` 8a: distance, spring, ball, hinge, fixed, slider, swing and twist, all six ways; limits, motors, driven to a goal, breaking with an event, forces to read, 1,024 or more
- [x] `physics.ragdolls` 8b: a body of ten limbs or of one's own, following a movement, falling, hit at one limb, and back to a pose
- [x] `physics.hit-shapes` 8b: a shape for each limb that goes along with the bones, so that a shot knows head, body, arm and leg. They push nobody, and take no time while nobody shoots
- [x] `physics.cloth` 8b: cloth and rope with wind, folds, pins, also pinned to bodies, against shapes, terrain and the world
- [x] `physics.snapshots` 8a: the whole world as bytes, going back to it, and a sum to compare two worlds
- [x] `physics.threads` 8a: groups solved on several threads with the same outcome. **Better:** also inside one large pile
- [x] `physics.debug` 6c: outlines of bodies and contacts
- [x] `physics.debug-joints` 8a: outlines of joints
- [x] `physics.vehicles` 8b: cars and others on wheels, with springs, motor, brakes, steering and tyres that slip

## Physics in 2D
- [x] `physics2d.bodies` 4: as in 3D, with one angle
- [x] `physics2d.shapes` 4: circle, box, capsule, polygon with 8 corners and round edges, compound
- [x] `physics2d.chains-tiles` 4: lines of ground, open and closed, one or both sides; tiles joined into such lines; a material for each tile
- [x] `physics2d.one-way` 4: platforms to jump up through and drop down from
- [x] `physics2d.solver` 4: stacks, contacts that are kept, events. **Better:** small steps, and stacks as steady as in 3D
- [x] `physics2d.trees` 4: trees for fixed, driven and loose bodies
- [x] `physics2d.casts` 4: rays, circles and shapes along a line, points, searches, distances
- [x] `physics2d.areas` 4: areas, water, and contacts that begin, end and hit
- [x] `physics2d.moving` 4: moving a shape that slides, stops, passes or bounces, with any direction as up
- [x] `physics2d.joints` 4: distance, spring, hinge, slider, weld, wheel, motor, rope, and pairs that ignore each other; limits, motors, breaking
- [x] `physics2d.characters` 4: slopes, snapping to the ground, ducking, jumping late or early, higher when held, sliding and jumping off walls, slipping round corners, moving platforms
- [x] `physics2d.snapshots` 4: the whole world as bytes, going back, and a sum
- [x] `physics2d.debug` 4: outlines

## Drawing in 3D
- [x] `draw.meshes` 2: meshes kept on the card, changed and removed, and cubes, planes and balls at once. **Better:** everything is kept on the card by itself
- [x] `draw.mesh-making` 2: cube, plane, ball, cylinder, cone, ring, land from a picture, sky dome
- [x] `draw.instances` 2: many of one mesh with places and tints of their own
- [x] `draw.figures` 3: figures with 64 bones, bent on the card, also in shadows and with shaders of the game. **Better:** each in its own pose
- [x] `draw.lights` 2: sun, point and spot lights, 16 at once. **Better:** at least 30, worked out for each pixel
- [x] `draw.materials` 2: plain, rough and metal (GGX), clear coat, light through skin, glow. **Better:** right brightness on every kind of screen
- [x] `draw.maps` 2: maps for normals, roughness and metal, dark corners and glow, with directions worked out when a mesh has none
- [x] `draw.shadows` 2: soft shadows, two layers by distance, softer further off. **Better:** they do not shimmer, and things are put in by themselves
- [x] `draw.sky` 2: skies from colours with sun, stars and northern lights, and skies of the game's own
- [x] `draw.surroundings` 2: light and reflections from the sky. **Better:** blurred on rough things
- [x] `draw.fog` 2: by distance in three ways, by height, mixed with the sky
- [x] `draw.states` 2: what covers what, which side is seen, see-through and glowing things. **Better:** see-through things are sorted by themselves
- [x] `draw.shaders` 2: shaders of the game in WGSL, moving corners as well, with values, pictures, depth and the surroundings, for all systems from one source
- [x] `draw.ready-shaders` 2: water with waves, leaves in the wind, layered rock
- [x] `draw.cameras` 2: free, around something, first and third person; wide or without perspective; from the world to the screen and back
- [x] `draw.billboards` 2: pictures that face the camera
- [x] `draw.lines` 2: lines, grids, rays, outlines of boxes, balls and meshes
- [x] `draw.culling` 2: what is out of sight is left out, for boxes, balls and models. **Better:** by itself, for the eye and for the sun
- [x] `draw.particles` 2: bursts and streams with speed, size, colour, drag and gravity, bouncing off the world. **Better:** made into pictures on the card
- [x] `draw.trails` 2: ribbons behind things
- [x] `draw.decals` 2: marks on ground and walls that fade, also from a hit with the colour of its material
- [x] `draw.terrain` 8c: land from heights or a picture: in parts, height and slope anywhere, rays, changing it
- [x] `draw.scatter` 8c: trees and stones spread over land, by height, slope and distance
- [x] `draw.release` 8c: pictures, materials and shaders that are let go of as meshes are, so that memory comes to rest
- [x] `draw.lamp-shadows` 8c: lamps and spot lights that throw shadows, as many as a game allows, those that matter most first
- [x] `draw.reflections` 8c: mirrors and wet ground show what stands around them, caught from places that the game chooses, and not only the sky
- [x] `draw.far-groups` 18: many things that are far away, such as a wood or a village, as one light mesh, made beforehand, without a jump that is seen
- [x] `draw.hidden` 18: what is behind hills and houses is left out
- [x] `draw.far-shadows` 18: shadows of the sun up to a kilometre away, in more layers
- [x] `draw.grass` 18: grass over wide land that bends in the wind and gives way to who walks there
- [x] `draw.weather` 18: day, night, rain, snow and mist that go over into one another, with sky, light and wet ground
- [x] `draw.picking` 2: rays against balls, boxes, triangles and whole meshes through a tree; boxes and balls against each other
- [x] `draw.in-hand` 6c: what the player holds in first person, with a lens of its own, in the light of the world and never through a wall
- [x] `draw.software` 2: the same picture worked out on the CPU, for tests

## Models
- [x] `model.gltf` 3: GLB with several meshes and materials, pictures, clear coat, reflection strength and glow strength. **Better:** also see-through, cut-out and two-sided
- [x] `model.obj` 3: OBJ
- [x] `model.bones` 3: skins, also without the card
- [x] `model.movements` 3: all movements of a file, in steps, straight and curved; fading from one to another, layers for parts of the body
- [x] `model.morphs` 3: changing shapes, such as faces, 16 for each part, also moved by movements
- [x] `model.reaching` 3: arms and legs that reach a place, chains, looking at something
- [x] `model.detail` 3: simpler meshes made without cracks, and changing between them without flicker
- [x] `model.packed-meshes` 3: meshopt, reading and writing, with its three filters
- [x] `model.packed-textures` 3: KTX2 with BC3, BC7 and ASTC, reading and writing, on the card or unpacked
- [x] `model.states` 6c: movements as states, with rules for when one gives way to another, how long that takes, and movements that are mixed by one or two values such as speed and way
- [x] `model.holding` 6c: things that hang on a bone, such as a weapon in a hand or a hat, with a place and turn of their own, and the other hand that reaches for them

## Drawing in 2D
- [x] `draw2d.camera` 4: a camera with place, turn and size
- [x] `draw2d.shapes` 4: pixels, lines, thick and dashed lines, curves, rectangles, round corners, colour runs, circles, rings, slices, ellipses, polygons
- [x] `draw2d.touching` 4: whether shapes, points and lines touch
- [x] `draw2d.paths` 4: paths from lines, curves and arcs, moved and turned; filled in two ways; outlines with ends, corners and dashes; even edges
- [x] `draw2d.pictures` 4: making pictures from colours, checks, runs and three kinds of noise; pixels, blur, normals from heights, reading and writing PNG
- [x] `draw2d.textures` 4: pictures on the card: changing parts, smoothing, repeating, smaller copies, sharp at an angle, right colours
- [x] `draw2d.nine-patches` 4: frames that grow without stretching their corners
- [x] `draw2d.sprites` 4: sheets, movements with events for frames, once, again and to and fro; states that change by rules
- [x] `draw2d.tiles` 4: maps of tiles, solid ones, sliding along them, only drawn where seen
- [x] `draw2d.particles` 4: as in 3D, bouncing off the world
- [x] `draw2d.trails` 4: ribbons
- [x] `draw2d.targets` 4: drawing into pictures, smooth, with bright light and with depth
- [x] `draw2d.masks` 4: masks of any shape, inside or outside, and cutting to a rectangle
- [x] `draw2d.blending` 4: normal, add, multiply, already multiplied, screen, subtract
- [x] `draw2d.fonts` 4: a small font inside, TrueType, collections, CFF; other fonts for letters that one lacks
- [x] `draw2d.sharp-text` 4: letters that stay sharp at any size
- [x] `draw2d.text-layout` 4: lines that wrap, four ways to align, kerning, joined letters, marks, right to left
- [x] `draw2d.shaders` 4: shaders of the game, many at once, that see the picture behind them and the depth, on the card and on the CPU
- [x] `draw2d.effects` 4: all 16: none, bloom in two ways (three passes), screen lines, colour fringes, vignette and grading, ripples, edges, AgX tone, tilt blur, corner and contact shadow, mist,
      sharpening, reflections, smoothing
- [x] `draw2d.software` 4: the same picture worked out on the CPU, for tests
- [x] `draw2d.bones` 16: flat figures with bones: pictures that hang on them or bend with them, clothes to change, reaching, and movements that fade into one another
- [x] `draw2d.lights` 16: lamps in a flat world, with shadows behind walls and tiles, and maps for normals

## Sound
- [x] `audio.wav` 5: WAV with 8 to 32 bits and floats, 1 to 8 channels
- [x] `audio.flac` 5: FLAC. **Better:** also as music
- [x] `audio.qoa` 5: QOA, reading as it plays, and writing
- [x] `audio.ogg` 5: Ogg Vorbis as it plays, going to any place, loops from the file. **Better:** right sides with 7 and 8 channels
- [x] `audio.mp3` 5: MP3 as it plays, without gaps, going to any place. **Better:** not fooled by rubbish before the music
- [x] `audio.voices` 5: 32 sounds at once: volume, side, speed, pause, stop. **Better:** more than 32 when a game asks for it
- [x] `audio.priorities` 5: which sound gives way when there are too many
- [x] `audio.music` 5: 16 pieces at once, pieces that start together, loop points, fading, from one into the next, going to a time
- [x] `audio.buses` 5: volumes for music, effects, surroundings and all
- [x] `audio.ducking` 5: music that steps back for effects, by itself or when told
- [x] `audio.effects` 5: gain, low and high pass, sharp low pass, high shelf, echo, room, chorus, soft limit, for a bus or for all
- [x] `audio.places` 5: sounds in the world: distance in three ways, side, pitch when moving, dull behind walls
- [x] `audio.made` 5: eight ready effects, and one's own from waves and noise
- [x] `audio.thread` 5: mixed on a thread of its own on every system, and loudspeakers that come and go. **Better:** no gaps at 44,100 samples a second

## Interface
- [x] `ui.basics` 6a: panels, labels, buttons, checkboxes, sliders, steppers, progress, tooltips
- [x] `ui.looks` 6a: three styles, sizes, any font
- [x] `ui.layout` 6a: rows and columns
- [x] `ui.text-boxes` 6b: one line and many: marking, copy, cut, paste, wrapping, undo, letters being composed
- [x] `ui.scrolling` 6a: parts that scroll
- [x] `ui.windows` 6a: windows that hold back what is behind, and things that pop up
- [x] `ui.dropdowns` 6b: choosing one of many
- [x] `ui.tabs` 6b: tabs
- [x] `ui.split-panes` 6b: panes with a border to drag
- [x] `ui.context-menus` 6b: menus at the pointer
- [x] `ui.colour-picker` 6b: a colour picker, also by number
- [x] `ui.long-lists` 6b: lists of any length
- [x] `ui.outlines` 6b: trees that open and close
- [x] `ui.gamepad` 6a: all of it with keys or a gamepad
- [x] `ui.anchors` 6b: things that hold on to an edge, a corner or the middle, for screens of every shape, and that keep clear of notches and round corners
- [x] `ui.languages` 6b: texts from a table for each language, with numbers and plurals, changed while the game runs, and a message for each text that is missing
- [x] `ui.for-everyone` 6b: subtitles for what is said and heard, with who or what it is, and colours to choose for those who mix some up. Nothing is said by its colour alone

## Finding ways
- [x] `nav.grid` 9: the shortest way over a grid
- [x] `nav.flow` 9: one map of ways for a whole crowd
- [x] `nav.flocks` 9: seeking, fleeing, arriving, chasing, dodging, and moving as a flock
- [x] `nav.mesh` 9: where one can walk, from triangles or terrain with obstacles, with costs for kinds of ground. **Better:** the width and height of who walks, and found through a tree
- [x] `nav.path` 9: ways with corners cut, rays over the mesh, sliding along its edge. **Better:** no silent limit on its size, and people keep clear of each other
- [x] `nav.parts` 18: a mesh to walk on in parts that come and go with the land, and ways that lead from one into the next

## Systems
- [x] `sys.metal` 2: the picture through Metal, for macOS and later iOS. **Better:** without Objective-C
- [x] `sys.macos` 2: window, loudspeaker, gamepads, dialogs and clipboard on macOS. **Better:** without Objective-C
- [x] `sys.offscreen` 2: pictures without a window, with sums to compare them
- [x] `sys.web` 7: browser with WebGPU and WebGL 2, sound, gamepads, touch, storage, files, links. Left out: a third way without either
- [ ] `sys.vulkan` 10: the picture through Vulkan
- [ ] `sys.linux` 10: Linux with Wayland and X11
- [ ] `sys.windows` 10: Windows, through Vulkan
- [ ] `sys.ios` 11: iPhone and iPad
- [ ] `sys.android` 11: Android
- [ ] `sys.ios-services` 17: buying things inside of the game, adverts and notices on iPhone and iPad
- [ ] `sys.android-services` 17: the same on Android
- [x] `sys.umbrella` 6a: one package that ties the usual ones together, and a game that begins with them listed. They cannot be handed on under one name, which Blood does not allow to games

## What a game is built with
- [x] `game.entities` 1: entities, and stores of components that are found at once
- [x] `game.columns` 1: vectors kept in columns, for thousands of things
- [x] `game.systems` 1: systems in an order that they ask for, and a message when that is impossible
- [x] `game.events` 1: events that each reader sees once
- [x] `game.random` 1: chance that comes out the same again
- [x] `game.stage` 6a: one stage for bodies, looks, figures and time, so that the smallest game stays small
- [x] `game.paths` 1: lifts and other things that are sent somewhere, and carry who stands on them
- [x] `game.flat-stage` 6a: the same for flat games: bodies of `physics2d`, looks, maps of tiles, somebody who runs, and time, without a package for 3D
- [x] `game.hanging` 6a: things that hang on others and go along with them
- [x] `game.smooth` 2: things drawn between two steps, so that nothing trembles at any frame rate
- [x] `game.camera` 2: a camera that follows softly, looks around with mouse and stick, and aims
- [x] `game.camera-walls` 2: a camera that comes nearer when a wall is in the way
- [x] `game.camera-shake` 6c: kicks from shots that come back softly, shaking from blasts by distance, and swaying with the steps. The same at any frame rate, and players can turn it down or off
- [x] `game.gait` 3: standing, walking, running and falling mixed by the real speed, so that feet do not slide
- [x] `game.actions` 2: actions such as "jump" in place of keys, which players can change, and what each is called on the device in use
- [x] `game.levels` 6a: levels from files with kinds, paths, areas, points and data of the game, and messages that name the line
- [x] `game.reload` 6a: levels that begin anew as soon as their file is saved
- [x] `game.ids` 6b: every thing in a level file has an id that stays, so that what points to it still does after it was renamed or moved
- [x] `game.level-parts` 6b: a level in several files, one for each square of the land, with ids that are there only once in all of them
- [x] `game.level-shapes` 8a: cylinders, wedges, hulls from corners, and several shapes in one body, in the files of levels
- [x] `game.prefabs` 6b: things made once and placed many times, each with changes of its own, also inside of one another. Changing the first one changes all
- [x] `game.properties` 6b: what can be set on a component, with name, kind, limits and usual value, said once beside the component. Levels are checked by it, and the editor shows it
- [x] `game.assets` 6a: models, pictures, sounds, fonts and levels by their name in the folder of the game, in one line and the same on every system. Also a glTF with files beside it. What is missing or
      damaged is named, and something plain stands in for it, so that the game goes on
- [x] `game.saves` 6a: saved games that survive a crash while writing, fall back to the one before, and know their version
- [x] `game.settings` 6a: volumes, text size, full screen and keys that are remembered
- [x] `game.menus` 6a: ready menus for start, pause, settings and keys, with pages of the game's own among them
- [x] `game.sheet` 4: text, bars and pictures over the game, in a few words
- [x] `game.developer` 6c: for whoever makes the game: pause, single steps, slow motion, and how long each part of a frame took, as a graph
- [ ] `game.rules` 15: rules that are chosen and not written, kept in the files of levels: when something happens, such as a touch, a key, a time that is over or a number that is reached, something is
      done, such as taking away, counting, a sound, opening a door or going to the next level. The list is short, a game can add to it in Blood, and a mistake names its line
- [x] `game.feet` 8b: feet that stand on slopes and stairs, with hips that follow
- [x] `game.streaming` 18: the squares of a large world come before somebody gets there and go behind them, within the memory that the game allows
- [x] `game.far-people` 18: people who are far away go on with their day in few and simple steps, and are where they should be when somebody comes near
- [x] `game.saves-parts` 18: a saved game keeps only what was changed, for each square

## Tools and examples

What both engines have around their packages. It lies in `tools/` and `examples/`.

- [x] `tool.check` 0: one command that checks types, style, tests, the code on every page, and this list
- [x] `tool.measure` 0: the same command times each part beside its rivals, compares where things end up, and lets a game play for hours. Measured on 29 December 2026 with `rubra bench` and `rubra measure`
- [x] `tool.play` 2: begin a game of one's own, build it and play it
- [x] `tool.docs` 1: the list of functions of each package, made from the comments in the code
- [x] `tool.web` 7: build a game for the browser, and serve it on this computer
- [x] `tool.site` 12: the website, made from what the repository says
- [x] `show.smallest` 6a: the smallest programs: a picture without a window, a window, physics alone, and a game to begin from
- [x] `show.features` 8c: one demo with a scene for each thing that Rubra can do
- [x] `show.games` 6a: whole games: "Collect the Balls", a small collecting game, and Breakout

## Making games and giving them away

What neither of the two engines had. It lies in `tools/`.

- [ ] `tool.export-mac` 13: one command makes an `.app` with name, icon and version, signed and checked by Apple, that opens on another Mac without a warning
- [x] `tool.export-web` 7: one command packs the page of a game into a zip that a host for games takes as it is
- [ ] `tool.export-desktop` 10: the same for Windows and Linux, as something that players can start without installing Blood
- [ ] `tool.export-phones` 11: the same for the App Store and the Play Store, signed
- [ ] `tool.crash-notes` 13: when a game stops at once, a file on the computer of the player says where in the game, on which system and in which version. It names no person and is sent by
      nobody but the player, who is shown where it lies
- [x] `tool.import` 14: pictures, models and sounds in the folder of a game are made ready by themselves, only those that changed, with settings that are kept beside them. Models come as glTF or OBJ; whatever
      else there is goes through Blender first
- [x] `tool.atlas` 14: many small pictures packed into a few large ones, without a change to the game
- [x] `tool.packing` 14: pictures and sounds packed in the way that suits each system
- [ ] `tool.editor-view` 15: the level in a window: looking around, choosing, moving, turning and sizing things, with a grid to snap to
- [ ] `tool.editor-things` 15: a tree of all things, and what can be set on the chosen one, from `game.properties`
- [ ] `tool.editor-prefabs` 15: making, placing and changing prefabs, and seeing what differs from the first one
- [ ] `tool.editor-undo` 15: every change can be undone and done again
- [ ] `tool.editor-files` 15: levels are saved to the same files that are written by hand, in the same order, so that Git shows only what was changed
- [ ] `tool.app` 15: Rubra as a program for the Mac: begin with a game that is ready, change its levels and rules with the editor, play it, and give it away as an `.app` or a page. It needs no Blood, no
      compiler and no terminal, as a player that was built before reads the files of the game
- [ ] `tool.editor-land` 15: brushes for land, for what it is made of, and for trees, stones and grass

## How well it works

These have no function to point to, so each has its proof. None may be given up for speed or for a feature.

| Name | What | Proof |
|---|---|---|
| [x] `better.stacks` 1 | Boxes that are stacked stay stacked | Towers of 20 and 40, pyramids of 210 and 465 and a block of 512 stand after a minute, with the settings that a game gets from the start |
| [x] `better.fast` 1 | Slower than no rival in `bench` in any part, on one thread, but for the tower of 4,000 loose boxes that stands in the rival and comes down here, see `better.columns`. In physics, in 3D and in 2D, faster or a draw in every other scene | `bench`, with scenes chosen beforehand and each engine in the fastest way that it offers; less than 10% apart is a draw; each part when its stage is done. Measured on 1 January 2027 for physics in 3D and 2D, rays, joints, entities, sound and pictures |
| [x] `better.rubble` 20 | Large heaps that fall over are as fast as well | The scene of `bench` in which 4,000 tipped boxes fall in every engine takes no longer than in the fastest rival, on one thread. Measured on 2 January 2027, the middle of five rounds: 3.24 ms for a step, and 3.79 in the rival |
| [ ] `better.columns` 20 | Loose columns stay up as well | `rubra measure` drops 100 columns of 20 boxes that lie up to 20 cm beside each other. After 11 seconds at most five fewer stand than in the rival. Measured on 2 January 2027: 7, and 82 in the rival |
| [x] `better.right` 1 | Things end up where they should | Formulas for falling, sliding, bouncing and billiards. Beside the steadiest rival in `bench`, in every scene that is not chaos: each box at most 5 cm higher or lower than there, and none gone aside more than 1 cm further than the furthest there. Measured on 1 January 2027 |
| [x] `better.rivals-tests` 1 | What the rivals in `bench` test holds here too | 84 of their tests from the start, and 36 for joints, meshes and shapes since stage 8a |
| [x] `better.long` 1 | It runs for hours | 4 hours of game time with memory that comes to rest, in six games that begin differently. Measured on 2 January 2027: 7.4 MB from the first hour to the fourth, and nobody fell out |
| [x] `better.files` 3 | Files from strangers do no harm | Each reader limits each part and the sum; 10,000 broken files for each, with checksums put right |
| [x] `better.pure` 2 | No C and no Objective-C | `check` refuses a file in another language outside the page and the rivals |
| [x] `better.small` 2 | Small programs | A small game with physics, sound and a camera stays under 3 MB, and a whole one with menus, levels from files and models under 4.5 MB. Measured on 30 December 2026: Coins 2.0 MB, Collect the Balls 4.3 MB |
| [x] `better.small-pages` 7 | Small pages in the browser | JavaScript stays under 60 KB |
| [x] `better.sound-at-once` 5 | Sound plays within 0.1 seconds, and comes back after the lid was shut | Heard on a real loudspeaker, together with a flash, and again after the lid was shut. Measured on 30 December 2026: 34 to 43 milliseconds, counted from what waits in the queue and what the Mac says of its loudspeaker |
| [x] `better.hidden` 2 | A hidden window costs nothing | Memory stays flat for ten minutes. Measured on 29 December 2026: 76 MB after half a minute and 65 MB after ten, with 1.5 seconds of work in all |
| [x] `better.simple` 6a | Easy to begin | The smallest game under 40 lines; one command to begin, run and share one |
| [x] `better.guide` 6a | A guide and pages that are right | Every piece of code in them is compiled; each package has its page; each public function has a comment and an entry in the API |
| [x] `better.same-game` 7 | The same game on a Mac and in a browser | "Collect the Balls" needs no change, and its entry stays under 20 lines |
| [x] `better.no-alloc` 1 | No memory is asked for in a step or a frame that goes on as before | Tests with a budget of none |
| [x] `better.large` 18 | A large world runs as smoothly as a small one | An island of 2 by 2 km is crossed from end to end, walking and driving, without a loading screen. No frame takes longer than 16 milliseconds, and memory comes to rest. Measured on 1 January 2027 with `rubra measure island`: no frame of a crossing over 16 ms in four runs, and 107 to 126 MB. A program that was just built can stutter once as it begins: the first picture, 239 ms |

## Ideas for later

Ideas, and no promise. Each needs the user's yes before it gets a stage: people with needs, memory and gossip.

Playing together online comes only when a game needs it. Its safety has to be looked at on its own, as Blood's TLS was not checked by outsiders yet.

Left out on purpose, as they cost much and few small games need them: light that bounces between things, games and shaders put together from boxes and lines, glasses for virtual reality,
consoles, meshes that the card itself splits into finer and coarser parts, and worlds without an end. A place is right to a millimetre up to 8 km from the middle, which is enough for a world of some kilometres.
