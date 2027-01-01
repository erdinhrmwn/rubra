# Changelog

What changed in Rubra, for people who make games with it. Until 1.0 names can change from one version to the next.

## 0.1.0-alpha.1

The first release. Rubra is a game engine for 2D and 3D, made of small packages in pure [Blood](https://blood-lang.org). A game takes only the packages that it needs.

### What one can do

- Begin a game with `rubra new`, play it, let its tests play it without a window, and make a ZIP file of it for a friend with a Mac.
- Play the same game in a browser, and pack it as a page for a host of games.
- 3D: physics with joints, ragdolls, vehicles, cloth and rope, people who walk and run, models from glTF and OBJ with movements, land, lamps with shadows, mirrors, and large worlds that load as one goes.
- 2D: sprites, text, effects, flat physics, and figures with bones under lamps with shadows.
- Sound and music from WAV, FLAC, Ogg Vorbis, MP3 and QOA.
- Menus and widgets, texts in several languages, levels in files, saved games, and finding ways.

[The guide](../docs/index.md) begins at [Begin](../docs/begin/index.md), and [PARITY.md](../progress/index.md) lists every feature.

### What one needs

- A Mac with an Apple chip, [Blood](https://blood-lang.org) 0.0.30 and Apple's command line tools. It was tried on macOS 27.2 on a MacBook with an M5.
- For a game in a browser: Chrome 137, Firefox 153 or Safari 27, or a later one. Only Chrome 159 on a Mac was tried. To make the page, `wasm-ld` is needed as well: `brew install lld`.

### What is not there

- Linux and Windows, Vulkan, and phones.
- An editor. Levels are written by hand in their files.
- An app that opens on another Mac without a warning. macOS refuses a shared game the first time, see [Giving it to a friend](../docs/share/index.md).
- Buying, adverts and notices on phones, notes about crashes, and rules of a game that are chosen and not written.

### Known to be slow or weak

Measured on 1 January 2027 on a MacBook with an M5.

- 4,000 boxes that fall over take 3.7 ms a step, and 1.9 ms in the fastest rival.
- On four threads the rival is faster with the pit and with the net of joints. More threads gain nothing in small scenes.
- A cloth of 5,000 points takes 4.7 ms a step.
- Somebody who falls as a ragdoll comes to rest in nearly every case. In about 3 falls of 1,000 a hand or foot goes on moving a little.
- 64 large flat lamps take the graphics card 7 ms. A lamp with shadows draws what is around it once more.
- The first run of a program on a computer is slower: 239 ms for the first picture of the island. A change of scene in the tour takes 86 to 330 ms once.
- A long crossfade between two MP3 tracks can hold the game for up to 26 ms.
- In a browser there is no second thread, so some frames come late in a large world.
- Ways across squares of a large world can be longer than needed, and two large crowds that meet in a narrow gate get stuck.

### Never tried

- Safari and Firefox, and phones.
- Any graphics card but that of an M5, and more than four threads.
- Much by hand and by ear: a real gamepad, sound from loudspeakers without a wire, and a shared game on another Mac.
