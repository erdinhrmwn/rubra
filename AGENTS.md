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
- **Blood's own packages come first.** Look with `blood pkg search` before writing something. Only what is not good enough there, or does not fit, is
  written here.
- **Blood is raised step by step.** Look for a new version with `blood update --check` at the start of each session. Raise it one version at a time, in
  `workspace.blood` and `bench/workspace.blood`, and keep it only when `rubra check` passes and `rubra bench` is not slower.
- One stage at a time. At the end of each: measure, tick off PARITY.md, finish the pages, bring MILESTONES.md up to date, say what was not tested, and ask for
  the commit.
- No release and no "alpha" label before Rubra is faster than its rivals.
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
