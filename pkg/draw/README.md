# rubra.draw

Draws a world in 3D: lights, shadows, materials, sky, weather, particles and marks, and leaves out what nobody sees. A game fills a `Picture` in each frame, and the package for its system
puts that on the screen.

**When to leave it out:** A flat game needs only `rubra.draw2d`.

## Smallest example

A red crate on green ground, in the light of the sun. It prints how red the middle of the picture is, from 0 to 255.

```blood
namespace crate

pub fn main() -> u8 {
    provide { std.sys.Host, rubra.metal.Metal } {
        let picture = rubra.draw.Picture.new()
        picture.look(math.Vec3.new(3.0, 2.0, 5.0), math.Vec3.ZERO)
        picture.sun(math.Vec3.new(-1.0, -2.0, -1.5))
        picture.plane(math.Vec3.new(0.0, -0.5, 0.0), 20.0, rubra.core.Colour.GREEN)
        picture.cube(math.Vec3.ZERO, 1.0, rubra.core.Colour.RED)

        let .Ok(card) = try rubra.metal.open() else { return 1 }
        let .Ok(shot) = try card.shoot(picture, 320, 200) else { return 1 }
        std.sys.Stdio.eprintln("${shot.at(160, 100).r}")
    }
    0
}
```

## Light

```blood
namespace evening

pub fn main() -> u8 {
    provide { std.sys.Host, rubra.metal.Metal } {
        let picture = rubra.draw.Picture.new()
        let gold = picture.keep_material(rubra.model.Material { metal: 1.0, roughness: 0.3 })
        picture.look(math.Vec3.new(0.0, 2.0, 6.0), math.Vec3.ZERO)
        picture.sun(math.Vec3.new(0.4, -0.3, -1.0), rubra.core.Colour.GOLD, 0.6)
        picture.sky = .Coloured(rubra.draw.ColouredSky { stars: 0.3 })
        picture.fog = rubra.draw.Fog { by: .Thickness(0.02), sky: 1.0 }
        picture.plane(math.Vec3.new(0.0, -1.0, 0.0), 100.0, rubra.core.Colour.GREEN)
        picture.ball(math.Vec3.ZERO, 1.0, rubra.core.Colour.GOLD, gold)
        picture.lamp(rubra.draw.Lamp { at: math.Vec3.new(2.0, 1.0, 2.0), colour: rubra.core.Colour.BLUE })

        let .Ok(card) = try rubra.metal.open() else { return 1 }
        let .Ok(shot) = try card.shoot(picture, 320, 200) else { return 1 }
        std.sys.Stdio.eprintln("${shot.at(160, 100).r}")
    }
    0
}
```

| What | How |
|---|---|
| The sun | `sun(way, colour, strength)`. A strength of 1 makes a white wall that faces it white |
| Lamps | `lamp(Lamp { .. })` in every frame. With a `cone` it is a spot light. Up to 128 shine at once, and each dot only looks at those that reach it. Of more, those closest to the eye shine |
| Materials | `keep_material` once, and then with every cube, ball or mesh that is made of it: rough or metal, clear coat, light through skin, glow, seen from both sides, with holes |
| Pictures on them | `keep_file` for PNG, JPEG, WebP and KTX2, `keep_packed` for a KTX2 picture that was read already, or `keep_dots`. Their ids go to `keep_material`: colour, bumps, roughness and metal, shade, glow, reflection and its colour, and coat with its roughness and bumps. A mesh needs no directions for the bumps |
| Large pictures | KTX2 with BC7 or ASTC stays packed on the card, which takes a quarter of the memory |
| Shadows | The sun throws them by itself, in two layers by distance, or up to four that each go further than the one before and take over softly: `reach` up to 1,000 metres with `layers: 4`. `shadows` has how far they go, how fine and how dark they are |
| Shadows of lamps | `throws_shadow: true` for a lamp or a spot light. `shadows.lamps` is how many may at once, 4 unless the game says more. Of more, those that light most of what is seen do. A spot light needs one look at the things around it, and a lamp that shines everywhere six |
| Sky | `sky`: one colour, colours from the ground to the zenith with sun, stars and northern lights, or a picture of the game's own. Things are lit by it, and mirrors show it, blurred on rough ones |
| Fog | `fog`: by distance in three ways, on the ground, and mixed with the sky |

Mirrors show the sky by themselves, and what stands around them once it is caught, see below. 
## Mirrors and wet ground

Whatever is smooth shows the sky. To show what stands around as well, a game says in which room, and from where that is caught. The card looks from there to all six sides, and everything smooth in the room shows it, softer the rougher
it is. Of a sky there is nothing in it, so that one that changes is still right.

<!-- at hand: mut window: rubra.macos.Window, wet: rubra.draw.MaterialId; needs: rubra.macos.Host -->
```blood
let street = rubra.draw.Surroundings {
    at: math.Vec3.new(0.0, 1.4, 0.0)
    low: math.Vec3.new(-4.0, 0.0, -11.0)
    high: math.Vec3.new(4.0, 6.0, 11.0)
}
if window.picture.keep_surroundings(street) is .Some(room) {
    // Everything that stands around is in the picture now, and the mirrors are not yet.
    window.catch(room) catch { wrong => std.sys.Stdio.eprintln(wrong.why) }
}
window.picture.plane(math.Vec3.ZERO, 60.0, rubra.core.Colour.GREY, wet)
```

It is taken to stand along the walls of the room, so a room that fits the walls gives a mirror that fits as well. Up to eight rooms are kept, `drop_surroundings` makes place, and `mirror_dots` says how closely they show it. Catching is
as much work as six small pictures: do it when a level begins or something large has moved, and not in every frame. A card has the same as `card.catch(mut picture, room)`.

## Models and figures

`keep_model` takes a model from [`rubra.model`](../model/README.md) with its materials and pictures. After that any number of figures can be drawn with it, each in a pose of its own. The card
bends them, and those with the same model are drawn at once. Their shadows bend with them.

<!-- at hand: mut picture: rubra.draw.Picture, model: rubra.model.Model, mut player: rubra.model.Player, mut pose: rubra.model.Pose, placing: rubra.core.Placing, seconds: f32, mut level: u64 -->
```blood
// Once, while the game loads. Two simpler versions are made for far away.
let hero = picture.keep_model(model, [0.4, 0.1]) catch { wrong => return }

// In every frame.
player.advance(seconds)
player.pose(model.figure, mut pose)
level = picture.level_for(hero, placing, level)
picture.figure(hero, pose, placing, rubra.core.Colour.WHITE, level)
```

| What | How |
|---|---|
| A model that stands still | `picture.model(hero, placing)` |
| Simpler versions | `level_for` gives the simplest whose mistakes are smaller than a dot. Keep it for each figure and hand it in again, so that nothing flickers |
| A mesh with bones or other shapes by hand | `keep`, and then `bent(mesh, placing, bones, shapes)` with a matrix for each bone. `keep_versions` adds simpler triangles |
| Made ready beside the game | `ready_model` and `ready_file` do all that takes long without a `Picture`, so a helper can call them, and `keep_ready_model` and `keep_ready` hand over. `rubra.game.Wanted` does it by the name of a file |
| Pictures in files of their own | `keep_model(model, [], [("bricks.png", bytes)])` |

## Land

A `Terrain` is land from heights in rows, or from a picture in which white is high. It is drawn in parts: what nobody sees is left out, and what is far away has fewer triangles, as long as that is less than a dot off.

<!-- at hand: mut picture: rubra.draw.Picture, file: Vec<u8>, grass: rubra.draw.MaterialId, oak: rubra.draw.ModelId, from: math.Vec3, along: math.Vec3 -->
```blood
let land = rubra.draw.Terrain.of_picture(file, math.Vec3.new(1.0, 60.0, 1.0)) catch { wrong => return }
let trees = land.spread(rubra.draw.Spread { count: 800, apart: 3.0, most_slope: 0.5, sunk: 0.1 })
// In every frame:
land.draw(mut picture, grass)
for tree in trees { picture.model(oak, tree.placing, tree.colour) }
// Whenever the game wants to know, or to dig:
let high = land.height_at(4.0, -7.5) ?? 0.0
if land.ray(from, along, 500.0) is .Some(hit) {
    land.change(hit.place, 3.0, { at, out => at.y - 0.5 * (1.0 - out * out) })
}
```

| | |
|---|---|
| Heights | `Terrain.of_heights` as numbers, `of_picture` from PNG, JPEG or WebP, or `flat`. A PNG with 16 bits gives smooth land. A height that is no number is a hole |
| Asking | `height_at`, `normal_at`, `slope_at` in radians, `ray`, `extent`. They tell of the very triangles that are drawn close by |
| Changing it | `change` makes only the parts around the place anew |
| Pictures on it | One metre has a picture once. The `scale` of a `PictureUse` changes that. A shader of the game can go by `seen.place.y` and `seen.normal.y`, for snow on top and rock on slopes |
| Spreading things | `spread` finds places by height, slope and distance from each other, inside of a part and outside of what stays `free`. Trees stand upright, and stones lean with `leaning: 1.0`. The same `seed` gives the same places |
| Standing on it | `Stage.add_terrain` of `rubra.scene`, or `Ground.of_heights(land.heights().to_vec(), land.across(), land.size())` of `rubra.physics` |

Making large land takes a while, and changes nothing outside of it, so a helper can do it beside the game, see `rubra.core.with_helper`.

## Large worlds

Many things that are far away become one light mesh, made beforehand by plain functions, so a helper can do it. `far_mesh` writes the colour of a material and its pictures into the corners,
`far_group` puts many things together and simplifies them by an error in metres, and the picture takes the group once that error is under a dot.

<!-- at hand: mut picture: rubra.draw.Picture, trunk: rubra.model.Mesh, crown: rubra.model.Mesh, places: Vec<rubra.core.Placing>, oak: rubra.draw.MeshId, mut was_group: bool -->
```blood
// Once.
let things = [ rubra.draw.FarThing { mesh: i % 2, placing: places[i] } for i in 0..places.len() ]
let wood = picture.keep_far_group(rubra.draw.far_group([trunk.clone(), crown.clone()], things, 0.6))
// In every frame.
was_group = picture.is_far_enough(wood, rubra.core.Placing {}, was_group)
if was_group {
    picture.group(wood, rubra.core.Placing {})
} else {
    for place in places { let _ = picture.mesh(oak, place) }
}
```

What is behind hills and houses is left out once a game names what hides, in each frame. It is worked out on the CPU, so it is the same everywhere. What is hidden still throws its shadow.

<!-- at hand: mut picture: rubra.draw.Picture, house: rubra.core.Placing, land: rubra.draw.Terrain -->
```blood
picture.hides_box(rubra.draw.cube_mesh().extent(), house)
// After the eye has been set.
picture.hides_terrain(land)
```

A box has to lie within what is drawn there, such as the walls of a house: `hiding_box` gives that of a mesh that is closed and fills its box.

## Grass

Grass grows in patches around the eye, on fixed places in the world, on the slope of the land. It bends in the wind and gives way to who walks there, and it rises again within about a second.

<!-- at hand: mut picture: rubra.draw.Picture, land: rubra.draw.Terrain, hero: math.Vec3 -->
```blood
// Once.
let meadow = picture.keep_grass(rubra.draw.GrassKind { height: 0.4, reach: 40.0 })
// In every frame. Both functions are asked once for each patch that comes near.
picture.press_grass(hero, 0.7)
meadow.draw(mut picture, { _, _ => 0.0 }, { _, _ => 1.0 })
```

`forget` asks again after the land has changed, and `leave` lets go of it. It throws no shadows, and receives them.

## Day and weather

`Day` says where the sun stands at an hour, or the moon at night, and sets sun, sky, stars, fog and the ground. `Weather` has clouds, rain, snow, mist, wind, and how wet and white the ground is, and `Weathering` takes one into the next.

<!-- at hand: mut picture: rubra.draw.Picture, mut weather: rubra.draw.Weathering, seconds: f32 -->
```blood
weather.goal = rubra.draw.Weather.RAINING
// In every frame.
weather.advance(seconds)
rubra.draw.Day { hour: 17.5 }.light(mut picture, weather.now)
// Nothing falls where the game says that a roof is.
weather.now.fall(mut picture, { place => place.y > 3.0 })
```

`Picture.wet` and `white` make what looks up darker and shinier, or white. A material with `keeps_dry` in its `Extras` stays as it is, such as what stands indoors.

## What is let go of

Everything that is kept stays until it is dropped: `drop` for a mesh, `drop_image`, `drop_material`, `drop_shader`, and `drop_model` for a model with all that came with it. The memory of the game is free at once, and that
of the card a second later.

<!-- at hand: mut picture: rubra.draw.Picture, castle: rubra.draw.ModelId, bark: rubra.draw.ImageId, trunk: rubra.draw.MaterialId -->
```blood
let _ = picture.drop_model(castle)
let _ = picture.drop_material(trunk)
let _ = picture.drop_image(bark)
// Its number is of no use any more, and never means what takes its place.
assert !picture.has_model(castle)
```

Nothing breaks when something that was dropped is still used. A material goes on without its picture or its shader, a thing whose material is gone looks as with `UNLIT`, a model that is gone shows nothing, and a sky is plain. The same
shader kept twice goes with the second drop. `rubra.game.Assets.forget` drops by the name of the file.

## Glass, sparks and marks

A material with `see_through: .Blended` lets shine through what is behind it, as far as its colour is not solid. Such things are sorted by themselves, the furthest first. `Extras` say more about
how a material is put into the picture:

```blood
namespace glass

pub fn main() -> u8 {
    provide { std.sys.Host, rubra.metal.Metal } {
        let picture = rubra.draw.Picture.new()
        let glass = picture.keep_material(rubra.model.Material { metal: 0.0, roughness: 0.05, see_through: .Blended })
        let on_top = rubra.draw.Extras { states: .Some(rubra.draw.States { is_hidden: false }) }
        let arrow = picture.keep_material(rubra.model.Material { is_unlit: true }, [], on_top)
        picture.look(math.Vec3.new(0.0, 1.0, 5.0), math.Vec3.ZERO)
        picture.ball(math.Vec3.ZERO, 1.0, rubra.core.Colour.new(120, 200, 255, 90), glass)
        picture.cube(math.Vec3.new(0.0, 0.0, -2.0), 0.5, rubra.core.Colour.GOLD, arrow)
        picture.sprite(math.Vec3.Y, 0.4, rubra.core.Colour.GOLD, rubra.draw.SHINING)

        let .Ok(card) = try rubra.metal.open() else { return 1 }
        let .Ok(shot) = try card.shoot(picture, 320, 200) else { return 1 }
        std.sys.Stdio.eprintln("${shot.at(160, 100).r}")
    }
    0
}
```

| What | How |
|---|---|
| Materials that are there already | `PLAIN` is something like paint, `UNLIT` shows a colour as it is, and `SHINING` adds its light to what is behind it |
| `States` | Whether a thing is solid, seen through or adds its light, which side is seen, whether it hides what is behind it, and whether anything hides it |
| Squares and sprites | `square` lies as you say, and `sprite` faces the eye. Ten thousands of them are fine |
| Loose shapes | `loose` draws triangles that are new in each frame, with a colour at each corner |

These throw no shadows. A thing that is seen through is sorted by its middle, so two large ones that go through each other may look wrong.

## Sparks, smoke and ribbons

Particles are many small things that fly for a moment. A trail is a ribbon behind one thing that moves. Both look the same at any frame rate.

```blood
namespace fountain

pub fn main() -> u8 {
    provide { std.sys.Host, rubra.metal.Metal } {
        let picture = rubra.draw.Picture.new()
        picture.look(math.Vec3.new(0.0, 1.5, 5.0), math.Vec3.new(0.0, 1.0, 0.0))
        let sparks = rubra.draw.Particles.new(500, rubra.draw.ParticleKind {
            speed: [2.0, 5.0]
            colour: rubra.core.Colour.GOLD
            stretch: 0.02
        })
        let fountain = rubra.draw.Stream.new(200.0)
        let comet = rubra.draw.Trail.new(rubra.draw.TrailKind { width: 0.3, colour: rubra.core.Colour.SKY_BLUE })

        // A second of the game, at 60 frames.
        for frame in 0..60 {
            let seconds: f32 = 1.0 / 60.0
            sparks.stream(mut fountain, math.Vec3.ZERO, seconds)
            sparks.step_against(seconds) { from, to =>
                if to.y >= 0.0 { return .None }
                .Some(rubra.draw.Obstacle { place: math.Vec3.new(to.x, 0.0, to.z), normal: math.Vec3.Y })
            }
            let angle = frame.to_f32() / 10.0
            comet.step(seconds)
            comet.push(math.Vec3.new(std.f32.cos(angle), 2.0, std.f32.sin(angle)))
        }
        picture.particles(sparks, rubra.draw.SHINING)
        picture.trail(mut comet, rubra.draw.SHINING)

        let .Ok(card) = try rubra.metal.open() else { return 1 }
        let .Ok(shot) = try card.shoot(picture, 320, 200) else { return 1 }
        std.sys.Stdio.eprintln("${shot.at(160, 100).r}")
    }
    0
}
```

| What | How |
|---|---|
| Many at once | `particles.burst(place, count)`. To send them off a wall, set `particles.kind.way` first |
| A steady stream | A `Stream` for each source, and `particles.stream(mut stream, place, seconds)` before the step. Begin a new one when the source is set somewhere else |
| Move them | `step(seconds)`, or `step_against(seconds) { from, to => .. }`, which says what is in the way |
| Draw them | `picture.particles(particles, SHINING)`. The processor moves them, and the card draws all of them at once. Smoke wants a material of its own with a soft picture |
| A ribbon | `trail.step(seconds)`, `trail.push(place)` in every frame, also while the thing stands still, and `picture.trail(mut trail)` |

A pool and a trail never grow. When a pool is full, new particles are left out, and a full trail loses its oldest places.

## Lines and marks

Lines show what a game thinks, such as where a shot goes. Marks stay where something happened, until they fade.

<!-- at hand: mut picture: rubra.draw.Picture -->
```blood
let holes = rubra.draw.Marks.new(200)
let tracks = rubra.draw.Marks.new()
let (place, normal) = (math.Vec3.new(0.0, 1.0, -3.0), math.Vec3.Z)
holes.add(rubra.draw.Mark { place, normal, size: math.Vec2.splat(0.1) })
tracks.add(rubra.draw.Mark { place: math.Vec3.ZERO, size: math.Vec2.new(0.3, 1.0), lifetime: 60.0 })

// In every frame.
holes.update(0.016)
tracks.update(0.016)
holes.draw(mut picture)
tracks.draw_on_ground(mut picture, { x, _ => 0.2 * std.f32.sin(x) })
picture.line(math.Vec3.new(0.0, 1.0, 3.0), place, rubra.core.Colour.RED)
picture.grid(math.Vec3.ZERO, 20, 1.0, rubra.core.Colour.GREY)
```

| What | How |
|---|---|
| A line, a ray, a grid | `line(from, to, colour)`, `ray(from, way, length, colour)`, `grid(at, squares, size, colour)` |
| Edges of a box or a ball | `outline_box(mesh.extent(), colour, placing)`, `outline_ball(at, radius, colour)` |
| Edges of a mesh | `edges_of(mesh)` once, then `lines(edges, colour, placing)` in every frame |
| How lines look | A `Pen` at the end: 2 dots wide by default, or `.Metres(0.05)`. `dots_high` is how high the picture is in dots, 1080 by default. With a material that is not hidden, they shine through walls |
| Marks | `Marks.new(capacity)` for each kind. A hit gives place and normal, and with `rubra.physics` its colour: `world.surfaces.of(hit.material).mark_colour` |
| Drawing marks | `draw` as flat squares, or `draw_on_ground` with a function that says how high the ground is. It has to be the ground that is seen |

## What the player holds

In first person a weapon or a lamp is seen right before the eye. Between `begin_hand` and `end_hand`, meshes and models are placed from there: `x` to the right, `y` up, and `-z` ahead.

<!-- at hand: mut picture: rubra.draw.Picture, gun: rubra.draw.ModelId -->
```blood
picture.begin_hand()
picture.model(gun, rubra.core.Placing.at(math.Vec3.new(0.2, -0.2, -0.5)))
picture.end_hand()
```

- **It never goes through a wall,** however close the player stands to one.
- **It is in the light of the world:** in a dark room it is dark, and a lamp beside the player lights it. It throws no shadow itself.
- **It has a lens of its own,** 50 degrees. When the lens of the world gets wider or zooms in, it stays as it is.
- Put the eye where it belongs before `begin_hand`. Lines, marks and particles belong to the world, also between the two.

## What the mouse points at

`Eye.ray_through` turns the mouse into a ray, and these say what it meets. Keep a `MeshTree` for each mesh.

```blood
namespace pick

pub fn main() {
    let eye = rubra.draw.Eye { place: math.Vec3.new(0.0, 0.0, 5.0) }
    let ball = rubra.draw.MeshTree.new(rubra.draw.ball_mesh())
    let placing = rubra.core.Placing { scale: math.Vec3.new(4.0, 1.0, 1.0) }

    let mouse = math.Vec2 { x: 400.0, y: 180.0 }
    let .Some(hit) = ball.hit(eye.ray_through(mouse, 640, 360), placing) else { return }
    provide { std.sys.Host } {
        std.sys.Stdio.eprintln("triangle ${hit.triangle}, ${hit.distance} metres away")
    }
}
```

| What | How |
|---|---|
| A ray and a ball, box or triangle | `ray_to_ball`, `ray_to_box`, `ray_to_triangle` |
| A ray and a mesh | `MeshTree.new` once, then `hit(ray, placing)`. `ray_to_mesh` does it without a tree, for a mesh that changes |
| Triangles within a box | `within(mut found, area, most)`, as the mesh itself sees the box |
| Two boxes, two balls, a ball and a box | `math.Aabb.intersects`, `balls_touch`, `ball_touches_box` |

A figure with bones is seen in its rest shape here.

## Shaders of the game

`keep_shader` takes WGSL with a function `moved`, which moves corners, or `painted`, which changes a dot before light falls on it, or both. Light, shadows and fog come by themselves, and
shadows move with the corners. A mistake is told with its line.

```blood
namespace stripes

const STRIPES: str = """
fn painted(seen: Seen, own: Surface) -> Surface {
    var made = own;
    let high = seen.place.y * material.values[0].x - seconds();
    if fract(high) < 0.5 { made.colour = vec4f(1.0, 0.2, 0.1, 1.0); }
    return made;
}
"""

pub fn main() -> u8 {
    provide { std.sys.Host, rubra.metal.Metal } {
        let picture = rubra.draw.Picture.new()
        let .Ok(stripes) = try picture.keep_shader(STRIPES) else { return 1 }
        let zero = math.Vec4.ZERO
        let values = [math.Vec4.new(4.0, 0.0, 0.0, 0.0), zero, zero, zero]
        let extras = rubra.draw.Extras { shader: .Some(stripes), values }
        let striped = picture.keep_material(rubra.model.Material { metal: 0.0 }, [], extras)
        picture.look(math.Vec3.new(0.0, 1.0, 5.0), math.Vec3.ZERO)
        picture.ball(math.Vec3.ZERO, 1.0, rubra.core.Colour.WHITE, striped)

        let .Ok(card) = try rubra.metal.open() else { return 1 }
        let .Ok(shot) = try card.shoot(picture, 320, 200) else { return 1 }
        std.sys.Stdio.eprintln("${shot.at(160, 100).r}")
    }
    0
}
```

Three are ready: `keep_water` with waves, foam and a depth that is seen, `keep_leaves` for what bends in the wind, and `keep_rock` with layers. `Picture.seconds` moves them.

## Limits

- Land has at most 4,096 by 4,096 heights, and no caves or overhanging rocks. Put those on it as meshes.
- 128 lamps shine in one picture. Each that throws a shadow has everything around it drawn once more, or six times for one that shines everywhere, so ask only those that need it. What is closer to a lamp than 5 centimetres throws none, so that its own bulb does not hide it.
- What a mirror shows stands still until it is caught again, and what stands in the middle of a room and not along its walls is shown a little beside its place. A figure is not in it unless it was there when it was caught.
- A shadow of the sun reaches 60 metres from the eye unless `Picture.shadows` says otherwise, at most 1,000. What is seen through throws none. With more than two layers each takes over softly from the one before.
- What hides is drawn into a picture of 256 by 128, so only what is clearly behind is left out. A gap or a notch narrower than such a dot may be closed by it.
- A far group is one material: plain and a little rough, with the colours of its things. What shines or glows in them looks flat there.
- Grass gives way at up to 48 places at once, and the height of whoever presses it does not count.
- Rain and snow are flat squares, which do not splash or lie on walls.
- A material has up to ten pictures. Those for reflection and coat are looked into the way the colour picture is, as cards have few samplers.
- A KTX2 picture in blocks that has a single size gets no smaller ones, so it flickers far away: write such files with all sizes. One in BC7 or ASTC that begins with its lowest row is unpacked, and needs four
  times the memory.
- A corner hangs on 4 bones. How many bones a mesh has is not limited; up to 300 were tried.
- See-through things are sorted by their middles, so two large ones that go through each other may look wrong.
- Each mesh, material, picture and shader that is kept stays until it is dropped. Keep materials once, and not in every frame.

## How fast it is

The hall of [`bench`](../../bench/README.md) in 2560 by 1440 dots with 4 samples: 400 boxes, 100 figures that walk, 30 lamps, the sun with two layers of shadows, and 5,000 sparks. A figure is
one mesh that 12 bones bend, or 12 stiff parts.

| Engine | ms for a frame, with bones | with stiff parts |
|---|---:|---:|
| Rubra, one thread | 2.38 | 2.09 |
| Bevy 0.20.1 at its fastest | 4.20 (+76%) | 4.28 (+105%) |

Each is the middle of five runs on 1 January 2027 on a MacBook with an M5, with Blood 0.0.30. The pictures of both are nearly the same. Laying out a picture that shows as much as the one before asks for no
memory. Water, trails, picking and pictures for reflection and coat were not measured.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`picture.blood`](picture.blood): what a game puts into a frame.
2. [`things/meshes.blood`](things/meshes.blood): how meshes are kept, and drawn as often as wanted.
3. [`frame.blood`](frame.blood): how a picture is laid out for the card.
4. [`frame_batches.blood`](frame_batches.blood): which things are drawn, and in what order.
5. [`light/lighting.blood`](light/lighting.blood): how light falls on things, in the shaders.
6. [`looking/eye.blood`](looking/eye.blood): how a place in the world becomes one on the screen.

The folders:

- [`things/`](things/): meshes, materials, pictures and whole models.
- [`light/`](light/): the sun, lamps, shadows, the sky and the weather.
- [`looking/`](looking/): the eye, what is hidden, and what the mouse points at.
- [`land/`](land/): hills, grass, and what stands far away.
- [`flying/`](flying/): particles, trails, marks and lines.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.shader`](../shader/README.md), and [`rubra.model`](../model/README.md) for meshes and materials. Of Blood's own packages: `image` and `math`.
