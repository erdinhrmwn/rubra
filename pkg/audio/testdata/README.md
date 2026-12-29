# Files for the tests of rubra.audio

All were made for these tests on 29 December 2026, from sums of sines, sliding tones, noise and knocks, or from chance. Nothing in them was recorded or taken from anywhere. The programs
below are named so that they can be made again.

## What is compared

`NAME_ogg.wav` and `NAME_mp3.wav` are what a reference decoder made of `NAME.ogg` and `NAME.mp3`, with all its channels: 16 bits for real files, floats for those made by chance.
Some have only the beginning. The largest difference that was seen, with 1 as the loudest sound, and compared with all samples of the reference as floats:

| Format | Compared with | Largest difference |
|---|---|---:|
| FLAC | the checksum of the samples that the encoder writes into each file | 0 |
| QOA | the checksum of what ffmpeg 9.1 decodes, in `qoa_tests.blood` | 0 |
| Ogg Vorbis, real files | libvorbis 1.3.7 | 0.0000003 |
| Ogg Vorbis, made by chance | libvorbis 1.3.7 | 0.0000001 |
| MP3, real files | ffmpeg 9.1, and mpg123 1.34.1 for `free_44` | 0.0000008 |
| MP3, made by chance | mpg123 for `codes_44`, `random_48` and `random_32`, ffmpeg for the others | 0.0000012 |

16 bits round by up to 0.0000153, which the tests allow on top.

## FLAC

Made with `flac` 1.5.0. `two_16` has `-8` and the tags `LOOPSTART=2000` and `LOOPLENGTH=8000`, `one_24` has `-5 -b 1024`, `one_8` has `-0 -b 576`, `two_32` has `-8 -b 512`, and `six_16` has
`-6 -b 1152` with two bits of each sample at 0. The first number is how many channels there are, and the second how many bits.

## QOA

`random_1` to `random_8` have as many channels as the name says. Their steps, scales and starts are chance. `two` is `two_16.flac`, written by `Clip.to_qoa`.

## Ogg Vorbis

`two_44` and `one_8` were made with libvorbis at qualities 0.4 and 0. In `seats_3` to `seats_8` each channel has a tone for 30 ms, one after the other.

`random_1` to `random_4` were put together bit by bit from the specification, with right checksums. They have what no encoder writes: books in order, with gaps, with one entry and with
codes of 24 bits, values for each entry, all three kinds of residue, up to two parts in a block, channels paired by chance, short and long blocks in any order, packets over several pages
and packets that end too early.

## MP3

Made with `lame` 4.1: `joint_44` with `-b 128 -m j` from the same sound as `two_16.flac`, `one_22` with `-b 32`, `two_16` with `-V 6`, `one_8` with `-b 16`, `two_24` with `-b 64 -p`, which
adds checksums, and `free_44` with `--freeformat -b 200`. The second part of a name is the rate in thousands.

The others were put together bit by bit. `codes_44` has every code of every table. The rest have all kinds of blocks, also mixed ones, sum and difference, shared notes, loudness that is
the same in both halves, and notes that begin in earlier frames, at rates of all three versions.

Where the two reference decoders do not agree with each other, the one that keeps to the standard was taken. Not compared, as neither does: shared notes at the lower rates whose place is
7 or above 14, and mixed blocks beside other kinds at 8,000 to 12,000 samples a second.
