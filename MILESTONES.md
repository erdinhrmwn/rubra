# Milestones

What Rubra can be used for, and when. Each milestone is made of stages, whose content and tests are in [ROADMAP.md](ROADMAP.md).

**Now:** stages 0 and 1 are done, and stage 2 is begun.

- **There:** the command `rubra`; the comparison with the rivals in `bench/`; `rubra.core`, `rubra.physics` and `rubra.character`; `rubra measure`, which plays for hours and looks where
  things end up.
- **Measured:** on one thread, faster than every rival in all nine scenes of physics, with rays, and in making, finding and changing entities. Moving many of them is a draw. The numbers are on the pages of the packages.
- **Next:** stage 2, whose first five parts of six are built. `rubra.shader` turns WGSL into what Metal wants, `rubra.draw` puts shapes, an eye, lamps, materials, shadows, a sky and fog into a picture, with glass, particles, trails, marks, lines, water and shaders of the game, and `rubra.metal` draws
  that. `rubra.input` has what the player does, `rubra.macos` the window and the loudspeaker, and `rubra new` and `rubra play` begin and play a game. A hall to measure pictures with is in `bench/`. Rubra draws it in 2.02 ms and the rival in 4.33 ms at its fastest, with the same picture. Shaking a gamepad was never tried on a
  real one. `rubra.audio` (stage 5) and `rubra.model` (stage 3) are built and tested already, as they need nothing of it, but not measured.

| Milestone | Stages | Proof | State |
|---|---|---|---|
| 1. It stands | 0, 1 | The towers and pyramids of `bench` stay up, in less time than in the fastest rival there, on one thread | done |
| 2. A game on the Mac | 2 to 6 | The game "Collect the Balls", in few lines | begun |
| 3. The same game in a browser | 7 | It plays there without a change to the game | not begun |
| 4. All that a game needs | 8, 9 | Every line of [PARITY.md](PARITY.md) is ticked but those of stages 10 to 12 | not begun |
| 5. For everyone to see | 12 | The website, with games that run in it. It can come right after milestone 3 | not begun |
| 6. Other systems | 10, 11 | The demo runs on real Linux and Windows machines, and on real phones | not begun |

A release comes after milestone 4 at the earliest, and only if Rubra is faster than its rivals in the table that `bench` prints.

## Stages

- [x] 0. Foundation: 29 December 2026, `2818f18`
- [x] 1. Core and physics: 29 December 2026, `f633372`. Not tested: more than one thread, which comes in stage 8
- [ ] 2. Shader and picture
- [ ] 3. Models
- [ ] 4. 2D
- [ ] 5. Sound
- [ ] 6. Games
- [ ] 7. Browser
- [ ] 8. More physics
- [ ] 9. Ways
- [ ] 10. Linux and Windows
- [ ] 11. Phones
- [ ] 12. Website

A stage is ticked when its "done when" in the roadmap was measured, all its lines in PARITY.md are ticked, the pages of its packages are complete, `check` passes, and it is committed. Next to it goes the date, the commit, and what
could not be tested.
