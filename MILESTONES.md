# Milestones

What Rubra can be used for, and when. Each milestone is made of stages, whose content and tests are in [ROADMAP.md](ROADMAP.md).

**Now:** stage 1 is built and measured. Four of its lines in PARITY.md are open.

- **There:** the command `rubra`; the comparison with the rivals in `bench/`; `rubra.core`, `rubra.physics` and `rubra.character`; `rubra measure`, which plays for hours and looks where
  things end up.
- **Measured:** faster than every rival in all six scenes, with rays and with entities, on one thread. The numbers are on the pages of the packages.
- **Left of stage 1:** `better.right`, as boxes end up 10.0 cm from the rival in the pyramid of 465 and 7.4 cm in the tower of 40, where 5 cm are allowed; and `physics.shapes`, `physics.casts`
  and `physics.characters`, of which only the parts for stage 8 are missing.
- **Next:** stage 2. `rubra.audio` (stage 5) and `rubra.model` (stage 3) are built and tested already, as they need nothing of it, but not measured.

| Milestone | Stages | Proof | State |
|---|---|---|---|
| 1. It stands | 0, 1 | The towers and pyramids of `bench` stay up, in less time than in the fastest rival there, on one thread | begun |
| 2. A game on the Mac | 2 to 6 | The game "Collect the Balls", in few lines | not begun |
| 3. The same game in a browser | 7 | It plays there without a change to the game | not begun |
| 4. All that a game needs | 8, 9 | Every line of [PARITY.md](PARITY.md) is ticked but those of stages 10 to 12 | not begun |
| 5. For everyone to see | 12 | The website, with games that run in it. It can come right after milestone 3 | not begun |
| 6. Other systems | 10, 11 | The demo runs on real Linux and Windows machines, and on real phones | not begun |

A release comes after milestone 4 at the earliest, and only if Rubra is faster than its rivals in the table that `bench` prints.

## Stages

- [ ] 0. Foundation
- [ ] 1. Core and physics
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
