# Giving it to a friend

At the end of this page your game is one file that a friend with a Mac can open, without Blood and without Rubra.

```bash
rubra share first
```

That builds the game, and writes `dist/share/first.zip`. Send it however you like. Nothing is uploaded: the file lies on your computer, and what happens to it is up to you.

It also works with the examples: `rubra share coins`. For a friend without a Mac make [a page](../../docs/browser/index.md#give-it-to-others) of it.

## What is in it

An `.app`, which is what a Mac calls a program with everything that belongs to it.

| Goes along | Stays here |
|---|---|
| The program, and every file in the folder of the game: `levels/`, `models/`, `sounds/`, your list of licences | Files that end with `.blood`, the `README.md` of the game, `package.lock`, folders called `testdata`, and whatever begins with a dot |

The command lists what went along. Look through that list. A picture that you only tried out is in there as well, and with it whatever its licence says.

The game finds its files inside of the `.app`, as it only names them: `"levels/island.toml"`. **A path such as `"games/first/models/tree.glb"` works on your computer alone.** Take [`rubra.game.Assets`](../../packages/game/index.md#load-what-the-game-brings-along) or `rubra.core.Files` for all files before you give a game away.

## What macOS says

Your friend opens the ZIP file, and then the game with a double click. **The first time macOS refuses.** It says that Apple could not verify that the game is free of malware. That is no fault in your game: Apple knows only programs whose makers pay for an account and send each version there to be checked.

Your friend has to allow it once:

1. Press "Done" in that message, and not "Move to Trash".
2. Open System Settings, then "Privacy & Security", and go down to "Security".
3. There the game is named. Press "Open Anyway", and give the password of the Mac.

From then on it opens like any other. **Tell them beforehand.** Somebody who gets such a file without a word does right when they throw it away, and nobody should allow a program from a person whom they do not know.

An account with Apple takes that message away. `rubra share` does not know how to use one yet: that is stage 13 of the [roadmap](https://github.com/erdinhrmwn/rubra/blob/main/ROADMAP.md).

## Before you send it

- [ ] Your friend has a Mac with an Apple chip and macOS 15 or newer. The `.app` does not run on any other.
- [ ] The version in `package.blood` is a new one, such as `0.2.0`, so that you both know which one you speak of.
- [ ] You have opened the `.app` in `dist/share/` yourself, from there and not with `rubra play`. A file that is missing shows here.
- [ ] Settings and saves are there again after an update. They lie outside of the game, by its name, so do not rename it.

## Try this

Give the game to somebody, say nothing, and watch them play. You see that it is right when they know what to do after one minute. Write down where they did not, and change that first.
