# Rubra

A complete game engine for 2D and 3D, made of small packages in pure [Blood](https://blood-lang.org). A game takes only the packages that it needs.

> **It is not finished.** Small games for the Mac can be made, played and given to others. What is missing stands in [PARITY.md](PARITY.md), and [MILESTONES.md](MILESTONES.md) says how far it is.

## What it is meant to be

- **Complete:** 2D and 3D, physics, sound and models, and levels, saved games and menus as well. [PARITY.md](PARITY.md)
  lists it all, checked against every public function.
- **Fast, and measured:** beside its rivals, with one command, also where it loses.
- **Steady:** boxes that are stacked stay stacked.
- **Pure Blood:** no C, also for the window, the picture and the sound.
- **Simple:** the smallest game stays under 40 lines.

## Begin

You need a Mac with an Apple chip, [Blood](https://blood-lang.org) 0.0.28, and Apple's command line tools. In this folder, once:

```bash
blood build tools.main -o rubra && ./rubra install
```

| | |
|---|---|
| `rubra play coins` | plays [Coins](examples/coins/README.md), a whole game in one file |
| `rubra new first` | begins a game of your own in `games/first`: somebody who runs and jumps, with menus and a test. With `--flat` it is seen from the side |
| `rubra play first` | builds it and plays it |
| `rubra test first` | lets its tests play it, without a window |
| `rubra share first` | makes one file of it for others. [This page](docs/guide/share.md) says what macOS asks of them |
| `rubra serve first` | plays the same game in a browser. `rubra share first --web` packs [that page](pkg/web/README.md) for a host of games |

[The guide](docs/guide/README.md) goes on from there, page by page. `rubra bench` times Rubra beside the engines that it has to beat, and needs [some things more](bench/README.md).

## Where things are

| | |
|---|---|
| [MILESTONES.md](MILESTONES.md) | what is done, and what comes next |
| [ROADMAP.md](ROADMAP.md) | why, the rules, the packages, the stages and the risks |
| [PARITY.md](PARITY.md) | the features to cover, and which are there |
| [ROADMAP.md, Packages](ROADMAP.md#packages) | the 26 packages, each with a page of its own in `pkg/` |
| [docs/structure.md](docs/structure.md), [docs/style.md](docs/style.md) | where everything is, and how code is written |
| [docs/website.md](docs/website.md) | what the website is to be. `rubra site` writes its pages to `dist/site` and shows them |
| [docs/package-page.md](docs/package-page.md) | what such a page has to say |
| [docs/guide/](docs/guide/README.md) | how to make a game, page by page |
| [examples/](examples/README.md) | what can be made with it, from which stage on |
| [AGENTS.md](AGENTS.md) | for coding agents |

## Licence

Not chosen yet. Until then all rights are reserved.
