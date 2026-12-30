# Sounds

At the end of this page each coin sounds a little higher than the last one, crates bang as hard as they fall, steps are heard while somebody walks, and music steps back behind them.

[Making sounds](making-sounds.md) says where sounds come from. This page is about playing the right one at the right moment. It goes on from [a first game](coins.md), and needs no files.

## When a coin is picked up

A sound is made once, above the loop, and played as often as you like:

<!-- at hand: mut window: rubra.macos.Window, coins: Vec<rubra.core.Entity>; needs: rubra.macos.Host -->
```blood
let ring = window.mixer.add(rubra.audio.Clip.made(.Coin))

// And in the loop, where a coin is picked up:
let higher = (12 - coins.len()).to_f32() * 0.04
window.mixer.play(ring, rubra.audio.Play { volume: 0.5, speed: 1.0 + higher })
```

`speed` makes a sound higher and shorter: 2 is an octave. Twelve times the same is dull, and twelve that go up are something to collect.

## When something is hit

The stage says who was hit hard, where, and how fast. So the sound belongs there, and not to the crate:

<!-- at hand: mut window: rubra.macos.Window, stage: rubra.scene.Stage, camera: rubra.camera.Camera, bang: rubra.audio.Sound; needs: rubra.macos.Host -->
```blood
// In the loop, before anything is played. The ears are those of the camera.
window.mixer.listen(rubra.audio.Ears { position: camera.place(), forward: camera.forward() })

// Behind `stage.advance`. `bang` is `Clip.made(.Hit)`, added above the loop.
for hit in stage.hits {
    let volume = (hit.speed / 10.0).min(1.0)
    let place = rubra.audio.Place { position: hit.at }
    window.mixer.play(bang, rubra.audio.Play { volume, place: .Some(place) })
}
```

With a `place` a sound comes from its side, and is quieter further away. [The stage](stage.md) has crates to try it with.

## Feet

A step is heard each time that somebody has come far enough, and only on the ground. By time it would go on against a wall.

<!-- at hand: mut window: rubra.macos.Window, stage: rubra.scene.Stage, hero: rubra.core.Entity, step: rubra.audio.Sound; needs: rubra.macos.Host -->
```blood
let far: f32 = 0.0
let before = math.Vec3.ZERO

// In the loop, behind `stage.advance`. `step` is `Clip.made(.Blip)` for now.
let place = stage.position(hero) ?? math.Vec3.ZERO
if stage.is_standing(hero) { far += place.distance(before) }
before = place
if far > 1.6 {
    far = 0.0
    window.mixer.play(step, rubra.audio.Play { volume: 0.15, speed: 0.5 })
}
```

Metres from one foot to the other: 1.6 for a run, and 0.75 for a walk.

## Music

Put a song into `games/meadow/music/`. The first two lines go above the loop:

<!-- at hand: mut window: rubra.macos.Window, mut assets: rubra.game.Assets, is_won: bool; needs: rubra.macos.Host -->
```blood
let song = assets.music(mut window.mixer, "music/meadow.ogg")
window.mixer.play_music(song, rubra.audio.PlayMusic { volume: 0.4, fade_in: 2.0 })
// Quieter by itself while an effect is heard.
window.mixer.set_ducking(rubra.audio.Ducking { ducks: .ForEffects, to: 0.5 })
```

`assets` is `rubra.game.Assets.new()`. When the file is missing there is silence in its place, and `assets.problems` says so.

## How loud

- **Music at 0.4 and effects at 0.5** are a good beginning. Several at once add up.
- **Players turn it down themselves** when the game has menus: `play.set_volumes(mut window.mixer)` in the loop, which `rubra new` has written already.
- **What is heard all the time gets on nerves first.** Listen to your steps for ten minutes before you decide on them.

## Try this

Let the hero land with a sound that is louder after a high jump. Keep how high they were, and look when `is_standing` turns true. You see that it is right when a hop is hardly heard, and a fall from the ferry is.
