# The page of a package

Every package has one page, `pkg/NAME/README.md`, for somebody who takes this package and no other. It is written in two goes:

1. **Before the code of its stage:** what it is for, and the smallest example. If that example is hard to read, the package is changed and not the example.
2. **At the end of the stage:** everything else, from what was built and measured.

It says how to use the package. Three things live elsewhere, and the page links to them:

- every function, in `docs/api/NAME.md`, which is made from the comments in the code
- games that use several packages, in `docs/guide/`
- what is still to come, in [PARITY.md](../PARITY.md)

Every piece of Blood on the page is compiled by `check`. One that shows a mistake on purpose is marked as text and not as Blood.

## The outline

Copy what is between the lines, and leave out a heading that has nothing to say.

---

# rubra.NAME

One or two sentences: what it does for a game. Then one on when a game does not need it.

## Smallest example

A whole program that runs, with what it prints or shows. No more than 20 lines, or 40 when it opens a window.

## What it can do

One heading for each thing that a game wants to do, named after that and not after a type: "Make a door that swings", not "HingeJoint". Under each a few lines of
Blood, and what to watch out for.

## Limits

Largest numbers, sizes and speeds, what happens beyond them, and systems on which it does not work or was not tried.

## How fast it is

The table that `bench` prints for this package, with the date, the machine and the versions. Rivals stand beside it, also where they win.

## Where to begin reading

For those who read the code: three to six files in order, each with a link and one sentence, then one line for each folder. Two or three files
are enough in a small package.

## What it needs

The packages of Rubra that come with it.

## What is missing

The names of its lines in PARITY.md that are not ticked, each with its stage. Nothing here once all are.

---
