# rubra.audio

Everything that a game can use. How to use it is on [its page](../../packages/audio/index.md).


## Ducks

```blood
@derive(Copy, Eq, Show)
pub enum Ducks {
    Never
    /// Between `Mixer.duck(true)` and `Mixer.duck(false)`.
    WhenTold
    /// While anything plays on the bus for effects.
    ForEffects
}
```

When a bus steps back.

## Ducking

```blood
@derive(Copy)
pub struct Ducking {
    /// Which one steps back.
    pub bus: Bus = .Music
    pub ducks: Ducks = .Never
    /// How loud it is meanwhile. 1 is as loud as before.
    pub to: f32 = 0.35
    /// Seconds to get there, and seconds to come back.
    pub seconds_down: f32 = 0.05
    pub seconds_up: f32 = 0.25
}
```

How a bus steps back.

## Effect

```blood
@derive(Copy, Eq, Show)
pub enum Effect {
    /// Louder or quieter.
    Gain { volume: f32 = 1.0 }
    /// Takes away notes above so many hertz, gently: an octave higher is half as loud.
    LowPass { highest: f32 = 1000.0 }
    /// Takes away notes below so many hertz, just as gently.
    HighPass { lowest: f32 = 300.0 }
    /// Takes away notes above so many hertz, twice as steeply. A `sharpness` above 0.7 lifts the notes right
    /// at the edge, which sounds like speaking into a tube.
    SharpLowPass { highest: f32 = 1000.0, sharpness: f32 = 0.7071 }
    /// Lifts or lowers all notes above so many hertz.
    HighShelf { from: f32 = 4000.0, decibels: f32 = -6.0 }
    /// Comes back after so many seconds, up to 2, and each time `again` as loud as before.
    Echo { seconds: f32 = 0.3, again: f32 = 0.4, mix: f32 = 0.3 }
    /// The sound of a room. It takes so many seconds until it is 60 dB quieter, which nobody hears any more:
    /// 0.5 in a kitchen, 2 in a hall, 6 in a cathedral. `dullness` is how much of the high notes the walls
    /// take, from 0 to 1.
    Room { seconds: f32 = 1.5, dullness: f32 = 0.3, mix: f32 = 0.25 }
    /// As if several played the same: a second voice that is late by up to `depth` seconds and back, so many
    /// times a second.
    Chorus { speed: f32 = 0.8, depth: f32 = 0.004, mix: f32 = 0.5 }
    /// Never gets louder than 1, and bends what would. `drive` makes it louder before, for more of that.
    SoftLimit { drive: f32 = 1.0 }
}
```

Something that is done to all sound of a bus.

## Effects

```blood
pub struct Effects {
}
```

Effects that are ready to be put on a bus. `Mixer.set_effects` makes them by itself. Make them beforehand
where the mixer must not be kept waiting, and hand them over with `Mixer.swap_effects`.

### Effects.new

```blood
pub fn Effects.new(rate: u32, list: [Effect]) -> Effects requires rate >= LEAST_RATE && rate <= MOST_RATE
```

Prepares effects for a mixer with this rate. They work in the order of the list.

## BadFile

```blood
@derive(Eq, Show)
pub struct BadFile {
    /// What is wrong, as a sentence that begins with "The file".
    pub why: str
}
```

A file that cannot be played, and why.

## Format

```blood
@derive(Copy, Eq, Show)
pub enum Format {
    /// Plain samples. Large, and the quickest to read.
    Wav
    /// Smaller than WAV without losing anything.
    Flac
    /// A fifth of WAV, and nearly as quick to read.
    Qoa
    /// Ogg Vorbis. A tenth of WAV or less, for music.
    Ogg
    /// MP3. About as small as Ogg, and more common.
    Mp3
}
```

The kinds of sound files that can be read.

### Format.of

```blood
pub fn Format.of(file: [u8]) -> Format fails { BadFile }
```

The kind of file, told from its first bytes. The name of a file is not asked.

## Clip

```blood
pub struct Clip {
    /// Samples a second.
    pub rate: u32
    /// Left and right in turn, from -1 to 1.
    pub samples: Vec<f32>
}
```

A sound in memory, with two channels.

### Clip.to_qoa

```blood
pub fn Clip.to_qoa(clip: Clip) -> Vec<u8> requires clip.samples.len() % 2 == 0
```

Packs a clip into QOA with two channels, at 3.2 bits for a sample: a fifth of WAV.

### Clip.made

```blood
pub fn Clip.made(kind: Ready) -> Clip
```

Makes a ready sound.

### Clip.tone

```blood
pub fn Clip.tone(from: f32, to: f32, seconds: f32) -> Clip
```

A soft tone that slides from one pitch to another while it fades.

### Clip.knock

```blood
pub fn Clip.knock(pitch: f32, seconds: f32, seed: u64 = 1) -> Clip
requires pitch > 0.0 && seconds > 0.0 && seconds <= LONGEST_MADE
```

Two hard things that meet. A lower pitch sounds like something larger.

### Clip.from_one

```blood
pub fn Clip.from_one(rate: u32, samples: [f32]) -> Clip requires rate > 0
```

A clip from samples with one channel, which goes to both sides.

### Clip.from_two

```blood
pub fn Clip.from_two(rate: u32, samples: [f32]) -> Clip requires rate > 0 && samples.len() % 2 == 0
```

A clip from samples with two channels, left and right in turn.

### Clip.open

```blood
pub fn Clip.open(file: [u8]) -> Clip fails { BadFile }
```

Reads a whole file: WAV, FLAC, QOA, Ogg Vorbis or MP3. For what is longer than a minute take a `Stream`.

### Clip.frames

```blood
pub fn Clip.frames(clip: Clip) -> u64
```

How long it is, in frames. A frame is one sample for the left and one for the right.

### Clip.seconds

```blood
pub fn Clip.seconds(clip: Clip) -> f32
```

How long it is, in seconds.

### Clip.at_rate

```blood
pub fn Clip.at_rate(clip: Clip, rate: u32) -> Clip requires rate > 0
```

The same clip with another number of samples in a second. It sounds as long and as high as before. What is
too high for the lower rate is taken out.

## Wave

```blood
@derive(Copy, Eq, Show)
pub enum Wave {
    /// Soft and hollow.
    Sine
    /// Like an old games console. `Recipe.width` makes it thinner.
    Square
    /// Softer than a square.
    Triangle
    /// Sharp and full.
    Saw
    /// Hiss, or a rumble when it is low.
    Noise
}
```

The shape of a sound wave, which is what makes a flute sound unlike a saw.

## Ready

```blood
@derive(Copy, Eq, Show)
pub enum Ready {
    Laser
    Jump
    Coin
    Explosion
    PowerUp
    Hit
    Blip
    Alarm
}
```

Sounds that are ready to be used.

## Recipe

```blood
@derive(Copy)
pub struct Recipe {
    pub wave: Wave = .Square
    /// The pitch at the start and at the end, in hertz.
    pub from: f32 = 440.0
    pub to: f32 = 440.0
    /// At this part of the sound the pitch jumps from one to the other. With 0 it slides all the way.
    pub jumps_at: f32 = 0.0
    pub seconds: f32 = 0.25
    /// Seconds to come up to full volume, and to go down from there to `level`, where it stays.
    pub rise: f32 = 0.004
    pub drop: f32 = 0.06
    pub level: f32 = 0.5
    /// Seconds to fade at the end.
    pub fade: f32 = 0.08
    /// How much of each wave of a square is up. 0.5 is full, and 0.1 thin and nasal.
    pub width: f32 = 0.5
    /// How often a second the pitch goes up and down, and by which part of itself.
    pub wobbles: f32 = 0.0
    pub wobble: f32 = 0.0
    pub volume: f32 = 0.6
    /// Another number makes other noise.
    pub seed: u64 = 1
}
```

How a sound is made. Change one of the ready ones, or begin with none.

```blood
let deep = rubra.audio.Recipe { from: 90.0, to: 30.0, ..rubra.audio.Recipe.of(.Laser) }
let sound = mixer.add(deep.clip())
```

### Recipe.of

```blood
pub fn Recipe.of(kind: Ready) -> Recipe
```

The recipe of a ready sound.

### Recipe.clip

```blood
pub fn Recipe.clip(recipe: Recipe) -> Clip requires can_be_made(recipe)
```

Makes the sound of a recipe. The same one gives the same samples.

## Mixer

```blood
pub struct Mixer {
}
```

Plays sounds and music. It is told what to play, and `mix` gives the samples for the loudspeakers: it does
not know where they go, so a test can look at them as well.

```blood
let mixer = rubra.audio.Mixer.new()
let coin = mixer.add(rubra.audio.Clip.made(.Coin))
mixer.play(coin)
```

### Mixer.share

```blood
pub fn Mixer.share(mut mixer: Mixer) -> Outlet
```

Lets a loudspeaker take samples on a thread of its own from now on, until `unshare`. For the packages of
the systems: a window does this by itself.

### Mixer.unshare

```blood
pub fn Mixer.unshare(mut mixer: Mixer)
```

Takes the mixer back. Everything plays on where it was, for whoever calls `mix`. A loudspeaker that still
asks gets silence.

### Mixer.new

```blood
pub fn Mixer.new(rate: u32 = USUAL_RATE, voices: u64 = USUAL_VOICES) -> Mixer
requires rate >= LEAST_RATE && rate <= MOST_RATE && voices > 0 && voices <= MOST_VOICES
```

A mixer for loudspeakers that want `rate` samples a second, with this many sounds at once. Music does not
count among them.

### Mixer.rate

```blood
pub fn Mixer.rate(mixer: Mixer) -> u32
```

Samples a second that it makes.

### Mixer.set_rate

```blood
pub fn Mixer.set_rate(mut mixer: Mixer, rate: u32) requires rate >= LEAST_RATE && rate <= MOST_RATE
```

Goes on with another rate, for example when headphones are plugged in. Everything plays on where it was.
Only echoes and rooms begin anew.

### Mixer.listen

```blood
pub fn Mixer.listen(mut mixer: Mixer, ears: Ears)
```

Says where the ears are. Do it in every frame, as with the camera.

### Mixer.set_volume

```blood
pub fn Mixer.set_volume(mut mixer: Mixer, bus: Bus, volume: f32)
requires volume >= 0.0 && volume <= LOUDEST_SETTING
```

Turns a bus up or down. 1 is as it was made, and 0 is silence.

### Mixer.volume

```blood
pub fn Mixer.volume(mixer: Mixer, bus: Bus) -> f32
```

How loud a bus is set to be.

### Mixer.mix

```blood
pub fn Mixer.mix(mut mixer: Mixer, mut out: [f32]) requires out.len() % 2 == 0
```

Writes the next samples, left and right in turn. It asks for no memory, so it can run where sound must
never wait.

### Mixer.set_ducking

```blood
pub fn Mixer.set_ducking(mut mixer: Mixer, ducking: Ducking)
requires is_part(ducking.to) && ducking.seconds_down >= 0.0 && ducking.seconds_up >= 0.0
```

Says which bus steps back, when, and by how much.

### Mixer.duck

```blood
pub fn Mixer.duck(mut mixer: Mixer, is_told: bool)
```

Tells the bus to step back, or that it may come back. Only for `.WhenTold`.

### Mixer.ducked_to

```blood
pub fn Mixer.ducked_to(mixer: Mixer) -> f32
```

How loud the ducking leaves its bus right now, from 0 to 1.

### Mixer.set_effects

```blood
pub fn Mixer.set_effects(mut mixer: Mixer, bus: Bus, list: [Effect])
```

Puts effects on a bus, in the order of the list, or on everything with `.All`. The same effects with other
settings glide there. Others go over into each other. An empty list takes all away.

```blood
mixer.set_effects(.Effects, [.Room { seconds: 3.0 }])
```

### Mixer.swap_effects

```blood
pub fn Mixer.swap_effects(mut mixer: Mixer, bus: Bus, move effects: Effects) -> Effects
```

Puts effects on a bus that were made beforehand, and hands back ones that are not heard any more. So
nothing takes or gives back memory here.

### Mixer.effects_on

```blood
pub fn Mixer.effects_on(mixer: Mixer, bus: Bus) -> Vec<Effect>
```

Which effects are on a bus.

### Mixer.feed

```blood
pub fn Mixer.feed(mut mixer: Mixer, ring: Ring) -> bool
```

Mixes the next block into a ring, if there is room for one. Returns whether there was. Whoever shares the
mixer between threads locks it for each block, so that the game never waits for longer than one.

### Mixer.add_music

```blood
pub fn Mixer.add_music(mut mixer: Mixer, move stream: Stream) -> Music
```

Takes a piece into the mixer. Open it before, outside of whatever the sound has to wait for.

### Mixer.remove_music

```blood
pub fn Mixer.remove_music(mut mixer: Mixer, music: Music) -> Option<Stream>
```

Takes a piece out of the mixer and hands it back. If it plays, it stops.

### Mixer.has_music

```blood
pub fn Mixer.has_music(mixer: Mixer, music: Music) -> bool
```

Whether the mixer has this piece.

### Mixer.play_music

```blood
pub fn Mixer.play_music(mut mixer: Mixer, music: Music, how: PlayMusic = PlayMusic {})
requires makes_music(how)
```

Plays a piece. If it is playing already, it begins again.

### Mixer.play_together

```blood
pub fn Mixer.play_together(mut mixer: Mixer, pieces: [Music], how: PlayMusic = PlayMusic {}) -> u64
requires makes_music(how)
```

Plays several pieces, such as the layers of one song, so that they stay together to the sample. Returns
how many of them the mixer has.

### Mixer.is_music_playing

```blood
pub fn Mixer.is_music_playing(mixer: Mixer, music: Music) -> bool
```

Whether a piece is playing and not paused.

### Mixer.how_music

```blood
pub fn Mixer.how_music(mixer: Mixer, music: Music) -> Option<PlayMusic>
```

How a piece plays now. `.None` when it does not.

### Mixer.edit_music

```blood
pub fn Mixer.edit_music(mut mixer: Mixer, music: Music, change: (mut PlayMusic) -> ()) -> bool
```

Changes how a piece plays, and returns whether it does. `fade_in` and `from` only count at the start.

```blood
let _ = mixer.edit_music(theme, { mut how => how.volume = 0.5 })
```

### Mixer.pause_music

```blood
pub fn Mixer.pause_music(mut mixer: Mixer, music: Music)
```

Lets a piece wait where it is.

### Mixer.resume_music

```blood
pub fn Mixer.resume_music(mut mixer: Mixer, music: Music)
```

Goes on where the piece was paused.

### Mixer.stop_music

```blood
pub fn Mixer.stop_music(mut mixer: Mixer, music: Music, seconds: f32 = 0.0)
```

Ends a piece, in so many seconds. It begins at its start the next time.

### Mixer.fade_music

```blood
pub fn Mixer.fade_music(
    mut mixer: Mixer,
    music: Music,
    to: f32,
    seconds: f32,
    then_stops: bool = false,
) -> bool
requires to >= 0.0 && to <= LOUDEST_SETTING
```

Lets a piece go to another volume over so many seconds, times the one it was set to. `then_stops` ends it
there. Returns whether it is playing.

### Mixer.cross_over

```blood
pub fn Mixer.cross_over(
    mut mixer: Mixer,
    from: Music,
    to: Music,
    seconds: f32,
    how: PlayMusic = PlayMusic {},
) -> bool
requires makes_music(how)
```

Goes from one piece into another over so many seconds. Together they are as loud as one all the way. The
second one begins with `how`, unless it plays already. Returns whether the mixer has both.

### Mixer.go_to

```blood
pub fn Mixer.go_to(mut mixer: Mixer, music: Music, seconds: f64) -> bool requires seconds >= 0.0
```

Goes to any time in a piece that is playing or paused, to the sample. Beyond the end it is the end.
Returns whether it could.

### Mixer.set_loop

```blood
pub fn Mixer.set_loop(mut mixer: Mixer, music: Music, part: Repeat) -> bool requires makes_a_part(part)
```

Says which part of a piece is repeated, also while it plays. Returns false, and changes nothing, when
there is no such part. The crossfade is read right away, beside the mixer, so that the sound goes on. A
long one takes longer than a frame of a game all the same, and had better be set before, with
`Stream.set_loop`.

### Mixer.time_of

```blood
pub fn Mixer.time_of(mixer: Mixer, music: Music) -> f64
```

How many seconds into the piece it is. In a part that repeats it goes back with it.

### Mixer.length_of

```blood
pub fn Mixer.length_of(mixer: Mixer, music: Music) -> f64
```

How long a piece is, in seconds. 0 when the mixer does not have it.

### Mixer.problem_of

```blood
pub fn Mixer.problem_of(mixer: Mixer, music: Music) -> Option<BadFile>
```

What was wrong with the file of a piece that ended too early, if anything was.

### Mixer.add

```blood
pub fn Mixer.add(mut mixer: Mixer, move clip: Clip) -> Sound
requires clip.samples.len() % 2 == 0 && clip.rate > 0
```

Takes a sound into the mixer, to be played as often as wanted.

### Mixer.remove

```blood
pub fn Mixer.remove(mut mixer: Mixer, sound: Sound) -> Option<Clip>
```

Takes a sound out of the mixer and hands it back. Wherever it still plays, it stops.

### Mixer.has

```blood
pub fn Mixer.has(mixer: Mixer, sound: Sound) -> bool
```

Whether the mixer has this sound.

### Mixer.seconds_of

```blood
pub fn Mixer.seconds_of(mixer: Mixer, sound: Sound) -> f32
```

How long a sound is in seconds. 0 when the mixer does not have it.

### Mixer.play

```blood
pub fn Mixer.play(mut mixer: Mixer, sound: Sound, how: Play = Play {})
```

Plays a sound from its beginning.

### Mixer.start

```blood
pub fn Mixer.start(mut mixer: Mixer, sound: Sound, how: Play = Play {}) -> Option<Voice>
requires makes_sense(how)
```

Plays a sound that will be changed or stopped on its way, by the voice that this returns. `.None` when the
mixer does not have the sound, and when so many are playing that this one has to give way.

### Mixer.set_giving_way

```blood
pub fn Mixer.set_giving_way(mut mixer: Mixer, gives_way: bool)
```

Whether a sound that starts when all voices are taken may end another one. Without it, the new one is not
played. It is on from the start.

### Mixer.is_playing

```blood
pub fn Mixer.is_playing(mixer: Mixer, voice: Voice) -> bool
```

Whether a voice is playing and not paused.

### Mixer.is_sound_playing

```blood
pub fn Mixer.is_sound_playing(mixer: Mixer, sound: Sound) -> bool
```

Whether a sound is playing anywhere and not paused.

### Mixer.voices_in_use

```blood
pub fn Mixer.voices_in_use(mixer: Mixer) -> u64
```

How many voices are taken, those that are paused among them.

### Mixer.time_in

```blood
pub fn Mixer.time_in(mixer: Mixer, voice: Voice) -> Option<f32>
```

How many seconds into its sound a voice is, or nothing when it has ended.

### Mixer.how

```blood
pub fn Mixer.how(mixer: Mixer, voice: Voice) -> Option<Play>
```

How a voice plays now, or nothing when it has ended.

### Mixer.edit

```blood
pub fn Mixer.edit(mut mixer: Mixer, voice: Voice, change: (mut Play) -> ()) -> bool
```

Changes how a voice plays, and returns whether it still does. Volume, side, speed and place glide.

```blood
let _ = mixer.edit(engine, { mut how => how.speed = 1.5 })
```

### Mixer.pause

```blood
pub fn Mixer.pause(mut mixer: Mixer, voice: Voice)
```

Lets a voice wait where it is. It keeps its place among the voices.

### Mixer.resume

```blood
pub fn Mixer.resume(mut mixer: Mixer, voice: Voice)
```

Goes on where the voice was paused.

### Mixer.stop

```blood
pub fn Mixer.stop(mut mixer: Mixer, voice: Voice, seconds: f32 = 0.0)
```

Ends a voice, in so many seconds.

### Mixer.stop_sound

```blood
pub fn Mixer.stop_sound(mut mixer: Mixer, sound: Sound)
```

Ends a sound wherever it plays.

### Mixer.stop_all

```blood
pub fn Mixer.stop_all(mut mixer: Mixer)
```

Ends all sounds. Music goes on.

## Outlet

```blood
@derive(Copy, Eq)
pub struct Outlet { priv box: u64 }
```

What a loudspeaker gets of a mixer: it takes samples whenever it wants, on any thread, while the game goes
on telling the mixer what to play. Neither waits for longer than one call of the other.

### Outlet.mix

```blood
pub fn Outlet.mix(outlet: Outlet, mut out: [f32]) -> bool requires out.len() % 2 == 0
```

Fills `out` with the next samples, left and right in turn. Returns false when there are none, and then all
is silent.

### Outlet.number

```blood
pub fn Outlet.number(outlet: Outlet) -> u64
```

The outlet as a number, for the callbacks of a system, which can hand over nothing else.

### Outlet.from_number

```blood
pub fn Outlet.from_number(number: u64) -> Outlet
```

The outlet that `number` gave. Any other number gives silence.

## Bus

```blood
@derive(Copy, Eq, Show)
pub enum Bus {
    Music
    /// What happens in the game: steps, shots, buttons.
    Effects
    /// What is always there: wind, water, traffic.
    Surroundings
    /// Everything together, and the last that sound goes through.
    All
}
```

What sounds belong to. Each has a volume and effects of its own.

## Music

```blood
@derive(Copy, Eq, Hash, Show)
pub struct Music {
    pub index: u32
    pub generation: u32
}
```

A piece of music that a mixer has, as `Mixer.add_music` returns it. The generation tells who had the place
before.

## PlayMusic

```blood
@derive(Copy)
pub struct PlayMusic {
    /// What it belongs to, so that all of its kind can be turned down together.
    pub bus: Bus = .Music
    /// 1 is as loud as it was made.
    pub volume: f32 = 1.0
    /// From -1, left, to 1, right.
    pub side: f32 = 0.0
    /// 2 plays twice as fast and an octave higher.
    pub speed: f32 = 1.0
    /// Whether it goes on for ever. Then it repeats the part that `set_loop` or the file names, or all of it.
    pub loops: bool = true
    /// Seconds in which it comes up from silence.
    pub fade_in: f32 = 0.0
    /// Seconds into the piece at which it begins.
    pub from: f64 = 0.0
    /// Where in the world it comes from, such as a radio. Without a place it is the same everywhere.
    pub place: Option<Place> = .None
}
```

How a piece is to be played.

## Falloff

```blood
@derive(Copy, Eq, Show)
pub enum Falloff {
    /// Not at all. Only the side changes.
    None
    /// Evenly, from `near` down to silence at `far`.
    Straight
    /// As in the open air: at twice the distance half as loud. It never ends, but gets very quiet.
    Natural
    /// Faster than in the open air: at twice the distance a quarter as loud.
    Steep
}
```

How a sound gets quieter with distance.

## Place

```blood
@derive(Copy)
pub struct Place {
    /// In metres.
    pub position: math.Vec3 = math.Vec3.ZERO
    /// In metres a second. What comes closer sounds higher.
    pub velocity: math.Vec3 = math.Vec3.ZERO
    /// Within this distance it does not get any louder.
    pub near: f32 = 1.0
    /// Only for `.Straight`: from here on it is silent.
    pub far: f32 = 50.0
    pub falloff: Falloff = .Natural
    /// 2 gets quiet twice as fast, and 0 not at all.
    pub steepness: f32 = 1.0
    /// How much movement changes the pitch. 1 is as in the world, 0 not at all.
    pub doppler: f32 = 1.0
    /// How much stands between the sound and the ears, from 0, nothing, to 1, a thick wall. It makes the
    /// sound duller and quieter.
    pub behind: f32 = 0.0
}
```

Where a sound comes from, and how it gets to the ears.

## Ears

```blood
@derive(Copy)
pub struct Ears {
    pub position: math.Vec3 = math.Vec3.ZERO
    /// Which way the nose points. It need not have a length of 1.
    pub forward: math.Vec3 = math.Vec3.NEG_Z
    pub up: math.Vec3 = math.Vec3.Y
    /// In metres a second.
    pub velocity: math.Vec3 = math.Vec3.ZERO
    /// How fast sound is, in metres a second. Slower makes movement change the pitch more.
    pub speed_of_sound: f32 = 343.0
}
```

Where the ears are. Usually that is the camera.

### Ears.hear

```blood
pub fn Ears.hear(ears: Ears, place: Place) -> Heard
```

How something at `place` sounds here. The mixer asks this for every sound with a place, and a game may as
well, for example to leave out what nobody would hear.

## Heard

```blood
@derive(Copy)
pub struct Heard {
    /// 1 is as loud as it was made.
    pub volume: f32
    /// From -1, left, to 1, right.
    pub side: f32
    /// 2 is twice as fast and an octave higher.
    pub speed: f32
    /// Notes higher than this many hertz get quieter. `OPEN_AIR` when nothing is in the way.
    pub highest: f32
}
```

How a sound with a place arrives at the ears.

## OPEN_AIR

```blood
pub const OPEN_AIR: f32 = 20_000.0
```

The highest note that anybody hears, in hertz. Nothing is taken away from a sound in the open.

## Repeat

```blood
@derive(Copy)
pub struct Repeat {
    pub start: f64 = 0.0
    /// 0 is the end of the piece.
    pub end: f64 = 0.0
    /// For so long, up to 10 seconds, the end goes over into the start, when they do not fit together by
    /// themselves.
    pub crossfade: f64 = 0.0
}
```

Which part is repeated, in seconds. What comes before it is played once.

## Stream

```blood
pub struct Stream {
}
```

A sound file that is read while it plays, so that an hour of music takes no more memory than its file.

```blood
let song = rubra.audio.Stream.open(move bytes)?
let theme = mixer.add_music(move song)
```

### Stream.set_loop

```blood
pub fn Stream.set_loop(mut stream: Stream, wanted: Repeat) -> bool requires makes_a_part(wanted)
```

Says which part is repeated when this is played as music. Returns false, and changes nothing, when there
is no such part or it is shorter than 256 frames. It reads the crossfade right away, so with a long one do
it before the stream goes into a mixer.

### Stream.open

```blood
pub fn Stream.open(move file: Vec<u8>) -> Stream fails { BadFile }
```

Opens WAV, FLAC, QOA, Ogg Vorbis or MP3 from the bytes of the file.

### Stream.format

```blood
pub fn Stream.format(stream: Stream) -> Format
```

Which kind of file it is.

### Stream.rate

```blood
pub fn Stream.rate(stream: Stream) -> u32
```

Samples a second.

### Stream.channels

```blood
pub fn Stream.channels(stream: Stream) -> u64
```

Channels in the file. What is read has always two: more are folded into them, and one goes to both.

### Stream.frames

```blood
pub fn Stream.frames(stream: Stream) -> u64
```

How long it is, in frames. A frame is one sample for the left and one for the right.

### Stream.seconds

```blood
pub fn Stream.seconds(stream: Stream) -> f64
```

How long it is, in seconds.

### Stream.position

```blood
pub fn Stream.position(stream: Stream) -> u64
```

The frame that is read next.

### Stream.is_over

```blood
pub fn Stream.is_over(stream: Stream) -> bool
```

Whether everything was read.

### Stream.repeated_part

```blood
pub fn Stream.repeated_part(stream: Stream) -> Option<(u64, u64)>
```

The part that the file itself says is to be repeated, in frames, from the first to the one after the last.
Ogg Vorbis and FLAC say so with the tags LOOPSTART and LOOPLENGTH or LOOPEND.

### Stream.problem

```blood
pub fn Stream.problem(stream: Stream) -> Option<BadFile>
```

What was wrong with the file further on, if anything was. The sound ends there.

### Stream.read

```blood
pub fn Stream.read(mut stream: Stream, mut out: [f32]) -> u64
```

Reads the next frames into `out`, left and right in turn, and returns how many came. Fewer than there is
room for means that this is the end.

### Stream.go_to

```blood
pub fn Stream.go_to(mut stream: Stream, frame: u64)
```

Goes on reading from any frame, to the sample. Beyond the end it is the end.

## Ring

```blood
pub struct Ring {
}
```

Frames that are mixed and not heard yet. One thread puts them in, and one other takes them out. Neither
ever waits for the other, and neither asks for memory.

```blood
// The thread that mixes, whenever there is room:
while core_feed(mut mixer, ring) {}
// The loudspeaker, when it wants samples:
let _ = ring.take(mut out)
```

### Ring.new

```blood
pub fn Ring.new(taken_at_once: u64) -> Ring requires taken_at_once > 0 && taken_at_once <= MOST_TAKEN
```

A ring for a loudspeaker that takes up to so many frames at once. It has room for two times that and one
block of the mixer, so that nothing is missing whatever the one is and however little they fit together.
Loudspeakers with 44,100 samples a second take 441 or 1024, and a block is 256.

### Ring.ready

```blood
pub fn Ring.ready(ring: Ring) -> u64
```

Frames that are ready for the loudspeaker. Divided by its rate, this is how late a sound is heard.

### Ring.room

```blood
pub fn Ring.room(ring: Ring) -> u64
```

Frames that there is room for.

### Ring.missed

```blood
pub fn Ring.missed(ring: Ring) -> u64
```

Frames that were missing so far. When this grows, the thread that mixes comes too late.

### Ring.put

```blood
pub fn Ring.put(ring: Ring, samples: [f32]) -> u64 requires samples.len() % 2 == 0
```

Puts frames in, left and right in turn, as many as there is room for. Returns how many. Only for the
thread that mixes.

### Ring.take

```blood
pub fn Ring.take(ring: Ring, mut out: [f32]) -> u64 requires out.len() % 2 == 0
```

Takes frames out until `out` is full. What is missing is silent. Returns how many there were. Only for the
thread of the loudspeaker.

## Sound

```blood
@derive(Copy, Eq, Hash, Show)
pub struct Sound {
    pub index: u32
    pub generation: u32
}
```

A sound that a mixer has, as `Mixer.add` returns it. The generation tells who had the place before.

## Voice

```blood
@derive(Copy, Eq, Hash, Show)
pub struct Voice {
    pub index: u32
    pub generation: u32
}
```

One time that a sound plays. It stays valid, and harmless, after that has ended.

## Play

```blood
@derive(Copy)
pub struct Play {
    /// What it belongs to, so that all of its kind can be turned down together.
    pub bus: Bus = .Effects
    /// 1 is as loud as it was made.
    pub volume: f32 = 1.0
    /// From -1, left, to 1, right. A sound with a place comes from there instead.
    pub side: f32 = 0.0
    /// 2 plays twice as fast and an octave higher.
    pub speed: f32 = 1.0
    /// Whether it begins again at its end, until it is stopped.
    pub loops: bool = false
    /// Seconds in which it comes up from silence.
    pub fade_in: f32 = 0.0
    /// When there are too many, the one with the lowest number gives way.
    pub priority: i32 = 0
    /// Where in the world it comes from. Without a place it is the same everywhere.
    pub place: Option<Place> = .None
}
```

How a sound is to be played.
