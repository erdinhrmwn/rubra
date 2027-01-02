# Rubra

A complete game engine of modular packages in pure Blood. A game takes only the packages that it needs.

[PARITY.md](PARITY.md) lists every feature that it has to have, so that none is forgotten. The engines that it has to beat are in [bench](bench/README.md).

## What it has to beat

Measured on 2 January 2027 on a MacBook with an M5, with Blood 0.0.30, one thread and nothing asleep. Milliseconds for a step, each the middle of three runs, and of five in physics:

| Scene | Rubra | Rapier 0.36.1 | Jolt 5.7.0 | Jolt, 2 parts |
|---|---:|---:|---:|---:|
| Pyramid of 210 boxes | 0.075 | 0.116 | 0.176 | 0.332 |
| Pyramid of 465 boxes | 0.170 | 0.270 | 0.476, falls | 0.835 |
| Block of 512 boxes | 0.106 | 0.214 | 0.272 | 0.532 |
| Tower of 20 boxes | 0.004 | 0.008 | 0.011, falls | 0.017 |
| Tower of 40 boxes | 0.008 | 0.014 | 0.022, falls | 0.035, falls |
| Heap of 1,000 boxes | 0.217 | 0.352 | 0.773 | 1.168 |
| 4,000 tipped boxes that fall | 3.237 | 3.791 | 7.605 | 12.108 |
| 4,000 loose boxes, which stand in Rapier | 3.704 | 1.853 | 7.452 | 8.955 |
| 1,000 balls in a pit | 0.479 | 0.533 | 1.026 | 1.953 |
| 1,000 capsules in a pit | 0.588 | 0.672 | 1.350 | 2.369 |
| 1,000 of all three in a pit | 0.607 | 0.770 | 1.304 | 2.235 |
| Pyramid of 210 cylinders | 0.075 | 0.119 | 0.181 | 0.339 |
| 1,000 cylinders in a pit | 1.134 | 1.396 | 2.083 | 3.990 |
| 1,000 hulls of 16 corners in a pit | 0.784 | 0.992 | 1.831 | 3.469 |
| 1,000 compounds of two boxes in a pit | 1.021 | 1.167 | 1.840 | 3.240 |
| 1,000 of all three on a mesh | 0.943 | 1.075 | 1.532 | 2.860 |
| 1,000 of all three on uneven ground | 0.950 | 1.102 | 1.567 | 2.907 |

The 4,000 tipped boxes fall in every engine. Begun level, the same boxes are a loose tower that comes down in Rubra and stands in Rapier, so that those two times are of different work. That it
does not stand here is a weakness, which `better.columns` in [PARITY.md](PARITY.md) is about. On four threads Rubra loses to Rapier with the pit and with the net of joints, and draws the heap.

"Falls" is after 11 seconds. Jolt is shown as it comes and with two smaller steps in each, which hold up more. Jolt is made for many threads and Rapier can use them, so this says nothing
about large scenes on all cores.

Bevy has no physics of its own, so it is measured by its entities and by its pictures, of which one takes 4.20 ms in the hall of `bench` at its fastest, and 2.38 ms in Rubra, with figures that bones bend. In Chrome the same takes 4.37 ms and 3.10 ms. Times change by some percent from run to run, so a delta below 10% is close to a draw. [bench](bench/README.md)
measures this again.

## Rules

1. **Pure Blood.** No C, no Objective-C. The system's libraries are called from Blood, and only by the packages for one system. JavaScript
   only for what a browser gives to nobody else.
2. **Packages do one thing** and name what they need. Only the packages for one system reach files, network or time.
3. **One source for each shader**, the built-in lighting included.
4. **Files are never trusted.** Every reader limits each part and the sum, and is tested with broken files whose checksums are put right.
5. **No claim without a measurement** that anyone can repeat with one command, beside the rivals, also when Rubra loses.
6. **A feature counts when a test would fail without it** and a game or the demo uses it. The test has the name of its line in PARITY.md in its own. "It stays finite" is no test of a stack.
7. **Simple to use.** The smallest game stays under 40 lines.
8. **Code looks as [docs/style.md](docs/style.md) says**, and lies where [docs/structure.md](docs/structure.md) says.
9. **Each package has a page**, begun before its code and finished with it, after [the outline](docs/package-page.md). `check` compiles every piece of Blood on it.
10. **Blood's own first, then ours, then anybody else's.** A package from somebody else is taken only when neither Blood has a solution nor one can be written here.
11. What comes from others keeps its licence and its name. Whole codecs may be adapted from projects under MIT or Apache-2.0, with their notice.

## Packages

`rubra.physics` lies in `pkg/physics`, as
[docs/structure.md](docs/structure.md) says. Each package has [a page of its own](docs/package-page.md) with its lines of PARITY.md. No line is on two
pages. "Needs" is what it needs once
complete, and "first" the stage that begins it.

| Package | What | Needs | First |
|---|---|---|---:|
| [`rubra.core`](pkg/core/README.md) | entities, stores, systems, events, fixed steps, random, easing, splines, trees of things, levels from files | nothing | 1 |
| [`rubra.input`](pkg/input/README.md) | keys, mouse, gamepads, touch, gestures, text, actions, replays | core | 2 |
| [`rubra.saves`](pkg/saves/README.md) | saved games, packing, codes to share | core | 6 |
| [`rubra.physics`](pkg/physics/README.md) | bodies in 3D, joints, shapes, meshes, terrain, ragdolls, cloth, rays and searches | core | 1 |
| [`rubra.character`](pkg/character/README.md) | figures that walk, climb, jump and swim | core, physics | 1 |
| [`rubra.physics2d`](pkg/physics2d/README.md) | bodies in 2D, joints, tiles, rays, characters | core | 4 |
| [`rubra.shader`](pkg/shader/README.md) | one language for shaders, for every graphics system and the CPU | nothing | 2 |
| [`rubra.draw`](pkg/draw/README.md) | the picture in 3D: lights, shadows, materials, sky, fog, particles, trails, decals, terrain | core, shader, model | 2 |
| [`rubra.draw2d`](pkg/draw2d/README.md) | shapes, paths, sprites, tiles, text and fonts, masks, effects over the picture | core, model, shader | 4 |
| [`rubra.camera`](pkg/camera/README.md) | cameras that follow, look around, aim and keep out of walls | core, input, draw, physics | 2 |
| [`rubra.model`](pkg/model/README.md) | glTF and OBJ, bones, movements, faces, levels of detail, compressed meshes and pictures | core | 3 |
| [`rubra.audio`](pkg/audio/README.md) | mixer, music, 3D sound, buses, effects, five file formats | nothing | 5 |
| [`rubra.ui`](pkg/ui/README.md) | ready menus, and widgets for tools and editors | core, input, draw2d | 6 |
| [`rubra.nav`](pkg/nav/README.md) | ways over land and grids, crowds, flocks | core | 9 |
| [`rubra.scene`](pkg/scene/README.md) | the stage of a game in 3D | core, physics, character, camera, draw, model | 6 |
| [`rubra.scene2d`](pkg/scene2d/README.md) | the stage of a flat game | core, physics2d, draw2d, model | 6 |
| [`rubra.headless`](pkg/headless/README.md) | a window that is not there, for tests | core, input, shader, draw, draw2d, audio, model | 2 |
| [`rubra.metal`](pkg/metal/README.md) | the picture through Metal, shared by macOS and iOS | core, shader, draw, draw2d | 2 |
| [`rubra.vulkan`](pkg/vulkan/README.md) | the picture through Vulkan, shared by Linux, Windows and Android | core, shader, draw, draw2d | 10 |
| [`rubra.macos`](pkg/macos/README.md) | window, loudspeaker, gamepads and files on macOS | metal, input, audio | 2 |
| [`rubra.web`](pkg/web/README.md) | the same in a browser | shader, model, draw, draw2d, input, audio | 7 |
| [`rubra.linux`](pkg/linux/README.md) | the same on Linux | vulkan, input, audio | 10 |
| [`rubra.windows`](pkg/windows/README.md) | the same on Windows | vulkan, input, audio | 10 |
| [`rubra.ios`](pkg/ios/README.md) | the same on iPhone and iPad | metal, input, audio | 11 |
| [`rubra.android`](pkg/android/README.md) | the same on Android | vulkan, input, audio | 11 |
| [`rubra.game`](pkg/game/README.md) | what a usual game needs of several packages at once: menus, a pause, settings, saved games | core, input, saves, audio, draw, draw2d, model, ui | 6 |

A package takes no other one along that a game may not want. So there are two stages, one for 3D and one for flat games, and `rubra.core` reads the files of levels for both. `rubra.draw` knows nothing of physics, and the packages for the systems nothing of stages, menus or saves: `rubra.core` says
what a system has to offer, such as files and a window, and each system offers it. `rubra.game` ties them together for those who want that.

A package cannot hand on another one, as a trial with Blood 0.0.26 showed. So a game lists each package that it uses, and the command writes that list when it begins one.

## Stages

A stage is done when what stands under "done when" was measured, **every line of [PARITY.md](PARITY.md) with its number is ticked, and
the pages of its packages say how to use what was built**. What stands in PARITY.md beyond this table counts too.

From stage 8a on, features come first and speed comes last. How fast Rubra is beside its rivals is measured and worked on in stage 19, once stages 9, 14, 16 and 18 are there, and
holds up no stage before it. That something is right is still tested in its own stage.

Hours are of work by Claude, without the time for trying things by hand. They are guesses, and are corrected after each stage.

| Stage | What | Done when | Hours |
|---|---|---|---:|
| 0. Foundation | workspace, one command, checks, Rubra and its rivals in `bench` | one command prints the table above, and `check` refuses a ticked line without a test, a page whose Blood does not compile, and what [docs/style.md](docs/style.md) marks as checked | 1 |
| 1. Core and physics | `core`, `character`, and `physics`: bodies in 3D with areas, layers, lifts and characters. Rays through a tree and not past every body | all scenes stand, faster than its rivals in `bench` on one thread, rays included | 5 to 8 |
| 2. Shader and picture | `input`, `camera`, `shader`, `draw`, `headless`, `metal`, `macos`: lights, materials, shadows in layers, transparency, particles, culling | 30 lights, 5,000 particles and 100 figures at 120 fps, in 2560 by 1440 dots, beside the same scene in a rival from `bench` | 9 to 14 |
| 3. Models | `model`, with bones, morphs and levels of detail | the models of the demo look right, and 10,000 broken files do no harm | 5 to 7 |
| 4. 2D | `draw2d` with text and fonts, `physics2d` | Breakout with sharp text, and tall stacks stand | 9 to 14 |
| 5. Sound | `audio` with all five formats, mixed on a thread of its own | the decoders give the samples of the reference decoders | 6 to 8 |
| 6a. Games | `scene`, `scene2d`, `ui` with menus, `saves`, `game` with files by their name, starter, guide | ["Collect the Balls"](examples/balls/README.md) on Rubra, shorter than now | 5 to 7 |
| 6b. What an editor builds on | prefabs, ids that stay, properties and levels in several files in `scene`, and `ui` with its other widgets, for every screen, language and player | a prefab whose change reaches all its copies, and a level in four files whose things point to each other | open |
| 6c. Shooters, and tools for developers | things in the hand, kicks of the camera, the mouse without what the system adds, states for movements, replays, outlines, pause and single steps | in first person a weapon is held, shot and never goes through a wall, and a replay ends where the game did | open |
| 7. Browser | `web` with WebGPU and WebGL, and a zip to give away | the same game there | 3 to 5 |
| 8a. More physics | more shapes, hulls, compounds, meshes, uneven ground, joints, snapshots, threads | the tests that follow those of the rivals for joints, meshes and shapes pass, and four threads end at the same places as one | done |
| 8b. What stands on it | ragdolls, shapes to hit for each limb, vehicles, cloth, feet on slopes | a car drives over uneven ground, and a figure falls down stairs and comes to rest | done |
| 8c. Land, light, and work beside the game | land from heights with trees and stones, shadows of lamps, reflections, pictures that are let go of, files that are read beside the game, and one demo of everything | the car drives over the land that is drawn, and memory comes to rest while pictures come and go | done |
| 9. Ways | `nav`, with the width of those who walk, and crowds | 200 people cross a square and nobody gets stuck | done |
| 10. Linux and Windows | `vulkan`, `linux`, `windows`, without C, and packages to give away | the demo runs on real machines | 6 to 10 |
| 11. Phones | `ios`, `android`, and packages for their stores | the demo runs on real phones | open |
| 12. Website | `site`, made by the one command from what the repository says, see [docs/website.md](docs/website.md) | the first page plays on a desk and a phone, all pages work with the keyboard, and no word is kept in two places | done |
| 13. Giving away | an `.app` for the Mac, signed and checked by Apple, and notes for when a game stops at once | "Collect the Balls" is downloaded on another Mac and opens without a warning, and one that is made to stop leaves a note there | open |
| 14. Assets | pictures, models and sounds that are made ready by themselves, packed for each system | a changed picture is in the game after the next build, and nothing else was made anew | done |
| 15. Editor | a program in `tools/` made with `ui` and `scene`: the level, its things, prefabs, brushes for land, undo, and the files that are also written by hand. Then rules to choose from in `scene` and `scene2d`, and all of it as one program for those who do not write Blood | a level of "Collect the Balls" is made without opening its file, and saving it again without a change leaves the file as it was. And somebody who has never seen Blood makes a small game of collecting on a Mac without Blood, and gives it to a friend who plays it | open |
| 16. Flat figures and light | bones and lamps in `draw2d` | a flat figure walks and turns without gaps, and lamps throw shadows | done |
| 17. Services of phones | buying, adverts and notices in `ios` and `android` | each of the three works on a real iPhone and a real Android phone, with the test accounts of the stores | open |
| 18. Large worlds | squares of land that come and go, in `scene`, `draw`, `nav` and `saves`: far things in groups, what is hidden left out, far shadows, grass, weather, people far away | an island of 2 by 2 km is crossed without a loading screen, no frame takes longer than 16 milliseconds, and memory comes to rest | done |
| 19. Review and speed | the whole code read again for mistakes, for what is there twice and for what nobody needs. Then every part measured beside its rivals and made faster, the slowest first | every finding of the review is mended or written down with its reason, `measure` passes, and Rubra is slower than no rival in any scene of `bench` on one thread, but for the 4,000 boxes that fall over, which are for stage 20, with new scenes for joints, meshes and shapes, and for flat figures under lamps. How fast all are on four threads is shown beside it | done |
| 20. Tidy and easy to read | the whole code put in order, so that somebody who has just begun to program finds their way in it. First a list of what is hard to find or to follow, with the folders and names that are meant instead, which Erdin agrees to before anything is moved. Then one package after the other: folders by subject, long files and functions in parts, names that say what is inside, and what is there twice kept once, in the lowest package that both use. What only looks alike stays apart. And `better.rubble`: large heaps that fall over, made as fast as in the fastest rival | no file is over 400 lines and no function over 60 without its reason in the list, the page of each package says where to begin reading, all tests pass, no scene of `bench` is slower by more than its noise, and the games in `examples/` run as before. A name that games use changes only when Erdin agrees | open |

In all about 65 to 105 hours for stages 0 to 12, without phones and without what was added on 29 December 2026. After stage 6a whole games can be made on a Mac, and after stage 7 also for a
browser.

The numbers are names, and not the order. **From 31 December 2026 on it is 9, 14, 16, 18, 19, 12 and then 20**, as settled with Erdin. These can be built on this Mac with what is there. The others come when Erdin says so: 10, 11, 13 and 17 need other
machines, phones or paid accounts, 17 needs 11 as well, and 15 needs 6b, and for its program also 7 and 13.

Stage 20 is the last of the stages that need no other machine, phone or paid account, so that it puts in order all that is there by then. If Erdin asks for stage 15 before it, the editor comes first. Stages that
come later keep to the order that it leaves.

Stage 18 needs 8, 9 and 14. It does not wait for the editor, so the brushes for land are in stage 15. Stage 19 reviews and measures all that is there by then. What comes after it, such as the website and the editor, is reviewed in its own stage, and
measured beside its rivals where it has any. Ids that stay, prefabs and `game.properties` are in
stage 6b and not with the editor, as the files of levels would have to change again otherwise. So is `game.level-parts`, which only stage 18 needs. For the same reason [docs/levels.md](docs/levels.md) settles how all four are
written before 6a begins, and 6a refuses with a clear message what only 6b can read. Blood cannot tell types apart while a program runs, so the editor only knows what
`game.properties` says.

Before the rules of stage 15 are built, [docs/levels.md](docs/levels.md) settles how they are written, as it did for the rest. The program does not build a game. It has a player in it that was built before, with every package that such a game may want,
and that player reads levels, rules and files. So a game with Blood of its own still needs the command.

## Risks

| Risk | How likely | What then |
|---|---|---|
| Blood changes under it, with a release almost every day | certain | the version is pinned, looked after at the start of each session, and raised one at a time when `check` passes. Whether one made Rubra slower is looked at in stage 19 |
| No C on Linux and Windows. Vulkan and Win32 are plain functions, but sound on Windows is COM, which has not been called from Blood here | likely to cost time | a small trial before stage 10. Vulkan also needs SPIR-V, which has to be written or made by a library of the system |
| Linux, Windows and phones cannot be tested on this Mac | certain | needs machines, virtual ones or a build service, which is for Erdin to decide |
| Something slow is built on by many packages before stage 19 finds it | likely | what is known to be slow is written down when it is made. Each stage is a commit of its own, so `bench` can tell later which one made a scene slower |
| Rubra is faster in one scene and slower in others | likely | the table lists all scenes, chosen before the work on speed begins |
| An `.app` without a warning needs a paid account at Apple, and the stores need accounts as well | certain | Erdin decides before stages 11 and 13 |
| Buying and adverts on phones may only be offered to Swift, Java or closed libraries, which the first rule refuses | likely | a small trial before stage 17, and then Erdin decides on an exception or leaves them out |
| Common formats for flat figures with bones have licences of their own | certain | settled in stage 16: Rubra reads glTF and a text of its own, and no other format |
| The editor grows without end | likely | it has its six lines of stage 15 in PARITY.md, `tool.app` around them, and no more |
| Rules to choose from become a language of their own | likely | the list stays short: one thing that happens, and what is done then. No boxes with lines between them, no loops and no sums. Whoever needs more writes it in Blood, and it is on the list from then on |
| A large world is empty, as filling it takes far longer than drawing it | likely | the island is small and plain, and no larger world is promised |
| The list of features grows faster than it is worked off | somewhat | PARITY.md is closed until the first game that is made with Rubra is finished. It grew four times, on 29 December 2026, and what was added comes after the stages that were there, where that is possible |
