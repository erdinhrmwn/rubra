# How the website looks

It begins from [docs/website.md](../docs/website.md), which says what the site is for and what it has to keep to. Here is what its style sheet follows.

Rubra is written in Blood, and its site belongs to the family of sites about Blood: a nearly black page, one red, one monospaced face, words in lower case, red marks as if stamped by hand, a column of headings to the left, and
things to try to the right. The name, the sign, the words, the scenes and every line of its style and code are its own.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

- Colour: one red on a nearly black page, so that what is red is what to look at.
- Type: one monospaced face for words and code, as the site is about a language and its code.
- Layout: a name to the left and the thing to the right, so that every section is read the same way.
- Halftone: pictures of dots stand for scenes, so that a picture is not taken for a game that runs.
- Arrows: a link that leads on to another page has one, and a button that does something here has none.

## Colours

| Name | Value | For |
|---|---|---|
| `--ground` | `#0a0a0a` | behind everything |
| `--raised` | `#131312` | the box to copy from, code on pages of text, the search |
| `--rule` | `#242421` | lines of one dot. No shadows, no round corners |
| `--ink` | `#e8e6e1` | words that matter: the sentence at the top, names, code |
| `--quiet` | `#8f8d88` | words around them. Nothing darker is ever text |
| `--red` | `#e84252` | the name, marks, links that lead on, bars of Rubra, words of the language in code |
| `--sand` | `#c9b78a` | text in quotation marks in code, and nothing else |
| `--edge` | `#6d6b67` | edges that say something: below a tab, around the search |

On a red mark the words are `--ground`. There is one look, a dark one, and `color-scheme: dark` says so.

## Type

Everything on the first page is JetBrains Mono, `0.955rem` on lines of `1.65`, and in lower case, but for what a name or a unit needs. Names of sections and of tabs are in capitals with `0.04em` between the letters, sections at
`1.2rem`. The name at the top, and the `h1` and `h2` of pages of text, are Sofia Sans Extra Condensed 800 in capitals: the name `clamp(4rem, 9vw, 5.5rem)`, `h1` `clamp(2.75rem, 5vw, 4rem)`, `h2` `2rem`, all on lines of 1.

Pages of text are for reading long: their text is the font of the system, `1.0625rem` on lines of `1.6`, 65 to 72 letters wide. Rails, tables of functions, labels and code stay monospaced. No ligatures.

## Marks

A **mark** is a red bar behind a few words in capitals, such as ` STEADY STACKS `. Its edges are a little torn, by masks of the style sheet that all of them share, three shapes in turn, so that no two are the same in a row. The words in it stay sharp. A sentence has at most two.
The line under the tab that is chosen is torn in the same way, and the others have a plain grey one. The sign is three boxes on top of each other, a little out of line, torn like the marks, in red.

## Halftone

Pictures are of dots for the pyramid, the scenes of the physics and the crate: black and off-white, and red for the one thing that is talked about, in a fixed pattern of 4 by 4 (an ordered dither) with dots of 2 by 2 points. The scene at the top is drawn that way by Rubra itself, with an effect of its own in WGSL, and so are the pictures that stand for
those scenes until they run. Such a picture is taken without what the game writes over it, close to what its section is about, and what is like the rest of its row, such as sky and floor, stays black. A picture of a game is the game as it looks, in colour, 640 by 400 and under 40 KB, as dots of it say little. Bars of Rubra are red with that pattern at their end, and lie on a track of thin slanted lines. A game that is being played looks as it is, with its colours.

## The first page

Everything lies in 1,280 dots with 48 at the sides, and 20 on a phone. From the top:

1. **The corner**, to the right and always in reach: `guide`, `packages`, `functions`, `demos`, `progress`, `search` and `github`, small and quiet. On a phone it is one row that scrolls behind `search`, which stays first, and fades at the right while there is more.
2. **The top**, two halves. Left: the version and that of Blood in small; the sign and RUBRA in red; the sentence, with marks; one line that begins in red with "early alpha." and says what it cannot do; two tabs, AGENT and TERMINAL, with one box to copy from; and links that lead on, each with an arrow.
   Right: **the pyramid** of 210 boxes, about 480 points wide, in halftone, on a floor of red dots, without a frame, its boxes in two tones in turn with a dark gap, with three thin lines that each end on a box, and go when boxes have been hit: `210 boxes`, `nothing glued`, and how many still stand. Under it two tabs, HALFTONE and AS IT IS, and one line: how many stand, and "▸ click or tap a box to throw a ball at it". On a phone it comes after the box, as wide as the phone.
3. **Sections**, each with a rule above it, 6 rem apart. Left, in 250 dots: its name, two or three sentences, one of them with a mark when there is a number worth one, and a link. Right: tabs, one line that says what is seen in quiet words and, after a small red triangle, what to try in bright ones, then the thing itself, then the code that does it.

| Section | Tabs | The thing |
|---|---|---|
| REALLY FAST | physics, joints, pictures, flat, sound, browser, threads | rows with a bar, how much faster, and both numbers, as in the tables of `bench`. Where Rubra loses, the row says "slower" in the same place and size |
| PHYSICS | ragdolls, cloth, car, joints | that scene of the tour, which begins with a click |
| A GAME IN 20 LINES | 3D, flat | the smallest game, running, with its whole code |
| ONE GAME, EVERYWHERE | macOS, browser, test | Coins, with the lines that begin it in each of the three |
| LARGE WORLDS | the island | the island, which begins with a click |
| GAMES | the five games | picture, name, one sentence, and a link to its page |
| WHAT IS IN IT | there, not there yet | the packages with their sentence. What has no code yet is only under the second tab |
| HOW FAR IT IS | | lines that are done, of all; what is not there; the licence |

4. **The foot**: that it is written in Blood, the licences, `llms.txt`, and that the site sets no cookies and counts nobody.

Only one scene runs at a time. Starting one puts the others to rest, and each says so.

## Pages of text

A bar with the sign and the name in red to the left, and the same links as in the corner to the right. Below it three columns: the pages of this part in groups (250 dots), the text, and "ON THIS PAGE" with its headings (200 dots), where the one that is read is red. Under 1,100 dots the last one
goes away, and under 900 the first becomes the button "pages". A page begins with its name, its first paragraph a little larger, and a rule.

## What moves

The scene, and nothing else by itself. Tabs, links and buttons change at once. The scene stands still until somebody starts it when the computer asks for less movement, and its picture is there then, as where it cannot run. What has the focus gets an outline of 2 dots in `--ink`, 3 dots away.

Tabs are real ones: arrows go from one to the next, and without a script all of their contents stand below each other.

## Words

Short, plain, and only what is so. No word that praises, no "stupidly". A button says what it does. A number has its unit, and its date and machine close by.
