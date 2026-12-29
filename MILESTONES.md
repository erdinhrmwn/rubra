# Milestones

What Rubra can be used for, and when. Each milestone is made of stages, whose content and tests are in [ROADMAP.md](ROADMAP.md).

**Now:** stages 0 to 5 are built, and one line of stage 1 is open again: `better.fast`, until the pit of 2,000 things in 2D takes less time than in the rival. It is a draw now.

- **There:** the command `rubra`; the comparison with the rivals in `bench/`; `rubra.core`, `rubra.physics` and `rubra.character`; pictures with `rubra.shader`, `rubra.draw` and
  `rubra.metal`, and the same ones on the CPU with `rubra.headless`; models with `rubra.model`, whose figures bend on the card and walk without sliding feet; flat pictures, text and effects with `rubra.draw2d`, and flat physics with joints and runners
  with `rubra.physics2d`; sound and music with `rubra.audio`, mixed on a thread of its own; `rubra.input`, `rubra.camera`,
  and a window, sound and files on a Mac with `rubra.macos`. `rubra new` and `rubra play` begin and play a game.
- **Measured:** on one thread, faster than every rival in all nine scenes of physics, with rays, and in making, finding and changing entities. Moving many of them is a draw. The hall in
  `bench/` with 100 figures that bones bend takes 2.46 ms for a picture, and 4.26 ms in the rival at its fastest. Flat physics is faster in six of seven scenes and a draw in the pit, and 20,000 sprites with 200 texts are a draw with the rival at its fastest,
  which draws them without smooth edges. The numbers are on the pages of the packages.
- **Next:** stage 6a, games.

| Milestone | Stages | Proof | State |
|---|---|---|---|
| 1. It stands | 0, 1 | The towers and pyramids of `bench` stay up, in less time than in the fastest rival there, on one thread | done but for `better.fast` |
| 2. A game on the Mac | 2 to 6a | The game "Collect the Balls", in few lines | begun |
| 3. The same game in a browser | 7 | It plays there without a change to the game | not begun |
| 4. All that a game needs | 6b, 6c, 8, 9 | Every line of [PARITY.md](PARITY.md) is ticked but those of stages 10 to 18 | not begun |
| 5. For everyone to see | 12 | The website, with games that run in it. It can come right after milestone 3 | not begun |
| 6. Other systems | 10, 11 | The demo runs on real Linux and Windows machines, and on real phones | not begun |
| 7. Made by sight, and given away | 13 to 15 | A level made in the editor, in an `.app` that opens on another Mac. Stage 13 can come right after milestone 2, and 14 and 15 after milestone 3 | not begun |
| 8. Flat games for phones | 16, 17 | A flat game with figures that bend, on a real phone, with something to buy in it | not begun |
| 9. A large world | 18 | An island of 2 by 2 km that is crossed without a loading screen | not begun |

A release comes after milestone 4 at the earliest, and only if Rubra is faster than its rivals in the table that `bench` prints.

## Stages

- [x] 0. Foundation: 29 December 2026, `2818f18`
- [ ] 1. Core and physics: 29 December 2026, `f633372`. Open again since 30 December 2026: `better.fast` counts for flat physics as well, where one scene of seven is a draw.
  Not tested: more than one thread, which comes in stage 8
- [x] 2. Shader and picture: 29 December 2026, `6747256`. Not tested: shaking a real gamepad, a display with more colours than usual by an instrument, fingers on a real
  screen, and any card but that of an M5
- [x] 3. Models: 29 December 2026, `d35ef4c`. Not tested: cards that lack BC or ASTC, how long reading files takes, and feet in curves
- [x] 4. 2D: 30 December 2026, the commit after `799f1bd`. Not tested: runners beside a rival, writing of India, letters in colours, any card but that of an M5, joints in a world that counts in dots, and
  steps of changing length with joints
- [x] 5. Sound: 30 December 2026, the commit after `4225a92`. Not tested: how late a sound is with a microphone, and loudspeakers without a wire
- [ ] 6a. Games
- [ ] 6b. What an editor builds on
- [ ] 6c. Shooters, and tools for developers
- [ ] 7. Browser
- [ ] 8. More physics
- [ ] 9. Ways
- [ ] 10. Linux and Windows
- [ ] 11. Phones
- [ ] 12. Website
- [ ] 13. Giving away
- [ ] 14. Assets
- [ ] 15. Editor
- [ ] 16. Flat figures and light
- [ ] 17. Services of phones
- [ ] 18. Large worlds

A stage is ticked when its "done when" in the roadmap was measured, all its lines in PARITY.md are ticked, the pages of its packages are complete, `check` passes, and it is committed. Next to it goes the date, the commit, and what
could not be tested.
