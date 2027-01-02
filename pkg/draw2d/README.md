# rubra.draw2d

Draws everything flat: sprites, figures with bones, tiles, shapes, sharp text, lamps with shadows, bars over a 3D game, and effects over the whole picture. A game fills a `Sheet` in each frame, and the package for its system
puts that on the screen.

**When to leave it out:** In a 3D game without any text or bars.

## Smallest example

A round badge with the score on it. It prints how red the middle of the badge's edge is, from 0 to 255.

```blood
namespace badge

pub fn main() -> u8 {
    provide { std.sys.Host, rubra.metal.Metal } {
        let sheet = rubra.draw2d.Sheet.new()
        sheet.area(rubra.draw2d.Area.new(20.0, 20.0, 160.0, 60.0), rubra.core.Colour.RED, 12.0)
        sheet.text("Score 120", math.Vec2.new(40.0, 38.0), 24.0, rubra.core.Colour.WHITE)

        let .Ok(card) = try rubra.metal.open() else { return 1 }
        let .Ok(shot) = try card.shoot_sheet(sheet, 200, 100) else { return 1 }
        std.sys.Stdio.eprintln("${shot.at(25, 50).r}")
    }
    0
}
```

## What it can do

Places are in points from the upper left corner, with x to the right and y down. A window brings a sheet, `window.sheet`, that lies over its 3D picture, is as sharp as the display, and is empty again in each
frame. What comes later lies on top.

### Write the score

<!-- at hand: mut sheet: rubra.draw2d.Sheet, score: u64, lives: u64 -->
```blood
let white = rubra.core.Colour.WHITE
sheet.text("Score $score", math.Vec2.new(12.0, 12.0), 24.0, white)
sheet.label("Lives $lives", .UpperRight, 24.0, white)
let style = rubra.draw2d.TextStyle { size: 18.0, align: .Middle, widest: .Some(300.0) }
sheet.write("Lines wrap where there is no more room.", math.Vec2.new(40.0, 80.0), style, white)
```

The font inside needs no file. It has English, the languages of western and middle Europe, and signs such as € → ✓. `BOLD_FONTS` is the same with thicker lines. Letters are worked out for each size,
so they are sharp at any size, and also when they are turned.

### Use your own fonts

<!-- at hand: mut sheet: rubra.draw2d.Sheet, latin: [u8], japanese: [u8] -->
```blood
let font = rubra.draw2d.Font.read(latin) catch { why => return }
let fonts = rubra.draw2d.Fonts.of(move font)
let second = rubra.draw2d.Font.read(japanese) catch { why => return }
let _ = fonts.add(move second)
let title = sheet.keep_fonts(move fonts)
sheet.text("Rubra", math.Vec2.new(20.0, 20.0), 48.0, rubra.core.Colour.GOLD, title)
```

`.ttf`, `.otf` and collections. What the first font lacks comes from the next, and at last from the font inside. Letters join and marks stand where the font says, and Arabic and Hebrew run to the left.
`Layout` lays a text out by itself: `byte_at` says which letter is under the mouse, and `cursor` where to write.

### Draw boxes, circles and lines

| What | How |
|---|---|
| Rectangles, also with round corners, and their edges | `area`, `frame`, `area_down`, `area_across`, `area_of_colours` |
| Circles, ellipses, rings, glows | `circle`, `ellipse` with a thickness, `circle_outwards` |
| Lines, thick, dashed or bent | `line`, and `lines` or `trace` with a `Pen` |
| Any shape, with holes | `polygon`, or a `Path` of lines, curves, arcs and stars with `path` |
| Bars for health and loading | `bar` |
| Whether they touch | `circle_touches_area`, `polygons_touch`, `Path.holds` and more |

<!-- at hand: mut sheet: rubra.draw2d.Sheet, health: f32 -->
```blood
sheet.bar(sheet.spot(.UpperLeft, 200.0, 16.0), health)
let badge = rubra.draw2d.Path.new()
badge.star(math.Vec2.new(60.0, 60.0), 50.0, 22.0, 5)
badge.circle(math.Vec2.new(60.0, 60.0), 12.0)
sheet.path(badge, rubra.core.Colour.GOLD, .EvenOdd)
let pen = rubra.draw2d.Pen { wide: 4.0, ends: .Round, dashes: [12.0, 8.0] }
sheet.lines([math.Vec2.new(10.0, 90.0), math.Vec2.new(60.0, 20.0)], pen, rubra.core.Colour.WHITE)
```

### Make a flat world

A camera follows softly and stays within the level. Everything that is drawn between the two changes of `placing` lies in the world, and the rest on the screen.

<!-- at hand: mut sheet: rubra.draw2d.Sheet, mut camera: rubra.draw2d.Camera, map: rubra.draw2d.TileMap, set: rubra.draw2d.TileSet, hero: rubra.draw2d.Sprites, mut player: rubra.draw2d.Player, mut body: rubra.draw2d.Area, mut speed: math.Vec2, mut dust: rubra.draw2d.Particles, seconds: f32 -->
```blood
let slid = map.slide(body, speed.scale(seconds))
body = slid.area
if slid.is_below { speed.y = 0.0 }
player.advance(hero, seconds)
dust.step_against(seconds) { from, to => map.between(from, to) }
let feet = math.Vec2.new(body.x + body.wide / 2.0, body.y + body.high)
camera.follow(feet, seconds)

sheet.placing = camera.placing(sheet)
sheet.tiles(map, set)
sheet.sprite(hero, player, feet)
sheet.particles(dust)
sheet.placing = rubra.draw2d.Affine.SAME
```

| What | How |
|---|---|
| Pictures | `keep_file` or `keep_dots` once, then `picture`. `change_dots` changes a part of one |
| Pictures made by code | `Dots`: checks, colours that run, noise, blur, normals from heights, PNG files |
| Numbers for a shader | `Look.is_numbers`, for pictures that hold amounts and no colours |
| Many small pictures in one | `keep_parts` with `grid`, which keeps them apart so that no seam is seen |
| Figures | `Sprites` with `Movement`s and events, `Player`, and `Rule`s by which one movement gives way to another |
| Tiles | `TileMap` with layers, solid places and `slide`; `TileSet.animate` for water |
| Frames and buttons | `NinePatch`, whose corners stay as they are |
| Sparks, smoke, ribbons | `Particles` and `Trail`, with the words of [`rubra.draw`](../draw/README.md) |

### Move a figure with bones

A flat figure is pieces of pictures that hang on bones, or bend with them. `paper_person` is one that is ready without any file, and `rubra.model.Player` plays its movements, as those of a model.

<!-- at hand: mut sheet: rubra.draw2d.Sheet, goal: math.Vec2, seconds: f32 -->
```blood
let (person, images) = rubra.draw2d.FlatFigure.paper_person(mut sheet)
let player = rubra.model.Player.new(person.figure)
let pose = person.figure.rest()
let turn = rubra.draw2d.FlatTurn.new()
// In each frame:
if person.figure.find_movement("walk") is .Some(walk) { player.play(walk, 0.2) }
player.advance(seconds)
player.pose(person.figure, mut pose)
turn.advance(seconds)
let feet = math.Vec2.new(200.0, 300.0)
if person.figure.find("hand front") is .Some(hand) {
    let _ = person.reach(mut pose, hand, goal.sub(feet))
}
let size = math.Vec2.new(2.0 * turn.width(), 2.0)
let placing = rubra.draw2d.Affine.resized(size).then(rubra.draw2d.Affine.moved(feet))
sheet.flat_figure(person, images, pose, placing)
```

`turn.turn_around()` makes it narrow and wide again as its mirrored self. Clothes are numbers from `find_clothes`, which `flat_figure` takes as a list: `hat`, `cap` and `coat` here, and a later one wins in the same slot.
`person.stride(walk)` says how far it comes in one round, so that its feet do not slide.

Your own figures come from a model that was drawn flat, with `FlatFigure.of_model(rubra.model.read(..))`, or from a text in TOML, read with `FlatFigure.read`. A text may come from anybody: what is wrong is told with its line.

### Write a figure as text

The smallest whole figure, an arm that waves:

```text
[[bone]]
name = "shoulder"
at = [0, -20]

[[piece]]
name = "arm"
bone = "shoulder"
at = [0, 10]
size = [6, 22]
colour = "#e8b48c"

[[movement]]
name = "wave"
seconds = 1.0

[[movement.key]]
bone = "shoulder"
at = 0.0
turn = -120

[[movement.key]]
bone = "shoulder"
at = 0.5
turn = -160

[[movement.key]]
bone = "shoulder"
at = 1.0
turn = -120
```

Places are as on a sheet: x to the right, y down, turns in degrees with the clock. A bone or piece stands as seen from what it hangs on, and everything a line names has to stand above it.

| Table | Says |
|---|---|
| top | `pictures = ["hero"]`, the names that `picture` of a piece takes. `Sheet.flat_figure` wants their `ImageId`s in this order |
| `[[bone]]` | `name`, and `parent`, `at`, `turn` |
| `[[piece]]` | `name`, `bone`, `size`, and `picture`, `area = [x, y, wide, high]` in its dots, `colour`, `at`, `turn`, `order` (higher lies in front), `slot` |
| a mesh | a `[[piece]]` with `corners = [{ at, uv, bones = [..], weights = [..] }]` and `triangles = [[0, 1, 2]]` in place of `bone` and `size`. `at` is where a corner is at rest, `uv` in dots of the picture |
| `[[clothes]]` | `name`, `pieces`, and `slots`. A chosen set takes over its slots |
| `[[movement]]` | `name`, `seconds`, and `stride`, how far the figure comes in one round |
| `[[movement.key]]` | `bone` or `piece`, `at` in seconds, and any of `turn`, `place`, `size`, `order`. A turn goes the shorter way to the next key, `order` jumps |

A movement for walking and one for running can fade into each other with `player.play(running, 0.2)`, and layers move an arm while the legs walk, see [`rubra.model`](../model/README.md).

### Light it with lamps

Everything that is drawn between `begin_light` and `end_light` is seen in the light of the lamps and of the light all around. Lamps throw shadows behind walls. What comes later, such as the score, is not lit.

<!-- at hand: mut sheet: rubra.draw2d.Sheet, map: rubra.draw2d.TileMap, set: rubra.draw2d.TileSet, mouse: math.Vec2 -->
```blood
let light = rubra.draw2d.Light {
    ambient: rubra.core.Colour.new(50, 50, 80)
    walls: rubra.draw2d.walls_of(map, { x, y => map.is_solid(x, y) })
}
light.walls.push(rubra.draw2d.Wall { from: math.Vec2.new(300.0, 100.0), to: math.Vec2.new(300.0, 200.0) })
light.lamps.push(rubra.draw2d.FlatLamp { place: mouse, reach: 260.0, softness: 8.0 })
let cone = rubra.draw2d.Cone { way: 0.0, wide: 1.2 }
light.lamps.push(rubra.draw2d.FlatLamp { place: math.Vec2.new(40.0, 40.0), cone: .Some(cone) })

sheet.begin_light(light)
sheet.tiles(map, set)
sheet.end_light()
sheet.text("Score 120", math.Vec2.new(12.0, 12.0), 24.0, rubra.core.Colour.WHITE)
```

Places and sizes of lamps and walls go through `sheet.placing`, so a camera works. Keep the `Light` from frame to frame and change it, as making one anew asks for memory.

`strength` 1 shows what is at the lamp in its own colour; together lamps may make it brighter, but no brighter than white. A `softness` of 0 gives hard shadows. `throws_shadow: false` is cheaper.

A picture with bumps is lit from where each lamp is, and `height` says how high a lamp is above the sheet:

<!-- at hand: mut sheet: rubra.draw2d.Sheet, stones: rubra.draw2d.Dots, light: rubra.draw2d.Light, area: rubra.draw2d.Area -->
```blood
let wall = sheet.keep_bumpy(stones, stones.normals(6.0))
sheet.begin_light(light)
sheet.picture(wall, area)
sheet.end_light()
```

Its bumps turn and mirror with it, also on sprites, tiles and figures. Colours near white leave no room for a bump to be brighter.

### Mix, cut and mask

`sheet.mixing` says how what comes next is mixed: over, added, multiplied, screened, subtracted. `sheet.cut` lets nothing out of a rectangle, and a mask out of any shape:

<!-- at hand: mut sheet: rubra.draw2d.Sheet, map: rubra.draw2d.ImageId, area: rubra.draw2d.Area -->
```blood
sheet.begin_mask()
sheet.circle(math.Vec2.new(700.0, 80.0), 60.0, rubra.core.Colour.WHITE)
sheet.show_inside()
sheet.picture(map, area)
sheet.end_mask()
```

### Change the whole picture

An effect changes everything that is there by then, the 3D picture as well. What is drawn later stays as it is, such as a sharp score.

<!-- at hand: mut sheet: rubra.draw2d.Sheet, bar: rubra.draw2d.Area -->
```blood
sheet.effect(.Bloom(rubra.draw2d.Bloom {}))
sheet.effect(.Tone(rubra.draw2d.Tone {}))
sheet.area(bar, rubra.core.Colour.RED)
```

There are `Glow` and `Bloom` for bright things, `Television`, `Fringes`, `Grade`, `Ripples`, `Edges`, `Tone`, `Blur`, `Corners` and `Mist` that go by depth, `Sharpen`, `Reflections` and `Smooth`. Without any, nothing costs more.

### Draw into a picture

`window.target` makes a picture to draw into, with a sheet or with a 3D picture seen from elsewhere: a map in the corner, a mirror, the screen of a camera. `sheet.keep_target` makes a picture for the sheet of
it. `Card` and `Painter` have the same.

### Write a shader

<!-- at hand: mut sheet: rubra.draw2d.Sheet, picture: rubra.draw2d.ImageId, area: rubra.draw2d.Area -->
```blood
let blinks = "fn painted(seen: Seen, own: vec4f) -> vec4f { return own * (0.5 + 0.5 * sin(seconds() * 5.0)); }"
let waves = sheet.keep_shader(blinks) catch { wrong => return }
sheet.shader = .Some(waves)
sheet.picture(picture, area)
sheet.shader = .None
```

`sheet.values` are numbers for the shader, and `sheet.numbers` some for each thing. A shader can look at the picture behind it and at the depth of the 3D picture. A mistake is told with its line.

### Use many small pictures that lie in one

`Sheet.keep_part` makes a picture out of a part of another one. It has the size of that part, and sprites, tiles and nine patches work with it like with any other. Parts of one picture are drawn in one order.

<!-- at hand: mut sheet: rubra.draw2d.Sheet, all: rubra.draw2d.ImageId -->
```blood
let coin = sheet.keep_part(all, rubra.draw2d.Area.new(2.0, 2.0, 16.0, 16.0))
sheet.picture(coin, rubra.draw2d.Area.new(10.0, 10.0, 16.0, 16.0))
```

- The whole picture must not repeat or mirror, as a part cannot.
- A shader of the game that looks into a part gets places in the whole picture.

## Limits

- Text: no Indic, Khmer, Myanmar or Tibetan scripts, no emoji in colour, no variable fonts but their usual cut, and no tables that only Apple uses. Lines wrap at spaces, hyphens and between East Asian letters.
- A letter of more than 96 dots is filled as a shape in each frame, and so is one that is turned.
- Thousands of long lines that all cross each other take very long to fill. Fill such a thing once, into a picture.
- Pictures and targets have at most 16,384 dots along a side, and 4,096 on the CPU. A set has at most 65,534 kinds of tiles.
- `Glow` and `Blur` look at some places around each dot, which are seen as a pattern around a very bright lamp. `Bloom` has none.
- `Reflections` and `Corners` only know what is on the screen.
- A figure from a text has at most 256 bones, 256 pieces, 4,096 corners of meshes, 64 movements and 8,192 keys, and the text at most 1 MB. A corner has 1 to 4 bones.
- Figures bend on the processor. Morphs of a model are left out.
- 64 lamps shine at once, those that light most of the sheet. Shadows are told in 512 directions around each lamp, so a wall shorter than an 80th of its distance may let light through. Platforms of tiles are no walls on a stage.
- The light is put on the whole picture below the sheet, also on a 3D one. In a target with holes, the holes become solid.
- Only a card of Apple's was tried.

## How fast it is

A frame with 20,000 sprites that go around and turn, and 200 texts whose numbers change each time, in 2560 by 1440 dots with 4 samples for each. It was measured on 1 January 2027 on a MacBook with an M5, with Blood
0.0.30, and is the middle of five runs of `rubra bench flat`, which measures it again.

| Engine | ms for a frame |
|---|---:|
| Rubra, on one thread | 1.63 |
| Bevy 0.20.1 at its fastest: without smooth edges, on all threads | 1.99 (+22%) |
| Bevy 0.20.1 with smooth edges as in Rubra, on all threads | 3.34 (+105%) |
| Bevy 0.20.1 without smooth edges, on one thread | 3.57 (+119%) |
| Bevy 0.20.1 with smooth edges, on one thread | 3.67 (+125%) |

Below 10% it is close to a draw.

## Where to begin reading

For those who read the code of this package, in this order:

1. [`sheet.blood`](sheet.blood): the sheet, and what a game draws on it.
2. [`sheet_orders.blood`](sheet_orders.blood): what of that goes to the card.
3. [`camera.blood`](camera.blood): how a place in the world of a game becomes one on the sheet.
4. [`paths/pen.blood`](paths/pen.blood): how shapes with bends are filled and traced.
5. [`fonts/layout/layout.blood`](fonts/layout/layout.blood): how a text becomes letters at their places.
6. [`bones/figure.blood`](bones/figure.blood): figures of pieces on bones.

The folders:

- [`bones/`](bones/): flat figures, as code, from a model or from a file.
- [`effects/`](effects/): what is done with the whole picture, and the shaders for it.
- [`fonts/`](fonts/): fonts from files and the built-in one, and how a text is laid out.
- [`light/`](light/): lamps, walls and shadows on a sheet.
- [`made/`](made/): pictures that a game makes dot by dot.
- [`paths/`](paths/): lines and shapes with bends.

## What it needs

[`rubra.core`](../core/README.md), [`rubra.model`](../model/README.md) and [`rubra.shader`](../shader/README.md). Of Blood's own packages: `image`, `math`, `noise` and `toml`.
