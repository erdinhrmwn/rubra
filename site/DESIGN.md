# How the website looks

It begins from [docs/website.md](../docs/website.md), which says what the site is for and what it has to keep to. Here is what its style sheet follows.

## The idea

**The floor is red, and everything stands on it.** Rubra means red. In the scene on the first page a tower of off-white boxes stands on a red floor in the dark, and that floor goes on below it as
the red band with the command to begin. It is the only large red surface of the site. Elsewhere red is small: where one is, and what belongs to Rubra in a chart.

**The sign** is three boxes on top of each other, each a little out of line, the lowest one red. It is drawn in SVG with no more than three shapes, and is the icon of the page as well.

## Colours

| Name | Value | For |
|---|---|---|
| `--ground` | `#0a0a0a` | behind everything |
| `--raised` | `#131312` | code, the box of the search, the row under the mouse |
| `--rule` | `#242421` | lines of one dot between things. No boxes around things, and no shadows |
| `--ink` | `#e8e6e1` | text and headings |
| `--quiet` | `#a3a19b` | what stands beside: dates, units, captions. Nothing darker than `#8a8a8a` is ever text |
| `--red` | `#dc1f3a` | the floor, bars of Rubra, the lowest box of the sign, the mark beside the current page |
| `--red-text` | `#f43250` | red words, and the outline of what has the focus |
| on `--red` | `#ffffff` | text on the band, which has 4.9 to 1 |

There is one look, a dark one. `color-scheme: dark` says so to the browser.

## Type

| | Face | Size and line |
|---|---|---|
| The name on the first page | Sofia Sans Extra Condensed 800 | `clamp(7rem, 24vw, 20rem)`, line 0.78, letters 0.01em closer |
| `h1` | the same | `clamp(2.75rem, 6vw, 4.5rem)`, line 0.95 |
| `h2` | the same | `2.25rem`, line 1, 3.5rem above and 1rem below |
| `h3` | the font of the system, 650 | `1.125rem` |
| Text | the font of the system | `1.0625rem`, line 1.6, at most 70 letters wide |
| Code, and names of packages and functions | JetBrains Mono 400 | `0.875rem`, line 1.6 |

Headings are written as sentences, never in capitals. Numbers in tables and charts stand below each other (`tabular-nums`), to the right. Headings wrap evenly (`text-wrap: balance`).

## Distances

One scale: 0.25, 0.5, 1, 1.5, 2.5, 4 and 6.5 rem. What belongs together is closer than what does not. Corners are square everywhere, as boxes are. Everything lies in 1,200 dots with at least 1.25 rem at the sides.

## Pages of text

A rail of 250 dots to the left holds the pages of that part, in lower case as they are called, and below the current one its own headings. To the right is the text. Under 900 dots of width the rail becomes one button, "Pages",
above the text, made of `<details>`, so that it works without a script. Wide tables and code scroll by themselves and never the page. At the foot of each page are the one before and the next, and where its words lie in the repository.

Functions in `/api/` are a list: the name as a heading with a link to itself, the declaration, then what the comment says, with a rule between them.

## The first page, from the top

1. A thin bar: the sign and the name, then Guide, Packages, Functions, Demos, Benchmarks, Progress, and the search.
2. **The scene**, as high as the window less the bar, and never lower than 520 dots. The name lies over its lower left in `--ink`, and below it one sentence and "Push it over". The tower stands right of the middle, and on a phone above
   the words. Small, at the lower right: how many boxes still stand, "Build it again" and "Stop".
3. **The red band**: how to begin, with one box to copy from and two tabs above it, "For me" and "For an agent".
4. **How fast**: bars for eight scenes, Rubra and both rivals, the longest bar of each scene as wide as the column. One that Rubra loses is among them, and says so. Below it the date, the machine, and a link to all numbers.
5. **What is in it**: the packages in a list of two columns, each with its one sentence.
6. **A whole game**: the smallest one as code, beside a picture of what it shows.
7. **How far it is**: how many of its features are there, what cannot be done yet, and that no licence is chosen.
8. The foot: that it is written in Blood, the licences of the fonts, and that the site sets no cookies and counts nobody.

No part has a small line in capitals above its heading, no part is numbered, and nothing slides or fades in when it is scrolled to. The one thing that moves is the scene.

## What moves

Links and buttons change colour at once. The scene stands still until somebody starts it when the computer asks for less movement, and a picture of it is there then, as where it cannot run.
What has the focus gets an outline of 2 dots in `--red-text`, 3 dots away from it; on red it is white.

## Words

As on the pages of the repository: short, plain, and only what is so. No word that praises. A button says what it does, and the message after it uses the same word. A number has its unit, its date and its machine close by.
