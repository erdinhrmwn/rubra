# Milestones

What Rubra can be used for, and when. Each milestone is made of stages, whose content and tests are in [ROADMAP.md](ROADMAP.md).

**Now:** stages 0 to 9, 12, 14, 16, 18 and 19 are built. Whole games can be made for a Mac and for browsers, played, and given to others.

- **There:** the command `rubra`; the comparison with the rivals in `bench/`; `rubra.core`, `rubra.physics` and `rubra.character`; pictures with `rubra.shader`, `rubra.draw` and
  `rubra.metal`, and the same ones on the CPU with `rubra.headless`; models with `rubra.model`, whose figures bend on the card and walk without sliding feet; flat pictures, text and effects with `rubra.draw2d`, and flat physics with joints and runners
  with `rubra.physics2d`; sound and music with `rubra.audio`, mixed on a thread of its own; `rubra.input`, `rubra.camera`,
  and a window, sound and files on a Mac with `rubra.macos`. Games come together with `rubra.scene` and `rubra.scene2d`, levels from files, menus and widgets with `rubra.ui`, saves with `rubra.saves`, and
  settings, models by their name and tools for developers with `rubra.game`. `rubra new`, `rubra play` and `rubra share` begin, play and give away a game.
- **To play:** [Collect the Balls](examples/balls/README.md), [Coins](examples/coins/README.md), [Breakout](examples/breakout/README.md), the [Shooting range](examples/range/README.md), and [a tour](examples/tour/README.md) with a scene for each thing that there is, and [the island](examples/island/README.md).
- **Measured:** on one thread, faster than every rival in 16 of 17 scenes of physics, and ahead by 17% with 4,000 boxes that fall. A loose tower of as many
  comes down here and stands in the rival, which then has half the work. Rays are a draw. On four threads the rival is faster with the pit and the net of joints, and the heap is a draw. Making, finding and changing entities is faster, but for making
  them in columns, which is a draw, and moving many of them is a draw or slower. The hall in `bench/` with 100 figures that bones bend takes 2.38 ms for a picture, and 4.20 ms in the rival at its fastest. Flat physics is faster in six of
  seven scenes, and the pit is a draw. 20,000 sprites with 200 texts take 1.63 ms, and 1.99 ms in the rival at its fastest, which draws them without smooth edges. The numbers are on the pages
  of the packages.
- **In a browser:** the same games with [`rubra.web`](pkg/web/README.md), through WebGPU or WebGL 2. `rubra serve` shows one on this computer, and `rubra share NAME --web` packs it for a host of games. The hall takes 3.10 ms there, and 4.37 ms in the rival.
- **Physics in 3D** also has every shape, ground from meshes and heights, joints, going back to an earlier moment, and steps on several threads.
- **On that stand** ragdolls that fall and get up, shots that know the limb they met, cars, cloth and rope, and feet on slopes and stairs.
- **Land and light:** land from heights or a picture with trees and stones on it, lamps that throw shadows, and mirrors that show what stands around them.
- **Beside the game** a helper loads models, pictures and sounds, and what is dropped is gone from memory and from the card.
- **Ways:** over grids and over maps made from any triangles, for one or for a crowd whose members keep clear of each other, and flocks.
- **Flat figures and light:** figures with bones that bend, change clothes, reach and turn, and lamps in a flat world with shadows behind walls, tiles and bodies, and bumpy pictures.
- **Large worlds:** squares of land that come and go without a loading screen, far things as one light mesh, grass, day and weather, people who go on with their day far away, and saved games in parts, shown by [the island](examples/island/README.md).
- **Next:** the last piece of stage 20, loose columns that stay up. The others need the editor, other machines, phones or paid accounts, see [ROADMAP.md](ROADMAP.md).

| Milestone | Stages | Proof | State |
|---|---|---|---|
| 1. It stands | 0, 1 | The towers and pyramids of `bench` stay up, in less time than in the fastest rival there, on one thread | done |
| 2. A game on the Mac | 2 to 6a | The game "Collect the Balls", in few lines | done |
| 3. The same game in a browser | 7 | It plays there without a change to the game | done |
| 4. All that a game needs | 6b, 6c, 8a to 8c, 9 | Every line of [PARITY.md](PARITY.md) is ticked but those of stages 10 to 18 | done |
| 5. For everyone to see | 12 | The website, with games that run in it | done |
| 6. Other systems | 10, 11 | The demo runs on real Linux and Windows machines, and on real phones | not begun |
| 7. Made by sight, and given away | 13 to 15 | A level made in the editor, in an `.app` that opens on another Mac. Stage 14 comes first, for the large world | not begun |
| 8. Flat games for phones | 16, 17 | A flat game with figures that bend, on a real phone, with something to buy in it | not begun |
| 9. A large world | 18 | An island of 2 by 2 km that is crossed without a loading screen | done |
| 10. Faster than its rivals | 19, 20 | Every scene that `bench` prints, after a review of the whole code | all but the loose tower of 4,000 boxes, which stands only in the rival, some of them as a draw |
| 11. Easy to read | 20 | Somebody who has just begun to program finds where a thing is done, from the names of folders and files. It comes after milestone 5 | done |

The first release, `0.1.0-alpha.1`, comes with the website in stage 12. One scene in the table that `bench` prints is still lost then, the 4,000 boxes that fall over, and its notes say so.

## Stages

- [x] 0. Foundation: 29 December 2026, `2818f18`
- [x] 1. Core and physics: 29 December 2026, `f633372`, and flat physics as fast on 30 December 2026, `c713d85`. Not tested then: more than one thread, which stage 8a has
- [x] 2. Shader and picture: 29 December 2026, `6747256`. Not tested: shaking a real gamepad, a display with more colours than usual by an instrument, fingers on a real
  screen, and any card but that of an M5
- [x] 3. Models: 29 December 2026, `d35ef4c`. Not tested: cards that lack BC or ASTC, how long reading files takes, and feet in curves
- [x] 4. 2D: 30 December 2026, the commit after `799f1bd`. Not tested: runners beside a rival, writing of India, letters in colours, any card but that of an M5, joints in a world that counts in dots, and
  steps of changing length with joints
- [x] 5. Sound: 30 December 2026, the commit after `4225a92`. Not tested: how late a sound is with a microphone, and loudspeakers without a wire
- [x] 6a. Games: 30 December 2026, `c713d85`. Not tested: the examples by hand with a gamepad, files dropped onto a window, links, and a shared game on another Mac
- [x] 6b. What an editor builds on: 30 December 2026, `c713d85`. Not tested: files that Tiled itself saved, the list of words of the system beside a box for text, and a screen with a notch
- [x] 6c. Shooters, and tools for developers: 30 December 2026, `c713d85`. Not tested: the raw way of a real mouse, and how kicks and shaking feel
- [x] 7. Browser: 30 December 2026, the commit after `a495d17`. Not tested: Firefox and Safari, sound by ear, a real gamepad, a finger, holding the pointer, and the page of a game on a real host
- [x] 8a. More physics: 30 December 2026, the commit after `91cde19`. Not tested: more than four fast cores, two machines that step the same world, and joints beside a rival. Known to be slow, or nearly a draw:
  hulls, compounds and hills beside the fastest rival, and long chains with heavy loads, which give way
- [x] 8b. What stands on it: 31 December 2026, the commit after `d038d05`. Not tested: cars and ragdolls by hand and by eye in a game that runs, figures with bones that are named in another language, cloth
  beside a rival. Known to be slow: a cloth of many thousand points (4.7 ms a step for 5,000)
- [x] 8c. Land, light, and work beside the game: 31 December 2026, the commit after `1d7237a`. Not tested: the tour by hand and by ear, land of more than 385 by 385 heights in a game that runs, Safari and Firefox, and mirrors, lamps
  and land beside a rival. Known to be slow: a lamp with shadows draws everything around it once more, and one that shines everywhere six times; changing land hands all of its heights to the physics again (1.4 ms for 385 by 385); and a browser, which has one thread,
  holds up a frame while it unpacks what was asked for
- [x] 9. Ways: 31 December 2026, the commit after `2d3bec7`. Not tested: crowds by eye in a game that runs, maps of large terrains and of figures made in a modelling program, crowds on stairs
  and bridges, and anything beside a rival. Known to be slow or weak: a changed map is merged anew as a whole, and two large streams that meet in a narrow gate get stuck
- [x] 14. Assets: 31 December 2026, the commit after `358cdc1`. Not tested: `.fbx` and `.stl` through Blender, `.dae`, which Blender 5 cannot read any more, a model that a program other than the tests made with pictures inside, ready pictures
  by eye on a card, and a game with many megabytes of pictures. Known to be slow or weak: packing BC7 takes one core for each picture, every run reads all sources to see what changed, a packed flat picture drawn at less than half its size may
  show its neighbour at the edge, and the files of small pictures go along beside the large ones

- [x] 16. Flat figures and light: 31 December 2026, the commits after `3b88896`. Not tested: the scene by hand in a window that runs, as only still pictures of it were looked at, a figure that a modelling program saved, a movement
  of a figure by eye, figures on stairs or lifts of a stage, lamps over a 3D picture, Safari and Firefox, and any card but that of an M5. Known to be slow or weak: figures bend on the processor, every lamp is worked out for every dot that it could
  reach, so many large lamps cost much (64 of them over a sheet of 1920 by 1200 take the card 7 ms), the shadows of each lamp are written anew in each frame, bumpy pictures cost one pass more, and a wall shorter than an 80th of its distance from a lamp may let light through

- [x] 18. Large worlds: 31 December 2026, the commits after `8b2b8c0`. `rubra measure island`: no frame over 16 ms on the way in six runs of four crossings each, the worst 3.6 ms, and 106 to 124 MB. Beginning takes at most 13.8 ms a frame. A program that was just built stuttered once, in a frame that compiled the shaders of the hero; stage 19 makes them with the first picture, which takes 234 ms then, and no later frame is over 16 ms. Not tested: the island
  by hand in a window that runs, a saved game on a disk (only in memory), the far view of a level with components of the game, many people near at once, a car on rough land, WebGL 2 or WebGPU beyond 40 seconds of walking, Safari and Firefox,
  and any card but that of an M5. Known to be slow or weak: in a browser there is no second thread, so a square is made within a frame, and some frames come late (3 of 2,400, the latest after 83 ms); the far group and the map of a square are
  made anew each time it comes back; ways across squares follow one gate to the next and can be longer than on a map of the whole; a map part is sewn to its neighbours over every rectangle

- [x] 19. Review and speed: built and measured on 1 January 2027, the commits from `a2506c0` on. On one thread no scene of `bench` is
  lost but the 4,000 boxes that fall over, which are for stage 20 as `better.rubble`. Not tested: Safari and
  Firefox, any card but that of an M5, anything by hand or by ear, more than four threads, the comments of `model`, `audio`, `draw`, `metal`, `camera`, `physics2d` and `scene2d` that no commit of
  this stage touched, and the times of `models.blood`, which were not measured again. Known to be slow or weak: 4,000 boxes that fall over (3.6 ms a step, 1.8 in the rival); four threads, which
  gain nothing below 2,500 patches of touch and 1.4 times with 4,000 boxes; the hall in a browser, 6% slower than on 30 December with WebGPU, which was not looked into; the first run of a program on a computer (239 ms for the first
  picture of the island, and 86 to 330 ms once at each change of scene of the tour); up to 26 ms that the game waits for a long crossfade of MP3; a cloth of 5,000 points (4.7 ms a step); and many large flat lamps (64 take the card 7 ms)
- [x] 12. Website: 2 January 2027, the commits after `3a27e42`, together with the first release, `0.1.0-alpha.1`. `rubra site` makes 90 pages from what the repository says, and `rubra check` looks at all of them in Chrome: three widths, the keyboard,
  the pyramid by mouse and by fingers, with WebGPU and WebGL 2. On the way ragdolls that never rested and things that went through the ground were found and mended, and Blood was raised to 0.0.30. Not tested: a real phone, Safari and Firefox, and a screen
  reader. Known to be weak: of the games on it only Breakout can be played with a finger

Next, in this order:

- [ ] 20. Tidy and easy to read: the code is in order since 2 January 2027, the commits from `e6f31dd` on. Folders by subject, no file over 400 lines but for one table, long functions divided but for those in
  [docs/structure.md](docs/structure.md), where to begin reading on the page of each package, and what was there twice kept once. Worlds, pictures, sounds and ways came out as before, to the last bit. `better.rubble` is done. Open is `better.columns`:
  columns of loose boxes lean until they fall, as contacts give way too much under so much weight. Six cures were tried, and none left everything else as it was

When Erdin says so:

- [ ] 10. Linux and Windows
- [ ] 11. Phones
- [ ] 13. Giving away
- [ ] 15. Editor
- [ ] 17. Services of phones

A stage is ticked when its "done when" in the roadmap was measured, all its lines in PARITY.md are ticked, the pages of its packages are complete, `check` passes, and it is committed. Next to it goes the date, the commit, what
could not be tested, and what is known to be slow.
