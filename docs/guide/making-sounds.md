# Making sounds

At the end of this page your game has a click, a coin and a song that goes on for ever, and none of them cost anything.

There are three ways. Take the first one that is good enough.

| | For | Files |
|---|---|---|
| Made by Rubra | A coin, a jump, a blast: whatever may sound like an old game | none |
| Taken from others | Clicks, steps, doors | [Kenney](https://kenney.nl/assets/category:Audio): hundreds of short ones as Ogg |
| Made by you | Music, and what nobody else has | [SoundCraft](https://github.com/storytold/soundcraft) or [LoopCraft](https://github.com/storytold/loopcraft) |

## Without a file

`rubra.audio` makes eight sounds from nothing, and others from waves and noise:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
let coin = window.mixer.add(rubra.audio.Clip.made(.Coin))
window.mixer.play(coin, rubra.audio.Play { volume: 0.5 })
```

## From others

The [interface sounds of Kenney](https://kenney.nl/assets/interface-sounds) are 100 short files under CC0, so nobody has to be named. Put `click_001.ogg` into `games/first/sounds/`. In `main`, write [`return 1`](wrong.md#return-in-main) for `return`:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
let bytes = std.sys.Fs.read("games/first/sounds/click_001.ogg") catch { _ => return }
let clip = rubra.audio.Clip.open(bytes) catch { rubra.audio.BadFile { why } => {
    std.sys.Stdio.eprintln(why)
    return
} }
let click = window.mixer.add(move clip)
window.mixer.play(click)
```

Other places have other licences, often a different one for each file. Write down where each comes from before it goes into the game.

For people who speak there is [a page of its own](voices.md).

## A song of your own

In the window of SoundCraft a tune is played or drawn, and bounced to a file. It also works without the window, by a program that comes on its [page of releases](https://github.com/storytold/soundcraft/releases) as `soundcraft-cli`. Write
`song.txt`, four notes over eight seconds:

```text
track.new {"format":"stereo","kind":"instrument","name":"Tune","instrument":"subtractive_synth"}
midi.new_clip {"track":"Tune","start":"0.0","end":"8.0"}
midi.note_add {"clip":2,"pitch":69,"start_ticks":0,"length_ticks":2880}
midi.note_add {"clip":2,"pitch":72,"start_ticks":3840,"length_ticks":2880}
midi.note_add {"clip":2,"pitch":76,"start_ticks":7680,"length_ticks":2880}
midi.note_add {"clip":2,"pitch":74,"start_ticks":11520,"length_ticks":2880}
```

```bash
soundcraft-cli script song.txt --bounce song.wav --start 0 --end 8
soundcraft-cli convert song.wav song.flac --bit-depth 16 --rate 48000
```

A beat has 960 ticks, and there are two beats in a second. `"8.0"` in quotes is eight seconds, while a bare `8` would be eight samples, and nothing would be heard. **Begin and end the bounce on a beat**, or the song stumbles each time it begins again. Then it goes on for ever:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
let file = std.sys.Fs.read("games/first/sounds/song.flac") catch { _ => return }
let stream = rubra.audio.Stream.open(file) catch { rubra.audio.BadFile { .. } => return }
let song = window.mixer.add_music(move stream)
window.mixer.play_music(song, rubra.audio.PlayMusic { volume: 0.6, fade_in: 2.0 })
```

## Which kind of file

| | Size of 16 seconds | |
|---|---:|---|
| WAV | 4.6 MB | Only to go on working with |
| FLAC | 0.72 MB | Nothing is lost. Take this first |
| Ogg Vorbis | 0.26 MB | For long music, and for a browser |

SoundCraft writes no Ogg. The `ffmpeg` that Homebrew brings may only have its own simple writer for it, which `ffmpeg -i song.wav -c:a vorbis -strict -2 song.ogg` uses. Listen to what comes out, and keep the FLAC. By its own page LoopCraft
writes Ogg itself.

## Try this

Let the click be a little higher or lower each time, with `speed` between 0.9 and 1.1. You hear that it is right when ten clicks in a row no longer sound like a machine.
