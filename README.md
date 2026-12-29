# Rubra

A complete game engine for 2D and 3D, made of small packages in pure [Blood](https://blood-lang.org). A game takes only the packages that it needs.

> **No game can be made with it yet.** There is a plan, a list of features, the command to work with, and a benchmark of the engines that Rubra has to beat.
> [MILESTONES.md](MILESTONES.md) says how far it is.

## What it is meant to be

- **Complete:** 2D and 3D, physics, sound and models, and levels, saved games and menus as well. [PARITY.md](PARITY.md)
  lists it all, checked against every public function.
- **Fast, and measured:** beside its rivals, with one command, also where it loses.
- **Steady:** boxes that are stacked stay stacked.
- **Pure Blood:** no C, also for the window, the picture and the sound.
- **Simple:** the smallest game stays under 40 lines.

## What can be run today

The benchmark of the engines that Rubra has to beat, with how far they are apart. It needs a Mac with Apple silicon, Blood 0.0.26, Cargo, `clang++`, and the copies that
[bench/README.md](bench/README.md) tells how to get.

```bash
blood build tools.main -o rubra && ./rubra install
rubra bench build
rubra bench
```

## Where things are

| | |
|---|---|
| [MILESTONES.md](MILESTONES.md) | what is done, and what comes next |
| [ROADMAP.md](ROADMAP.md) | why, the rules, the packages, the stages and the risks |
| [PARITY.md](PARITY.md) | the features to cover, and which are there |
| [ROADMAP.md, Packages](ROADMAP.md#packages) | the 26 packages, each with a page of its own in `pkg/` |
| [docs/structure.md](docs/structure.md), [docs/style.md](docs/style.md) | where everything is, and how code is written |
| [docs/website.md](docs/website.md) | what the website will be |
| [docs/package-page.md](docs/package-page.md) | what such a page has to say |
| [docs/guide/](docs/guide/README.md) | how to make a game, page by page |
| [examples/](examples/README.md) | what can be made with it, from which stage on |
| [AGENTS.md](AGENTS.md) | for coding agents |

## Licence

Not chosen yet. Until then all rights are reserved.
