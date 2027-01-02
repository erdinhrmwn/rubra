# Where everything is

What is marked with * is not there yet. The stage that brings it is in [ROADMAP.md](../ROADMAP.md).

```text
rubra/
├── README.md            what Rubra is, and how to begin
├── ROADMAP.md           why, the rules, the packages, the stages
├── MILESTONES.md        how far it is
├── PARITY.md            what it has to have, line by line
├── AGENTS.md            for coding agents. CLAUDE.md only loads it
├── CHANGELOG.md         what changed for games, from the first version on
├── LICENSE-MIT          the licence of Rubra, one of two that may be chosen
├── LICENSE-APACHE       and the other
├── LICENSE-UNICODE      that of the lists of Unicode
├── LICENSES.md          what others made, and under what
├── workspace.blood      names all packages, and the version of Blood
│
├── pkg/                 the engine: 26 packages, each in a folder of its own
│   ├── core/            the package `rubra.core`
│   │   ├── README.md    its page
│   │   ├── package.blood
│   │   ├── NAME.blood*  one subject in a file
│   │   ├── NAME_tests.blood*
│   │   └── examples/*   one small program for each thing it can do, where a page needs more than a few lines
│   └── input/ physics/ draw/ game/ …   the others, each the same way
│
├── examples/            whole programs. `rubra play NAME` plays one that is built, such as `coins`
├── games/*              games of whoever uses this folder. Git ignores it
├── tools/               the one command, `rubra`
│   └── ready/ site/ web/   making files ready, the website, and games for browsers
├── bench/               the rivals, and how far they are apart
│   └── rivals/          copies of their sources. Git ignores it
├── notes/               what only matters on one computer. Git ignores it
├── deps/*               fonts and other files made by others, each with its licence
├── site/                templates, style sheet and scripts of the website, see [website.md](website.md)
│   └── pyramid/         the game on its first page
├── docs/
│   ├── structure.md     this page
│   ├── style.md         how code is written
│   ├── package-page.md  what the page of a package says
│   ├── levels.md        how a level is written down
│   ├── website.md       what the website is, and how it is made
│   ├── guide/*          how to make a game, page by page
│   └── api/*            the functions of each package, made from the comments
└── dist/*               whatever is built, and in `share/` what is ready to be given away. Git ignores it
```

## Rules

- **A folder in `pkg/` is a package.** `pkg/physics` is the package `rubra.physics`. Its files say `namespace rubra.physics`, and a game writes `rubra.physics.World`. The folder leaves out
  `rubra`, as everything here is that already. Blood's own guide would have `pkg/rubra/physics`; `check`, `lint`, tests and games work the same without it, tried with 0.0.26.
- **Folders inside of a package have its namespace and no manifest.** They come when three or more files belong together, such as `physics/joints/`. What stays
  outside of them is where to begin reading: in `physics` the world, its bodies, and what a game tells them.
- **One subject in a file, and about 400 lines at most.** What games see comes first. No file is called `utils`, `common` or `misc`.
- **Tests lie beside the code.** `solver.blood` is tested by `solver_tests.blood`. What takes longer than a second goes into `soak` of the command.
- **Files for tests** lie in `testdata/` of their package, small, with a note on where they come from.
- **Dependencies go one way**, as the table of packages says. A game may name any package, and none of them knows about a game.
- **Only the packages for one system reach files, network and time**, and call the libraries of that system.
- **Nothing that is made is kept in Git**, but for `docs/api/`, so that it can be read on GitHub. `check` refuses it when it is out of date.

## Functions that stay long

A function of more than 60 lines is divided into steps, but for these:

| Function | Why it stays in one piece |
|---|---|
| `World.new` in `physics` and `physics2d` | one line for each field, with what it begins as |
| `Limbs.person` | the list of the sizes of a body |
| `lay_out` in `physics` and `physics2d` | what it works out all goes into one batch, and it is the busiest part of the beginning of a step |
| `hold_wheel` in `physics` | the forces on one wheel, each from the one before |
| `patch_of` in `physics2d` | most of it says what each field of a new patch is |
| `widest_edges` in `physics` | one loop over all pairs of edges, which is on the way of every two hulls that touch |
| `go_through` and `do_rarely` in `shader` | one branch for each step, on the busiest way of a shader on the CPU, where a call more would cost |
| `type_of_other_call` in `shader` | one branch for each function that every shader has |
| `Finder.find` in `nav` | one search, from where it begins to the way that it writes |
| `Effect.pass` in `draw2d` | one branch for each effect, which gives its numbers |
| `plural_form` in `ui` | one branch for each rule of a language |
| `hall` in `bench` | one scene, thing by thing |
| `tabs_of` in `tools` | one entry for each tab of bars on the first page |

A file over 400 lines stays whole when it is one table: `draw2d/fonts/unicode/joined_marks.blood`.

## A way through the whole engine

For somebody who wants to see how it all hangs together. Each step calls into the next, and the page beside it says what its package is for.

| Step | Read | Beside it |
|---:|---|---|
| 1 | [`examples/smallest/window/main.blood`](../examples/smallest/window/main.blood): a whole game. Each frame reads the keys, puts things into a picture and shows it | [macos](../pkg/macos/README.md) |
| 2 | [`pkg/scene/stage.blood`](../pkg/scene/stage.blood): the stage of a larger game, and what is a thing on it | [scene](../pkg/scene/README.md) |
| 3 | [`pkg/scene/steps.blood`](../pkg/scene/steps.blood): `Stage.advance` goes on by the time of a frame, and lets the physics take its steps | |
| 4 | [`pkg/physics/world.blood`](../pkg/physics/world.blood): the world of bodies, and `World.step` | [physics](../pkg/physics/README.md) |
| 5 | [`pkg/physics/steps.blood`](../pkg/physics/steps.blood): what one step does: who touches whom, the pushes, and the new places | |
| 6 | [`pkg/scene/looks.blood`](../pkg/scene/looks.blood): `Stage.draw` puts every thing with a look into a picture | |
| 7 | [`pkg/draw/picture.blood`](../pkg/draw/picture.blood): what a picture keeps of one frame | [draw](../pkg/draw/README.md) |
| 8 | [`pkg/draw/frame.blood`](../pkg/draw/frame.blood): how it is laid out for a card, leaving out what nobody sees | |
| 9 | [`pkg/metal/whole.blood`](../pkg/metal/whole.blood): the card draws it, pass after pass | [metal](../pkg/metal/README.md) |

## The command

`tools/` is `rubra` itself. [`main.blood`](../tools/main.blood) says what it can be asked, and each subject has a file or a folder.

| Where | What is done there |
|---|---|
| `main.blood` | the commands and their options, and `check` |
| `programs.blood` | running other programs, and reading and writing files |
| `api.blood`, `pages.blood`, `parity.blood`, `style.blood` | what `check` holds the repository to: `docs/api`, the code of the pages, PARITY.md, and the layout of files |
| `games.blood`, `starters.blood`, `share.blood` | beginning a game, playing it, and giving it to others |
| `ready/` | making the files of a game ready, begin at `ready.blood` |
| `site/` | the website, begin at `site.blood` |
| `web/` | games as pages for browsers, and a Chrome without a window, begin at `web.blood` |

## One package cannot hand on another

Tried with Blood 0.0.26: a game that names only `rubra` cannot use `rubra.physics`. It has to list each package that it uses. So the command writes that list when it begins a game, and
the package `rubra.game` holds what needs several of them at once.
