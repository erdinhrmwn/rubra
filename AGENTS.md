# Rubra

A game engine of modular packages in pure Blood, written from scratch: complete, faster than its rivals, and simple to use.

Where it stands is in [MILESTONES.md](MILESTONES.md). The rules, the packages and the stages are in [ROADMAP.md](ROADMAP.md), and its rules hold for
all work here.

When there is a folder `notes/`, read `notes/AGENTS.md` first. It has what only matters on this computer, and Git ignores it.

## Settled with the user
- **No feature gets lost.** [PARITY.md](PARITY.md) is the measure. Leaving out or changing one of its lines takes the user's yes.
- **The repository speaks only of Rubra.** Other projects are named in `bench/`, where its numbers are shown, and in licence notices, and nowhere else.
- **Every package is written anew**, with a page of its own in `pkg/NAME/README.md`. Before the code of a package its page gets what it is for
  and the smallest example; the rest at the end of the stage, after [docs/package-page.md](docs/package-page.md).
- **Blood's own first, then ours, then anybody else's.** In this order, and the next one only when the one before gives no solution:
  1. What comes with Blood: `std`, and the packages of Blood itself. Look with `blood pkg search` before writing something.
  2. Written here, in Blood, when it is missing there, not good enough or does not fit.
  3. A package from somebody else, as the last way out. It is pure Blood as well, and the page of the package that needs it says why the first two did not do.
- **Blood is raised step by step.** Look for a new version with `blood update --check` at the start of each session. Raise it one version at a time, in
  `workspace.blood` and `bench/workspace.blood`, and keep it only when `rubra check` passes.
- **Build first, speed last.** Stages 8a to 18 are built without racing anybody: no `rubra bench`, no `rubra measure`, and no work on speed. All of that is stage 19,
  with a review of the whole code. Until then each line of PARITY.md gets the test that would fail without it, and while building only the tests of what was changed run.
  Something slow that is noticed is written down in MILESTONES.md beside its stage, and mended at once only when a game no longer runs at 60 pictures a second.
- One stage at a time. At the end of each: tick off PARITY.md, finish the pages, bring MILESTONES.md up to date, say what was not tested and what is known to be slow, and
  ask for the commit.
- The first release is `0.1.0-alpha.1`, with the website, under MIT or Apache-2.0. It comes although one scene of `bench` is still lost (`better.rubble`), and its notes say so. Settled on 1 January 2027.
- One command in Blood does everything (build, check, measure), in place of scripts, a Makefile, Python, Node or Bun. Programs that drive a rival may be
  in the rival's language.
- Speak Indonesian with the user. Everything in the repository and on the screen of a game is in English.
- `rubra check` passes at the end of every stage, and `rubra lint` before any code is shown. After a change in `tools/`: `blood build tools.main -o rubra`.
- The remote is `origin`, `erdinhrmwn/rubra` on GitHub. Ask before each commit and each push. Working copies are made with `git coworktree add`.

## Read before
- **Each stage**: the lines of PARITY.md with its number.
- **The first Blood code of a session**: https://github.com/anomalyco/blood/blob/dev/skills/blood/SKILL.md. It follows branch `dev`; Rubra is pinned to the version in
  `workspace.blood`, whose compiler and `std.sig` are right when the two disagree.
- **Writing or moving any code**: [docs/style.md](docs/style.md) and [docs/structure.md](docs/structure.md).
- **The website, or anything that it will show**: [docs/website.md](docs/website.md).
- **Any claim about speed**: [bench/README.md](bench/README.md).
