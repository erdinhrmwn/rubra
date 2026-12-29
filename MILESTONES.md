# Milestones

What Rubra can be used for, and when. Each milestone is made of stages, whose content and tests are in [ROADMAP.md](ROADMAP.md).

**Now:** stage 0 is nearly done, and stage 1 is under way.

- **There:** the command `rubra` with `check`, `lint`, `test`, `pages`, `docs`, `bench` and `install`; the comparison with the rivals
  in `bench/`; `rubra.core`, but for the bodies that go along with a tree.
- **Left of stage 0:** `tool.measure`. `bench` measures the entities of Rubra beside a rival, and its physics as soon as `rubra.physics` can step a world. Where things
  end up beside a rival, and hours of play, are missing as well.
- **Next:** `rubra.physics`, then `rubra.character`.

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
