# The website

What the website of Rubra will be.

## For whom

1. Somebody who wonders whether to make a game with Rubra. They see one running within seconds, and what it costs.
2. Somebody who makes one, and looks something up.
3. A coding agent, which reads the same as plain text.

## Pages

| Page | What | Where it comes from |
|---|---|---|
| `/` | a scene drawn by Rubra itself, to touch and turn; how to begin; how fast; what is in it | written for the site |
| `/docs/` | the guide, and how the files of levels are written | `docs/guide/`, `docs/levels.md` |
| `/packages/NAME/` | one page for each package | `pkg/NAME/README.md` |
| `/api/NAME/` | its functions, with search | `docs/api/` |
| `/demos/` | games and scenes that run in the page, each with its source | `examples/`, built for the web |
| `/benchmarks/` | all numbers, also where Rubra loses, with how to repeat them | `bench/README.md`, and the tables in `ROADMAP.md` |
| `/progress/` | how far it is | `MILESTONES.md` and `PARITY.md` |
| `/changelog/` | what changed. It comes with the first version, as `CHANGELOG.md` does | `CHANGELOG.md` |
| `/llms.txt`, `/llms-full.txt` | the same for agents | made from all of the above |

**What is for those who work on the repository stays away**, such as the stage from which something is there. One file, `tools/site_left_out.blood`, says what that is.

**Nothing is written twice.** What the repository says is where the site takes it from. Only the first page has words of its own. A number on the site is read from the table in which it stands, with
its date and machine, and when that table no longer has it the site is not built.

## How it looks

- nearly black ground (`#0a0a0a`), off-white ink (`#e8e6e1`), greys, thin rules (`#242421`) in place of boxes and shadows
- one red, `#dc1f3a`. The name means red, so it may cover a whole surface
- narrow headings; code and small labels in a monospaced face
- about 1,200 pixels wide, with a rail of 250 pixels for headings
- **The first screen is a game:** a tower of 40 boxes that stands, and that anyone may knock over. It says what no sentence can.
- the name, one sentence, and a box to copy the command from, for a person or for an agent
- bars that show how far rivals are apart, soon after that
- **A name and a sign of its own,** and its own words, pictures and style sheet
- It credits Blood, which it is written in.

The visual design itself is in [site/DESIGN.md](../site/DESIGN.md). It begins from this page.

## What it has to keep to

- **Readable:** text has a contrast of 4.5 to 1 at least. `#dc1f3a` on `#0a0a0a` has 4.05, which is enough for large type and not for text. Small red text takes a brighter one, such as
  `#f43250` with 5.11. Greys darker than `#8a8a8a` are for decoration.
- **For everyone:** all of it works with the keyboard, and stands still for those who asked their computer for less movement. The scene on the first page has a button to stop it, and a picture in
  its place where it cannot run.
- **Light:** the words are there before any script. The first page has at most 100 KB before the scene, which loads after it. Fonts are kept on the site, with their licences.
- **On a phone** as well as on a desk.
- **Quiet:** no cookies, no counting of visitors, nothing loaded from elsewhere.

## How it is made

Plain files, written into `dist/site` by the one command from Markdown and a few templates in `site/`. That keeps to the rule that everything is Blood; `md` and `html` are packages of Blood. The
scene and the demos are the games that `rubra.web` builds. It can lie on any host for plain files, in any folder of it. Only the page for a
missing address, `404.html`, leads to the top of the host, as no relative link can be right there: a site that lies in a folder needs its own.

## When

Stage 12, after the review and the work on speed (stage 19), so that it shows numbers that stay. The browser (stage 7) is there already, as a site whose demos do not run would say little. The pages of the packages, the guide and the list of functions grow before that, so by then most of its
words exist.

Not decided yet, and for the user to say: the address, the host, and whether the site may be public before the first release.
