# Voices

At the end of this page somebody in your game speaks, the music makes room, and a mouth moves with the words.

Most games need no spoken words. Take the first way that is good enough:

| | For | Costs |
|---|---|---|
| [A voice without words](#a-voice-without-words) | Any text on the screen, in every language at once | no file |
| [Kenney](https://kenney.nl/assets/category:Audio) | An announcer: numbers, "congratulations", "begin". Two packs, 142 files, in English, under CC0 | 1 file a word |
| [Ara 3D Gen](https://ara3dgen.com/tools/text-to-speech/) | Whole sentences in 31 languages, Indonesian among them | about 16 KB a second as MP3 |
| Yourself and your friends | What has to be felt. No program comes near a person who means it | a quiet room |

## A voice without words

One short sound for every second letter, a little higher or lower each time. Give everyone in the game a pitch of their own: 150 is a large man, and 330 a child. Before the loop:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
let letter = window.mixer.add(rubra.audio.Recipe {
    wave: .Triangle
    from: 330.0
    to: 300.0
    seconds: 0.07
    fade: 0.03
    ..rubra.audio.Recipe.of(.Blip)
}.clip())
let chance = rubra.core.Random.new(3)
let line = "Welcome. What would you like today?"
let (shown, wait): (u64, f32) = (0, 0.0)

// And in the loop:
wait -= window.seconds
if wait <= 0.0 && shown < line.len() {
    let byte = line.byte(shown)
    shown += 1
    // It takes a breath where a sentence ends.
    wait = if byte == '.' || byte == '?' { 0.25 } else { 0.05 }
    if byte > ' ' && shown % 2 == 0 {
        window.mixer.play(letter, rubra.audio.Play { speed: chance.between(0.85, 1.2) })
    }
}
```

`shown` also says how much of the line to write on the screen, so the words appear as they are spoken.

## Whole sentences

```bash
export ARA3D_TELEMETRY=0
bunx --bun ara3d@0.34.0 speak "Selamat datang. Mau pesan apa?" --lang id --voice F2 --out welcome.mp3
```

The first time it loads about 200 MB, which takes some minutes. After that a line takes about five seconds, and nothing leaves your computer. There are ten voices, `F1` to `F5` and `M1` to `M5`. **Listen to every line.** Names and words from other languages go wrong first, and often come right when they are written as they sound.

- The voices are the model Supertonic 3. [Its licence](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE) claims no rights in what you make, also when you sell it, but it has rules. One is that people are told that **a machine speaks**: say so in the credits. Another is that nobody is imitated without their consent.
- Look at the licence of any other voice too. The only Indonesian one of [Piper](https://huggingface.co/rhasspy/piper-voices) was made from recordings that are not for games that are sold.

Play it like any other sound. With these lines the music steps back while somebody speaks, and the settings let players choose whether they want to read it. `play` is `game.play` in a game from `rubra new`:

<!-- at hand: mut window: rubra.macos.Window, mut play: rubra.game.Play<u8>; needs: rubra.macos.Host -->
```blood
let assets = rubra.game.Assets.new()
let welcome = assets.sound(mut window.mixer, "sounds/welcome.mp3")
window.mixer.set_ducking(rubra.audio.Ducking { ducks: .WhenTold, to: 0.3 })
play.choices = [.Subtitles]

// When they begin to speak:
let speaking = window.mixer.start(welcome, rubra.audio.Play { priority: 10 })
play.subtitles.say("Selamat datang. Mau pesan apa?", who: "Cook", seconds: window.mixer.seconds_of(welcome))

// And in the loop, above `window.show()`:
let is_speaking = if speaking is .Some(voice) { window.mixer.is_playing(voice) } else { false }
window.mixer.duck(is_speaking)
play.show_subtitles(mut window.sheet)
```

**Always show the words as well.** Many play without sound, and some cannot hear it. How to write noises and where they come from stands on the page of [`rubra.game`](../../pkg/game/README.md#let-everybody-play).

## A mouth that moves

People from Ara have a shape named `jawOpen`. Open it by how loud the voice is at this moment. For that the game has to look into the sound, so read it once more above the loop, in `main` with [`return 1`](wrong.md#return-in-main) for `return`:

<!-- at hand: ; needs: rubra.macos.Host -->
```blood
let bytes = rubra.core.Files.read("sounds/welcome.mp3") catch { _ => return }
let clip = rubra.audio.Clip.open(bytes) catch { rubra.audio.BadFile { .. } => return }
```

This function belongs at the end of `main.blood`. `spoken` is the time since the line began:

```blood
/// Opens the mouth of somebody as far as the voice is loud at this moment.
priv fn move_mouth(
    mut stage: rubra.scene.Stage,
    who: rubra.core.Entity,
    model: rubra.model.Model,
    clip: rubra.audio.Clip,
    spoken: f32,
) {
    let first = std.num.min((spoken * clip.rate.to_f32()).to_u64() * 2, clip.samples.len())
    let last = std.num.min(first + clip.rate.to_u64() / 10, clip.samples.len())
    let loudest: f32 = 0.0
    for i in first..last { loudest = std.num.max(loudest, clip.samples[i].abs()) }
    let _ = stage.edit_pose(who, { figure, mut pose =>
        for part in model.parts {
            let jaw = model.meshes[part.mesh].morphs.find_index({ morph => morph.name == "jawOpen" })
            if jaw is .Some(at) {
                pose.shapes[figure.nodes[part.node].first_shape + at] = std.num.min(loudest, 0.4)
            }
        }
    })
}
```

Call it in the loop, behind `stage.advance` and above `stage.draw`: `move_mouth(mut stage, cook, model, clip, spoken)`. `cook` is somebody with a figure from `model`, as in [Somebody to play](hero.md#legs). More than 0.4 looks like a shout. This is enough for a face that is a few metres away.

## Try this

Give two people a pitch each, and let them talk in turn. You see that it is right when you know who speaks with your eyes shut.
