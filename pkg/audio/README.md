# rubra.audio

Plays sounds and music, anywhere in the world, with echo and muffling, from five kinds of files or made from nothing.
A silent game can do without it.

## Smallest example

A coin is picked up. It prints `1 sound, as loud as 0.30`.

```blood
namespace coins

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let mixer = rubra.audio.Mixer.new()
    let coin = mixer.add(rubra.audio.Clip.made(.Coin))
    mixer.play(coin, rubra.audio.Play { volume: 0.5 })

    // A twentieth of a second. In a game these samples go to the loudspeaker.
    let samples: Vec<f32> = Vec.filled(4800, 0.0)
    mixer.mix(mut samples)
    let loudest: f32 = 0.0
    for x in samples { loudest = std.num.max(loudest, x) }
    let hundredths = std.f32.round(loudest * 100.0).to_u64()
    std.sys.Stdio.write_out("${mixer.voices_in_use()} sound, as loud as 0.$hundredths\n")?
}
```

The mixer knows no loudspeaker. The packages for each system, such as [rubra.macos](../macos/README.md), bring its samples to one.

## What it can do

### Play a sound from a file

`Clip.open` takes the bytes of WAV, FLAC, QOA, Ogg Vorbis or MP3, and tells which it is from the bytes themselves. A clip is ready in memory, so it suits what is short and
played often.

<!-- at hand: mut mixer: rubra.audio.Mixer, bytes: Vec<u8>, seconds: f32; needs: std.sys.Stdio -->
```blood
let clip = rubra.audio.Clip.open(bytes) catch {
    rubra.audio.BadFile { why } => {
        std.sys.Stdio.eprintln(why)
        rubra.audio.Clip.made(.Blip)
    }
}
let step = mixer.add(move clip)
mixer.play(step, rubra.audio.Play { volume: 0.7, side: -0.3, speed: 1.1 })
```

A file that cannot be read says why, such as "The file is cut off: 2 of 4 bytes are there."

### Change a sound while it plays

`start` returns a `Voice`. What is changed with it glides, so nothing clicks. A voice whose sound has ended stays harmless.

<!-- at hand: mut mixer: rubra.audio.Mixer, engine: rubra.audio.Sound, speed: f32 -->
```blood
if mixer.start(engine, rubra.audio.Play { loops: true, fade_in: 0.2 }) is .Some(voice) {
    let _ = mixer.edit(voice, { mut how => how.speed = 0.5 + speed * 0.1 })
    mixer.pause(voice)
    mixer.resume(voice)
    mixer.stop(voice, 0.5)
}
```

### Decide what is left out when there is too much

A mixer plays 32 sounds at once, or as many as `Mixer.new` is told. When all are taken, the least important gives way: the lowest `priority` first, then the quietest, then the
oldest. That may be the new one, and then `start` returns `.None`.

<!-- at hand: warning: rubra.audio.Sound, footstep: rubra.audio.Sound -->
```blood
let mixer = rubra.audio.Mixer.new(48_000, 100)
mixer.play(warning, rubra.audio.Play { priority: 10 })
mixer.play(footstep)
```

### Play music

A `Stream` is read from its file while it plays, so an hour of music takes no more memory than the file. It repeats without a gap until it is told otherwise.

<!-- at hand: mut mixer: rubra.audio.Mixer, song: Vec<u8>, battle: rubra.audio.Music -->
```blood
let stream = rubra.audio.Stream.open(song.clone()) catch { rubra.audio.BadFile { .. } => return }
// The part from 12.5 seconds on is repeated. What comes before it is only heard once.
let _ = stream.set_loop(rubra.audio.Repeat { start: 12.5 })
let calm = mixer.add_music(move stream)
mixer.play_music(calm, rubra.audio.PlayMusic { volume: 0.8, fade_in: 2.0 })

// Later, when a fight begins, over three seconds.
let _ = mixer.cross_over(calm, battle, 3.0)
```

Ogg Vorbis and FLAC can name that part themselves, with the tags `LOOPSTART` and `LOOPLENGTH` or `LOOPEND`, in samples. `play_together` starts the layers of a song so that they
stay together to the sample, and `go_to` jumps to any time.

### Turn the music down

Every sound belongs to a bus: `.Music`, `.Effects` or `.Surroundings`. `.All` is everything together.

<!-- at hand: mut mixer: rubra.audio.Mixer -->
```blood
mixer.set_volume(.Music, 0.4)
mixer.set_volume(.All, 0.9)
```

### Let the music step back

By itself while an effect plays, or between `duck(true)` and `duck(false)` with `.WhenTold`.

<!-- at hand: mut mixer: rubra.audio.Mixer -->
```blood
mixer.set_ducking(rubra.audio.Ducking { ducks: .ForEffects, to: 0.3 })
```

### Put a sound into the world

<!-- at hand: mut mixer: rubra.audio.Mixer, fire: rubra.audio.Sound, place: math.Vec3, camera: math.Vec3, ahead: math.Vec3 -->
```blood
mixer.listen(rubra.audio.Ears { position: camera, forward: ahead })
let there = rubra.audio.Place { position: place, near: 2.0, behind: 0.8 }
mixer.play(fire, rubra.audio.Play { loops: true, place: .Some(there) })
```

It gets quieter with distance in one of three ways, comes from its side, and sounds higher when it comes closer. `behind` says how much of a wall is between: ask the physics with a
ray. A sound does not move by itself: change its `place` with `edit` in every frame.

### Make a room, an echo, or the world under water

A list of effects for a bus or for `.All`. The same effects with other settings glide there, and others go over into each other.

<!-- at hand: mut mixer: rubra.audio.Mixer -->
```blood
mixer.set_effects(.Effects, [.Room { seconds: 3.0, dullness: 0.4 }])
mixer.set_effects(.All, [.SharpLowPass { highest: 600.0, sharpness: 1.5 }])
mixer.set_effects(.All, [])
```

There are `Gain`, `LowPass`, `HighPass`, `SharpLowPass`, `HighShelf`, `Echo`, `Room`, `Chorus` and `SoftLimit`.

### Make a sound from nothing

Eight are ready: `Laser`, `Jump`, `Coin`, `Explosion`, `PowerUp`, `Hit`, `Blip` and `Alarm`. Each is a `Recipe` that can be changed.

```blood
let deep = rubra.audio.Recipe { from: 200.0, to: 40.0, seconds: 0.6, ..rubra.audio.Recipe.of(.Laser) }
let shot = deep.clip()
let door = rubra.audio.Clip.knock(120.0, 0.5)
let bell = rubra.audio.Clip.tone(880.0, 870.0, 1.5)
```

### Keep a sound in a small file

QOA takes a fifth of WAV, and is quick to read.

```blood
let bytes = rubra.audio.Clip.made(.PowerUp).to_qoa()
```

### Mix on a thread of its own

A window does this already: the system's own thread takes samples whenever the loudspeaker wants some, so the music goes on while a game loads a level. The game tells `window.mixer` what to
play as if nobody else had it.

Whoever brings sound to a loudspeaker shares the mixer. An `Outlet` can be handed to any thread, also as a number to a callback of the system.

<!-- at hand: mut mixer: rubra.audio.Mixer, mut out: Vec<f32> -->
```blood
let outlet = mixer.share()
// On the other thread, for as long as the loudspeaker is open:
let is_heard = outlet.mix(mut out)
// Afterwards the mixer is the game's alone, and everything plays on where it was.
mixer.unshare()
```

Each call has the mixer for itself, for some millionths of a second. What takes longer is best done before: `Clip.open`, `Stream.open`, `Stream.set_loop` and `Effects.new` need no mixer. `Mixer.set_loop` reads its crossfade beside the mixer, so the sound goes on, but the game waits for it: up to 26 ms for 10 seconds of MP3.
When another loudspeaker comes, `set_rate` goes on with its rate. A `Ring` is for systems whose loudspeaker may not even wait for that long: one thread fills it with `Mixer.feed`, and the
other takes from it.

## Limits

- 4096 sounds at once, and as much music as there is memory for. Tried with 200 sounds and 16 pieces.
- 1000 to 768,000 samples a second, and 1 to 8 channels. More than two are folded to left and right, without the channel for the deepest notes.
- A `Clip` has at most 67,108,864 samples a side, which are 23 minutes. What is longer is for a `Stream`. A file has at most 4 GB.
- A sound goes at most 16 times as fast as it was made. Beyond that it stays there.
- What is changed is heard with the next block of 256 samples, and glides over as long: 5 ms at 48,000 samples a second.
- Peaks above 0.9 are rounded off, so that nothing ever gets beyond 1.
- WAV: whole numbers of 8, 16, 24 and 32 bits, and floats of 32 and 64. No A-law, no compressed kinds.
- MP3: layer III only. Ogg: Vorbis only, not Opus, and only the first of several pieces in one file. Vorbis with a floor of kind 0, which no encoder has made since 2001, is refused.
- A damaged WAV, FLAC, QOA or Ogg file says so. MP3 has no checksums that count, so what is no frame is passed over.
- A crossfade in a loop is at most 10 seconds long, and a part that is repeated at least 256 samples.
- Mixing asks for no memory. Adding sounds, music and effects does.

How close the decoders are to the reference ones is on [the page of the test files](testdata/README.md): FLAC and QOA to the bit, Ogg and MP3 to 0.000002.

## How fast it is

Nanoseconds for each sample of each of 64 sounds that play at once, on 1 January 2027 on a MacBook with an M5, with Blood 0.0.30. Each is the middle of three runs of `rubra bench sound`, which
measures it again. The delta is how much longer the rival takes.

| How they play | Rubra | Kira 0.12.6 | Delta |
|---|---:|---:|---:|
| As they are | 0.51 | 4.34 | +757% |
| Each at a speed of its own | 3.17 | 4.87 | +53% |
| Each also at a place in the world | 3.70 | 20.81 | +462% |

So 64 sounds in the world take a hundredth of one core. In the first two ways both mixes are equally loud to four digits.

Music that is read as it plays, for a minute with two sides at 48,000 samples a second, and how long it takes to jump to any place in three minutes of it:

| File | A minute, in milliseconds | A jump, in milliseconds |
|---|---:|---:|
| WAV | 15 | 0.003 |
| FLAC | 35 | 0.2 |
| Ogg Vorbis | 60 | 0.7 |
| MP3 | 112 | 0.2 |

A loop with a crossfade of 5 seconds takes up to 9 milliseconds to make.

## Where to begin reading

For those who read the code of this package. This is the way of a sound from its file to the loudspeaker:

1. [`mixer.blood`](mixer.blood): what a game tells its sounds.
2. [`playing/clips.blood`](playing/clips.blood) and [`playing/streams.blood`](playing/streams.blood): a file is read into memory as a whole, or while it plays.
3. [`playing/core.blood`](playing/core.blood): all that plays is mixed into one stream, block by block.
4. [`playing/strips.blood`](playing/strips.blood): what each sound goes through on the way.
5. [`playing/rings.blood`](playing/rings.blood): from the thread that mixes to the loudspeaker.

The folders:

- [`playing/`](playing/): voices, music, places, and the mixing itself.
- [`effects/`](effects/): filters, echoes and rooms, and one bus that steps back for another.
- [`files/`](files/): what all formats share, with WAV and QOA.
- [`flac/`](flac/), [`mp3/`](mp3/) and [`ogg/`](ogg/): one format each.

## What it needs

No other package of Rubra. Of Blood's own packages: `math`. Its `flac` is as fast as the reader here and reads the same files, but only as a whole or in pieces whose ends are known. Music
has to be read as it plays, from any place, and with the notes that say which part to repeat.
