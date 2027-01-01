# The website

What the website of Rubra is.

## For whom

1. Somebody who wonders whether to make a game with Rubra. They see one running within seconds, and what it costs.
2. Somebody who makes one, and looks something up.
3. A coding agent, which reads the same as plain text.

## Pages

| Page | What | Where it comes from |
|---|---|---|
| `/` | a pyramid drawn and moved by Rubra itself, to throw balls at; how to begin; how fast; what is in it | `site/front.html`, and what it reads from the repository |
| `/docs/` | the guide, and how the files of levels are written | `docs/guide/`, `docs/levels.md` |
| `/packages/NAME/` | one page for each package | `pkg/NAME/README.md` |
| `/api/NAME/` | its functions, with search | `docs/api/` |
| `/demos/` | games and scenes that run in the page, each with its source | `examples/`, built for the web |
| `/benchmarks/` | all numbers, also where Rubra loses, with how to repeat them | `bench/README.md`, and the tables in `ROADMAP.md` |
| `/progress/` | how far it is | `MILESTONES.md` and `PARITY.md` |
| `/changelog/` | what changed in each version | `CHANGELOG.md` |
| `/llms.txt`, `/llms-full.txt` | the same for agents | made from all of the above |
| `/sitemap.xml` | every page, for search engines | made from all of the above |

**What is for those who work on the repository stays away**, such as the stage from which something is there. One file, `tools/site/site_left_out.blood`, says what that is.

**Nothing is written twice.** What the repository says is where the site takes it from. Only the first page has words of its own. A number on the site is read from the table in which it stands, with
its date and machine, and when that table no longer has it the site is not built.

## How it looks

As one of the family of sites about Blood, with a name, a sign, words, scenes and a style sheet of its own. [site/DESIGN.md](../site/DESIGN.md) says how.

- **The first screen has a game in it:** a pyramid of 210 boxes that stands, and that anyone may throw a ball at, drawn by Rubra in dots. It says what no sentence can.
- the name, one sentence, and a box to copy from, for a person or for an agent
- bars that show how far rivals are apart, soon after that
- then one section for each thing that matters, with something to try in it
- It credits Blood, which it is written in.

## What it has to keep to

- **Readable:** text has a contrast of 4.5 to 1 at least. The red `#e84252` has that on
  `#0a0a0a`, and words of that black have it on the red. Greys darker than `#8a8a8a` are for decoration.
- **For everyone:** all of it works with the keyboard, and stands still for those who asked their computer for less movement. The scene on the first page has a button to stop it, and a picture in
  its place where it cannot run.
- **Light:** the words are there before any script. The first page has at most 100 KB before the scene, which loads after it. Fonts are kept on the site, with their licences.
- **On a phone** as well as on a desk.
- **Quiet:** no cookies, no counting of visitors, nothing loaded from elsewhere.

## How it is made

Plain files, written into `dist/site` by the one command from Markdown and a few templates in `site/`. That keeps to the rule that everything is Blood; `md` and `html` are packages of Blood. The
scene and the demos are the games that `rubra.web` builds.

**Where it is shown** is one line in `site/settings.json`. Links inside are relative, so the files work in any folder of any host. Only canonical links, `sitemap.xml`, `llms.txt`, links into
the repository and the page for a missing address, `404.html`, have whole addresses or begin at the top of the host, as the setting says.

| Part | Where |
|---|---|
| The pyramid, a game as any other, which also runs on the Mac, and the shader that draws it in dots | `site/pyramid/` |
| The first page, the other pages, the style sheet | `site/front.html`, `site/page.html`, `site/style.css` |
| The scripts: copying and the marked heading, search, tabs, the scene, a game to play | `site/site.js`, `search.js`, `tabs.js`, `front.js`, `demo.js` |
| Where the repository is fetched from, where the site is shown, and the remote that it is sent to | `site/settings.json` |
| Reading Markdown, links, colours of code, the rail and the headings beside a page, the search list | `tools/site_*.blood`, one subject in a file |
| The first page: its bars, what there is to try, the demos, the games and their pictures, the dots | `tools/site/site_front.blood`, `site_bars.blood`, `site_things.blood`, `site_demos.blood`, `site_pictures.blood`, `site_dots.blood` |
| Talking to a Chrome without a window | `tools/web/chrome.blood` |
| What is checked in it | `tools/site/site_checks.blood`, `site_addresses.blood`, `site_looks.blood` |
| Sending it to where it is shown | `tools/site/site_publish.blood` |

A file of the repository that has a page is reached by a link to that page, and any other one by a link to the repository.

The games are built and their pictures taken only when something that goes into them has changed; the pictures are kept in `dist/pictures`. The first time takes a few minutes. Without
Chrome the site has no pictures, and says so. A picture of a game is its screenshot in colour. One of the physics or the crate is of dots: Chrome takes the screenshot, and Blood makes of it what stands out from its background, close to what its section is about.

**The pyramid in the page.** Its canvas is not in a frame of its own, as it is a part of the first screen. Keys, the wheel and a finger that scrolls stay with the page, and a tap or a click
goes to the game: see [`rubra.web`](../pkg/web/README.md#in-a-page-with-words-of-its-own). It begins after the words are shown, not at all when the computer asks for less movement or less data,
and rests while it is out of sight. Before it, and where it cannot run, a picture of it is there. A demo is played in a frame, which has the keys while it has the focus; Shift and Escape give them
back.

## How it is checked

`rubra lint` builds the pages without writing them: every link and anchor, also the whole ones of the site and those into the repository, one `h1`, a language, title and description on each, nothing loaded from elsewhere, the contrast of the colours, and the
weight of the first page. `rubra check` also looks at the site in a Chrome without a window, which `rubra site --looked` does alone: no page is wider than a window of 360, 768 or 1280 dots, Tab reaches
all that can be pressed in order and with an outline, no message in the console, the pyramid stands for 10 seconds and falls, by a mouse and by fingers, with WebGPU and WebGL 2, the page keeps its keys
and its scrolling, and less movement keeps the scene still. The demos are not played there.

## When

Stage 12, after the review and the work on speed (stage 19), so that it shows numbers that stay. The browser (stage 7) is there already, as a site whose demos do not run would say little. The pages of the packages, the guide and the list of functions grow before that, so by then most of its
words exist.

## How it is published

`rubra site --publish` builds the site and sends it to the branch `gh-pages` of the remote that `site/settings.json` names, which GitHub Pages shows. It does so only from a `main` that
has nothing uncommitted and is the same as `main` there. It says how many files and bytes go out and to where, and asks; `--yes` answers for you, and `--to` names another remote. Each time it adds
one commit to `gh-pages`, never by force, and it touches no other branch.
