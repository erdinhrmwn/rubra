# Licences

Rubra is under [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), whichever you choose.

This page says where every font, model, picture, sound and test file in the repository comes from, and what else in it others made.

**A game that you make with Rubra** takes [NOTICES.txt](NOTICES.txt) along: `rubra share` puts it into the app and onto the page. It has the notices that these licences want to go along, and that of Blood.

## Made by others

| What | Where | Whose, and under what |
|---|---|---|
| The font Sofia Sans Extra Condensed | `site/fonts/sofia-sans-extra-condensed-800.woff2` | The Sofia Sans Project Authors, under the [SIL Open Font License](site/fonts/sofia-sans-extra-condensed.LICENSE.txt) |
| The font JetBrains Mono | `site/fonts/jetbrains-mono-400.woff2` | The JetBrains Mono Project Authors, under the [SIL Open Font License](site/fonts/jetbrains-mono.LICENSE.txt) |
| Lists of letters, from Unicode 17.0 | `pkg/draw2d/fonts/unicode/` | Unicode, Inc., under the [Unicode License](LICENSE-UNICODE) |
| How languages count and write numbers, from its CLDR 48 | `pkg/ui/languages/plurals.blood`, `pkg/ui/testdata/plurals.txt` | Unicode, Inc., under the same |
| The numbers and the curve of the tone mapping AgX | `pkg/draw2d/effects/light_shaders.blood` | AgX is by Troy Sobotka. The numbers are those that Benjamin Wrensch published in 2023 as "Minimal AgX Implementation", under the MIT License, whose text with his name is in [NOTICES.txt](NOTICES.txt) |

The smoothing of edges in `pkg/draw2d/effects/picture_shaders.blood` is written here after the method that Timothy Lottes published in 2009 as "FXAA".

## Made for Rubra

| Files | Made with |
|---|---|
| `pkg/audio/testdata/` | sums of sines, noise, knocks and chance, then encoders and reference decoders: [its page](pkg/audio/testdata/README.md) |
| `pkg/model/testdata/` | Blender, Xcode and a graphics card, from shapes and dots that were made by code: [its page](pkg/model/testdata/README.md) |
| `pkg/core/testdata/` | written for Rubra: [its page](pkg/core/testdata/README.md) |
| `examples/balls/models/hero.glb`, `examples/tour/models/hero.glb` | Blender, by a script of the author that makes the figure and its movements from numbers. The script is not in this repository |
| `examples/balls/models/crate.glb` | Blender, by a script of the author that makes the box and its wood from numbers. The script is not in this repository |
| `examples/*/levels/` | written for Rubra |
| `site/sign.svg` and the drawings in `site/` | written for Rubra |
| The letters of the font inside, in `pkg/draw2d/fonts/plain/` | written for Rubra, as lines and curves |

No picture or sound of a game is kept in the repository: the games make them from code.
