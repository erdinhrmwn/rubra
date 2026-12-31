# Grass, day and weather

At the end of this page grass bends where somebody runs, a day passes in ten minutes, and rain begins when you press R. It works in any game in 3D, and best on [wide land](wide-world.md).

## Grass

Grass is kept once, in `new_game`, which needs the picture for that: `new_game(mut window.picture)`. Give `Game` a field `grass: rubra.draw.Grass`, and this as its value:

<!-- at hand: mut picture: rubra.draw.Picture -->
```blood
let grass = picture.keep_grass(rubra.draw.GrassKind { height: 0.4, reach: 30.0 })
```

At the end of `frame` it is drawn, with `place` as the place of the hero:

<!-- at hand: mut picture: rubra.draw.Picture, mut grass: rubra.draw.Grass, place: math.Vec3, height: (f32, f32) -> f32 -->
```blood
picture.press_grass(place, 0.7)
grass.draw(mut picture, { x, z => height(x, z) }, { x, z => if std.f32.abs(x) < 2.0 { 0.0 } else { 1.0 } })
```

- **The first function says how high the ground is**, and the second how thick the grass grows, from 0 to 1. Here a path of four metres stays free. On level ground the first is `{ _, _ => 0.0 }`.
- It only grows around the eye, up to `reach`. So it costs the same on a meadow and on an island.
- Each patch is asked once. When the ground changes, call `grass.forget()`.

## Day and weather

Two more fields: `day: rubra.draw.Day { hour: 9.0 }` and `weather: rubra.draw.Weathering {}`. This goes to the end of `frame` as well. `seconds` is `game.play.seconds`, so that the day stands still in a menu:

<!-- at hand: mut day: rubra.draw.Day, mut weather: rubra.draw.Weathering, input: rubra.input.Input, mut picture: rubra.draw.Picture, seconds: f32 -->
```blood
day.hour = (day.hour + seconds * 24.0 / 600.0) % 24.0
if input.was_pressed(.R) { weather.goal = rubra.draw.Weather.RAINING }
weather.advance(seconds)
day.light(mut picture, weather.now)
weather.now.fall(mut picture, { _ => true })
```

`light` sets the sun or the moon, the sky, the stars and the fog, so take out what your game sets of those itself. `goal` is where the weather goes, which takes about eight seconds. The ground gets wet while it rains, and needs a minute to dry. There are `CLEAR`, `CLOUDY`, `RAINING`, `SNOWING` and `MISTY`, and you can fill in a `Weather` of your own.

**The function in `fall` says what lies under the open sky.** Without it, it rains in your house. For a house of 6 by 6 metres in the middle:

<!-- at hand: weather: rubra.draw.Weathering, mut picture: rubra.draw.Picture -->
```blood
weather.now.fall(mut picture, { place => std.f32.abs(place.x) > 3.0 || std.f32.abs(place.z) > 3.0 })
```

Its floor gets wet all the same, until its material says `keeps_dry`: [`rubra.draw`](../../pkg/draw/README.md#day-and-weather).

## Try this

Let the weather change by itself, each time a clock of your own has run for two minutes. You see that it is right when snow turns into rain without a jump, and the ground is white for a while longer.
