# Rubra

A complete game engine for 2D and 3D, made of small packages in pure [Blood](https://blood-lang.org). A game takes only the packages that it needs.

> **It is not finished.** Small games for the Mac can be made, played and given to others. What is missing stands in [PARITY.md](progress/index.md), and [MILESTONES.md](progress/index.md) says how far it is.

## What it is meant to be

- **Complete:** 2D and 3D, physics, sound and models, and levels, saved games and menus as well. [PARITY.md](progress/index.md)
  lists it all, checked against every public function.
- **Fast, and measured:** beside its rivals, with one command, also where it loses.
- **Steady:** boxes that are stacked stay stacked.
- **Pure Blood:** no C, also for the window, the picture and the sound.
- **Simple:** the smallest game stays under 40 lines.

## Begin

You need a Mac with an Apple chip, [Blood](https://blood-lang.org) 0.0.30, and Apple's command line tools. In a terminal, once:

```bash
git clone https://github.com/erdinhrmwn/rubra
cd rubra
blood toolchain install 0.0.30
BLOOD_TOOLCHAIN=0.0.30 blood build tools.main -o rubra && ./rubra install
```

Rubra is made for Blood 0.0.30, and a newer Blood can refuse it. So the third line gets that version when you do not have it, and `BLOOD_TOOLCHAIN=0.0.30` in front of the fourth says to take it. `rubra` does the same from then on.

Apple's tools come with `xcode-select --install`. The last command makes a link to `rubra` in `~/.local/bin`. When your shell does not look there, write `./rubra` in the folder `rubra` instead.

| | |
|---|---|
| `rubra play coins` | plays [Coins](demos/coins/index.md), a whole game in one file |
| `rubra new first` | begins a game of your own in `games/first`: somebody who runs and jumps, with menus and a test. With `--flat` it is seen from the side |
| `rubra play first` | builds it and plays it |
| `rubra test first` | lets its tests play it, without a window |
| `rubra share first` | makes one file of it for others. [This page](docs/share/index.md) says what macOS asks of them |
| `rubra serve first` | plays the same game in a browser. `rubra share first --web` packs [that page](packages/web/index.md) for a host of games |

For a browser, `serve` and `share --web` also need `wasm-ld`: `brew install lld` brings it, and whoever has Rust has it already.

[The guide](docs/index.md) goes on from there, page by page. `rubra bench` times Rubra beside the engines that it has to beat, and needs [some things more](benchmarks/index.md).

## Where things are

| | |
|---|---|
| [CHANGELOG.md](changelog/index.md) | what changed, version by version |
| [MILESTONES.md](progress/index.md) | what is done, and what comes next |
| [ROADMAP.md](https://github.com/erdinhrmwn/rubra/blob/main/ROADMAP.md) | why, the rules, the packages, the stages and the risks |
| [PARITY.md](progress/index.md) | the features to cover, and which are there |
| [ROADMAP.md, Packages](packages/index.md) | the 26 packages, each with a page of its own in `pkg/` |
| [docs/structure.md](https://github.com/erdinhrmwn/rubra/blob/main/docs/structure.md), [docs/style.md](https://github.com/erdinhrmwn/rubra/blob/main/docs/style.md) | where everything is, and how code is written |
| [docs/website.md](https://github.com/erdinhrmwn/rubra/blob/main/docs/website.md) | what the website is. `rubra site` writes it to `dist/site` and shows it |
| [docs/package-page.md](https://github.com/erdinhrmwn/rubra/blob/main/docs/package-page.md) | what such a page has to say |
| [docs/guide/](docs/index.md) | how to make a game, page by page |
| [examples/](demos/index.md) | what can be made with it, from which stage on |
| [AGENTS.md](https://github.com/erdinhrmwn/rubra/blob/main/AGENTS.md) | for coding agents |

## Licence

MIT or Apache-2.0, whichever you choose.

The texts are [LICENSE-MIT](https://github.com/erdinhrmwn/rubra/blob/main/LICENSE-MIT) and [LICENSE-APACHE](https://github.com/erdinhrmwn/rubra/blob/main/LICENSE-APACHE). [LICENSES.md](https://github.com/erdinhrmwn/rubra/blob/main/LICENSES.md) lists what others made that is in the repository.
