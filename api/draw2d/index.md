# rubra.draw2d

Everything that a game can use. How to use it is on [its page](../../packages/draw2d/index.md).


## Affine

```blood
@derive(Copy, Eq)
pub struct Affine {
    /// Where a step along x goes.
    pub x: math.Vec2 = math.Vec2.X
    /// Where a step along y goes.
    pub y: math.Vec2 = math.Vec2.Y
    /// Where the beginning goes.
    pub at: math.Vec2 = math.Vec2.ZERO
}
```

Where something flat goes. A place `p` ends up at `x * p.x + y * p.y + at`.

### Affine.SAME

```blood
pub const Affine.SAME: Affine = Affine {}
```

Leaves everything where it is.

### Affine.moved

```blood
pub fn Affine.moved(by: math.Vec2) -> Affine
```

Moves by so much.

### Affine.turned

```blood
pub fn Affine.turned(angle: f32) -> Affine
```

Turns around the beginning, in radians. As y grows down, a turn above 0 is seen going with the clock.

### Affine.resized

```blood
pub fn Affine.resized(by: math.Vec2) -> Affine
```

Makes everything so many times as wide and as high.

### Affine.slanted

```blood
pub fn Affine.slanted(right: f32, down: f32 = 0.0) -> Affine
```

Slants upright lines by `right` for each step down, and level lines by `down` for each step to the right.

### Affine.then

```blood
pub fn Affine.then(first: Affine, next: Affine) -> Affine
```

Does this first, and then `next`.

### Affine.place

```blood
pub fn Affine.place(affine: Affine, place: math.Vec2) -> math.Vec2
```

Where a place ends up.

### Affine.way

```blood
pub fn Affine.way(affine: Affine, way: math.Vec2) -> math.Vec2
```

Where a way from one place to another points afterwards, which moving does not change.

### Affine.growth

```blood
pub fn Affine.growth(affine: Affine) -> f32
```

How many times larger areas become. Below 0 everything is mirrored as well.

### Affine.back

```blood
pub fn Affine.back(affine: Affine) -> Option<Affine>
```

The way back, or nothing for what presses everything into a line.

## Area

```blood
@derive(Copy, Eq)
pub struct Area {
    pub x: f32
    pub y: f32
    pub wide: f32
    pub high: f32
}
```

A rectangle on a sheet: its upper left corner, and how large it is.

### Area.new

```blood
pub fn Area.new(x: f32, y: f32, wide: f32, high: f32) -> Area
```

A rectangle from its upper left corner and its size.

### Area.holds

```blood
pub fn Area.holds(area: Area, place: math.Vec2) -> bool
```

Whether a place lies in the rectangle. Its left and upper side belong to it, and the other two do not.

### Area.common

```blood
pub fn Area.common(area: Area, other: Area) -> Option<Area>
```

What two rectangles have in common, or nothing.

### Area.touches

```blood
pub fn Area.touches(area: Area, other: Area) -> bool
```

Whether two rectangles have anything in common.

### Area.closest

```blood
pub fn Area.closest(area: Area, place: math.Vec2) -> math.Vec2
```

The place in the rectangle, or on its border, that is closest to this one.

### Area.corners

```blood
pub fn Area.corners(area: Area) -> [math.Vec2; 4]
```

Its four corners, with the clock from the upper left one. With these it is a polygon.

## Spot

```blood
@derive(Copy, Eq)
pub enum Spot {
    UpperLeft
    Upper
    UpperRight
    Left
    Middle
    Right
    LowerLeft
    Lower
    LowerRight
}
```

A place on the sheet that something is put at.

## Sheet

```blood
pub struct Sheet {
    /// How large it is, in points. Whoever shows the sheet says so.
    pub wide: f32
    pub high: f32
    /// How many dots a point has along each side.
    pub sharpness: f32
    /// Seconds since the beginning, for shaders.
    pub seconds: f32
    /// How everything from here on is mixed with what is below it.
    pub mixing: Mixing
    /// Everything from here on is only seen within this, which does not turn with a camera.
    pub cut: Option<Area>
    /// Where everything from here on goes. A `Camera` sets it, and it may be changed by hand.
    pub placing: Affine
    /// The shader of the game that paints everything from here on, or none, with numbers for it: `values` for
    /// all, and `numbers` for each thing. See `keep_shader`.
    pub shader: Option<ShaderId>
    pub values: [math.Vec4; 4]
    pub numbers: math.Vec4
}
```

Something flat to draw on, such as the score over a game or a whole flat game. Fill it anew in each frame.

Places are in points from the upper left corner, with x to the right and y down. What comes later lies on
top.

### Sheet.spot

```blood
pub fn Sheet.spot(sheet: Sheet, spot: Spot, wide: f32, high: f32, room: f32 = 12.0) -> Area
```

An area of this size at a place of the sheet, `room` points away from its edges.

```blood
sheet.picture(heart, sheet.spot(.UpperRight, 32.0, 32.0, 12.0))
```

### Sheet.bar

```blood
pub fn Sheet.bar(mut sheet: Sheet, area: Area, part: f32, kind: BarKind = BarKind {})
```

Draws a bar that is filled as far as `part` says, from 0 to 1: health, a loading screen, a cooldown.

```blood
sheet.bar(sheet.spot(.UpperLeft, 200.0, 16.0), health / 100.0)
```

### Sheet.flat_figure

```blood
pub fn Sheet.flat_figure(
    mut sheet: Sheet,
    figure: FlatFigure,
    images: [ImageId],
    pose: rubra.model.Pose,
    placing: Affine = Affine.SAME,
    clothes: [u64] = [],
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
) requires images.len() == figure.pictures.len() && figure.figure.fits(pose)
```

Draws a figure as it stands in `pose`, which has to be settled. `images` are the pictures of the figure in
the order of `FlatFigure.pictures`. `placing` leads from the figure to the sheet's own places, and may
mirror it. `clothes` are chosen sets, see `FlatFigure.shows`, and `colour` is the light on all of it.
Pieces of the same picture that follow each other are one order for the card.

### Sheet.seen

```blood
pub fn Sheet.seen(sheet: Sheet) -> Area
```

The part of the world that is seen at most as the sheet is placed now. What lies outside of it need not
be drawn. With a turned camera this is the upright rectangle around what is seen.

### Sheet.put_sides_together

```blood
pub fn Sheet.put_sides_together(
    mut sheet: Sheet,
    sides: [Target],
    ways: [(math.Vec3, math.Vec3, math.Vec3)],
) fails { rubra.shader.Mistake } requires sides.len() == ways.len()
```

Puts six sides together onto a sheet that is twice as wide as it is high. `ways` are those that each side
looks to, to its right, and up.

### Sheet.put_caught

```blood
pub fn Sheet.put_caught(
    mut sheet: Sheet,
    around: Target,
    all: Target,
    row: u64,
    dots: u64,
) fails { rubra.shader.Mistake }
```

Puts a row of versions onto the sheet for the picture of all places. `around` shows everything at one
place, and `all` is that picture as it was, of which the other rows stay.

### Sheet.effect

```blood
pub fn Sheet.effect(mut sheet: Sheet, effect: Effect) requires !is_shaping(sheet)
```

Puts an effect over everything that is there by now: the 3D picture below the sheet and what was drawn on
it. What is drawn later lies on top as it is, and may get effects of its own. With `Sheet.cut` only that
part of the picture changes. Masks do not limit effects.

```blood
window.sheet.effect(.Bloom(rubra.draw2d.Bloom {}))
window.sheet.effect(.Tone(rubra.draw2d.Tone { exposure: 1.2 }))
window.sheet.area(bar, rubra.core.Colour.RED)
```

### Sheet.kept_effects

```blood
pub fn Sheet.kept_effects(sheet: Sheet) -> [KeptEffect] from { sheet }
```

All effects of this frame, for the package that draws.

### Sheet.keep_dots

```blood
pub fn Sheet.keep_dots(
    mut sheet: Sheet,
    move dots: Vec<u8>,
    wide: u64,
    high: u64,
    look: Look = Look {},
    is_multiplied: bool = false,
) -> ImageId requires wide > 0 && high > 0 && wide <= MOST_DOTS_OF_IMAGE && high <= MOST_DOTS_OF_IMAGE
&& dots.len() == wide * high * BYTES_OF_DOT
```

Keeps a picture of `wide` by `high` dots, with red, green, blue and how solid it is for each, from the
upper left. `is_multiplied` says that the colours are made less by how solid they are already.

### Sheet.keep_file

```blood
pub fn Sheet.keep_file(
    mut sheet: Sheet,
    file: [u8],
    look: Look = Look {},
) -> ImageId fails { Broken }
```

Keeps a picture from a PNG, JPEG or WebP file, by how it begins.

```blood
let hero = sheet.keep_file(std.sys.Fs.read("hero.png")?, Look { is_blocky: true })?
```

### Sheet.keep_part

```blood
pub fn Sheet.keep_part(
    mut sheet: Sheet,
    image: ImageId,
    area: Area,
) -> ImageId requires holds(sheet, image)
```

Keeps a part of a picture as a picture of its own, such as one of many that lie in one large picture.
`area` is in dots of `image`. Everything that takes a picture takes such a part: it has the size of the
area, and drawing many parts of one picture is one order for the card. The whole picture must not repeat
or mirror, as a part cannot do that.

```blood
let coin = sheet.keep_part(all, rubra.draw2d.Area.new(2.0, 2.0, 16.0, 16.0))
```

### Sheet.change_dots

```blood
pub fn Sheet.change_dots(
    mut sheet: Sheet,
    id: ImageId,
    left: u64,
    top: u64,
    wide: u64,
    high: u64,
    dots: [u8],
    is_multiplied: bool = false,
) requires dots.len() == wide * high * BYTES_OF_DOT && takes_dots(sheet, id, left, top, wide, high)
```

Puts new dots into a part of a picture, whose upper left corner is at `left` and `top`.

### Sheet.only_grows

```blood
pub fn Sheet.only_grows(mut sheet: Sheet, id: ImageId) requires holds(sheet, id)
```

Promises that a picture only gets new dots where nothing was drawn from before, as a page of letters does.
Then a change hands over just these, and not the whole picture.

### Sheet.size_of

```blood
pub fn Sheet.size_of(
    sheet: Sheet,
    id: ImageId,
) -> (u64, u64) requires holds(sheet, id)
```

How many dots a picture has along both sides.

### Sheet.kept_images

```blood
pub fn Sheet.kept_images(sheet: Sheet) -> [KeptImage] from { sheet }
```

All pictures that are kept, for the package that draws.

### Sheet.keep_fonts

```blood
pub fn Sheet.keep_fonts(mut sheet: Sheet, move fonts: Fonts) -> FontsId
```

Keeps fonts for texts on this sheet.

```blood
let latin = rubra.draw2d.Font.read(std.sys.Fs.read("title.ttf")?)?
let title = sheet.keep_fonts(rubra.draw2d.Fonts.of(move latin))
sheet.text("Collect the Balls", place, 48.0, rubra.core.Colour.GOLD, title)
```

### Sheet.fonts

```blood
pub fn Sheet.fonts(
    sheet: Sheet,
    id: FontsId = PLAIN_FONTS,
) -> view Fonts from { sheet } requires id.index.to_u64() < sheet.letters.sets.len()
```

Fonts that were kept, such as to lay out a text by hand.

### Sheet.text

```blood
pub fn Sheet.text(
    mut sheet: Sheet,
    text: str,
    place: math.Vec2,
    size: f32,
    colour: rubra.core.Colour,
    fonts: FontsId = PLAIN_FONTS,
) requires size > 0.0
```

Writes a text. `place` is the upper left corner of its first line, and `size` the points in one em.

```blood
sheet.text("Score $score", math.Vec2.new(12.0, 12.0), 24.0, rubra.core.Colour.WHITE)
```

### Sheet.write

```blood
pub fn Sheet.write(
    mut sheet: Sheet,
    text: str,
    place: math.Vec2,
    style: TextStyle,
    colour: rubra.core.Colour,
    fonts: FontsId = PLAIN_FONTS,
) requires fonts.index.to_u64() < sheet.letters.sets.len()
```

Writes a text in lines that wrap, stand in the middle, and so on, as `style` says.

### Sheet.label

```blood
pub fn Sheet.label(
    mut sheet: Sheet,
    text: str,
    spot: Spot,
    size: f32,
    colour: rubra.core.Colour,
    room: f32 = 12.0,
    behind: rubra.core.Colour = rubra.core.Colour.BLANK,
    fonts: FontsId = PLAIN_FONTS,
) requires size > 0.0 && fonts.index.to_u64() < sheet.letters.sets.len()
```

Writes a text at a place of the sheet, such as the upper right corner, `room` points away from its edges.
Over a world that is bright in one place and dark in another, `behind` puts a plate with round corners
below it.

```blood
let plate = rubra.core.Colour.BLACK.fade(0.5)
sheet.label("Lives $lives", .UpperRight, 24.0, rubra.core.Colour.WHITE, 12.0, plate)
```

### Sheet.size_of_text

```blood
pub fn Sheet.size_of_text(
    mut sheet: Sheet,
    text: str,
    style: TextStyle,
    fonts: FontsId = PLAIN_FONTS,
) -> math.Vec2 requires fonts.index.to_u64() < sheet.letters.sets.len()
```

How wide and how high a text gets, in points, without writing it.

### Sheet.layout

```blood
pub fn Sheet.layout(
    mut sheet: Sheet,
    layout: Layout,
    place: math.Vec2,
    colour: rubra.core.Colour,
    fonts: FontsId = PLAIN_FONTS,
) requires fonts.index.to_u64() < sheet.letters.sets.len()
```

Writes a text that is laid out already, with its upper left corner at `place`. It has to be laid out with
the same fonts.

### Sheet.keep_bumpy

```blood
pub fn Sheet.keep_bumpy(
    mut sheet: Sheet,
    colours: Dots,
    bumps: Dots,
    look: Look = Look {},
) -> ImageId requires colours.wide == bumps.wide && colours.high == bumps.high
&& look.right == .Edge && look.below == .Edge
```

Keeps a picture with a map of which way it looks at each dot, such as `Dots.normals` makes: red to the
right, green up and blue towards the eye. The result works like any picture. Between `begin_light` and
`end_light` its bumps are lit from where the lamps are, and turn with it. Without light it shows its
colours.

```blood
let stone = sheet.keep_bumpy(colours, colours.normals(6.0))
```

### Sheet.begin_light

```blood
pub fn Sheet.begin_light(mut sheet: Sheet, light: Light)
```

Begins to light: all that is drawn until `end_light` is seen in this light. Places of lamps and walls go
through `placing` as it is now. It can be called once for each `end_light`.

```blood
sheet.begin_light(light)
sheet.picture(floor, area)
sheet.end_light()
sheet.text("Score", at, 24.0, rubra.core.Colour.WHITE)
```

### Sheet.end_light

```blood
pub fn Sheet.end_light(mut sheet: Sheet)
```

Ends the light: everything since `begin_light` is now seen in it.

### Sheet.begin_mask

```blood
pub fn Sheet.begin_mask(mut sheet: Sheet) requires !is_shaping(sheet)
```

Begins a mask. What is drawn from here on is not seen, but gives the mask its shape: a circle, a path, a
picture with holes, letters. The more solid something is, the more is seen through it, so edges stay as
soft as they are.

```blood
sheet.begin_mask()
sheet.circle(middle, 60.0, rubra.core.Colour.WHITE)
sheet.show_inside()
sheet.picture(map, area)
sheet.end_mask()

```
Between `show_inside` and `end_mask` another mask can begin. Then only that is seen which both let
through.

### Sheet.show_inside

```blood
pub fn Sheet.show_inside(mut sheet: Sheet) requires !sheet.workings.open.is_empty()
```

From here on only that is seen which lies inside of the shape. Without a shape that is nothing.

### Sheet.show_outside

```blood
pub fn Sheet.show_outside(mut sheet: Sheet) requires !sheet.workings.open.is_empty()
```

From here on only that is seen which lies outside of the shape. It may follow `show_inside`, so that
something else is drawn around the same shape.

### Sheet.end_mask

```blood
pub fn Sheet.end_mask(mut sheet: Sheet) requires !sheet.workings.open.is_empty()
```

Ends the last mask that began. What is drawn from here on is seen as before it.

### Sheet.kept_masks

```blood
pub fn Sheet.kept_masks(sheet: Sheet) -> [Mask] from { sheet }
```

The shapes of all masks, for the package that draws.

### Sheet.kept_shown

```blood
pub fn Sheet.kept_shown(sheet: Sheet) -> [Shown] from { sheet }
```

What is seen through masks, for the package that draws. A mask around another one comes first.

### Sheet.nine_patch

```blood
pub fn Sheet.nine_patch(
    mut sheet: Sheet,
    patch: NinePatch,
    area: Area,
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
) requires holds(sheet, patch.image) && patch.size > 0.0
```

Draws a patch into an area. When that is smaller than two corners, these become smaller and keep their
shape.

### Sheet.particles

```blood
pub fn Sheet.particles(
    mut sheet: Sheet,
    particles: Particles,
    image: Option<ImageId> = .None,
    part: Option<Area> = .None,
    is_round: bool = false,
)
```

Draws particles as squares, as circles, or as a picture or a part of one, given in dots. Sparks and
flames want a sheet whose `mixing` is `.Added`.

### Sheet.keep_parts

```blood
pub fn Sheet.keep_parts(
    mut sheet: Sheet,
    dots: Dots,
    areas: [Area],
    look: Look = Look {},
) -> Parts requires !areas.is_empty()
```

Cuts areas out of a picture and keeps them so far apart that none is seen at the edge of another, also
when they are drawn larger, turned, or down to a quarter of their size. The areas are in whole dots and
keep their numbers.

### Sheet.picture_of

```blood
pub fn Sheet.picture_of(
    mut sheet: Sheet,
    parts: Parts,
    number: u64,
    area: Area,
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
) requires number < parts.areas.len()
```

Draws one of the parts into an area of the sheet.

### Sheet.dot

```blood
pub fn Sheet.dot(mut sheet: Sheet, place: math.Vec2, colour: rubra.core.Colour)
```

Draws one dot of the screen, however large the camera makes everything else.

### Sheet.triangle

```blood
pub fn Sheet.triangle(
    mut sheet: Sheet,
    a: math.Vec2,
    b: math.Vec2,
    c: math.Vec2,
    colour: rubra.core.Colour,
)
```

Draws a filled triangle, whichever way around its corners are.

### Sheet.area_across

```blood
pub fn Sheet.area_across(
    mut sheet: Sheet,
    area: Area,
    left: rubra.core.Colour,
    right: rubra.core.Colour,
    round: f32 = 0.0,
)
```

Draws a rectangle whose colour runs evenly from its left side to its right one.

### Sheet.area_down

```blood
pub fn Sheet.area_down(
    mut sheet: Sheet,
    area: Area,
    top: rubra.core.Colour,
    bottom: rubra.core.Colour,
    round: f32 = 0.0,
)
```

Draws a rectangle whose colour runs evenly from its upper side to its lower one, such as a sky.

### Sheet.circle_outwards

```blood
pub fn Sheet.circle_outwards(
    mut sheet: Sheet,
    middle: math.Vec2,
    radius: f32,
    inside: rubra.core.Colour,
    outside: rubra.core.Colour,
)
```

Draws a filled circle whose colour runs evenly from the middle to its edge, such as the glow of a lamp:

```blood
sheet.mixing = .Added
sheet.circle_outwards(lamp, 80.0, rubra.core.Colour.GOLD, rubra.core.Colour.BLANK)
```

### Sheet.keep_shader

```blood
pub fn Sheet.keep_shader(mut sheet: Sheet, source: str) -> ShaderId fails { rubra.shader.Mistake }
```

Keeps a shader in WGSL for things on this sheet. It has one function, which changes the colour of a dot
before its soft edges are put on:

```blood
fn painted(seen: Seen, own: vec4f) -> vec4f { .. }

```
`own` is the colour that would be painted: light from 0 to 1, made less by how solid it is, which is the
fourth number. What the function gives is the same. `seen.uv` is the place in the picture of the thing,
from 0 to 1, `seen.dot.xy` the place on the screen in dots, `seen.in_box` the place in a box from its
middle in points, and `seen.half` half the size of that. `place_of(seen)` is the place on the sheet in
points.

`values` has four times four numbers of the game, `seen.numbers` four for each thing, and `seconds()` is
the time. `picture_at(uv)` and `size_of_picture()` look into the thing's own picture. `behind(seen)` and
`behind_at(dot)` are what was there before this thing was drawn. `depth_below(dot)` is how many metres
from the eye the 3D picture below is, and `depth_in_picture(uv)` the same in a target with depth. A
mistake is told with its line in `source`.

### Sheet.kept_shaders

```blood
pub fn Sheet.kept_shaders(sheet: Sheet) -> [KeptShader] from { sheet }
```

All shaders of the game, for the package that draws.

### Sheet.kept_values

```blood
pub fn Sheet.kept_values(sheet: Sheet) -> [f32] from { sheet }
```

Values for shaders, `NUMBERS_OF_VALUES` for each time that they changed, for the package that draws.

### Sheet.kept_numbers

```blood
pub fn Sheet.kept_numbers(sheet: Sheet) -> [f32] from { sheet }
```

Four numbers for each corner that a shader of the game paints, for the package that draws.

### Sheet.path

```blood
pub fn Sheet.path(mut sheet: Sheet, path: Path, colour: rubra.core.Colour, inside: Inside = .NotZero)
```

Fills a path with a colour. Its edges are even, however it is turned and whatever its size is.

```blood
let badge = rubra.draw2d.Path.new()
badge.star(math.Vec2.new(60.0, 60.0), 50.0, 22.0, 5)
sheet.path(badge, rubra.core.Colour.GOLD)
```

### Sheet.trace

```blood
pub fn Sheet.trace(mut sheet: Sheet, path: Path, pen: Pen, colour: rubra.core.Colour)
```

Draws along a path with a pen. Where the path crosses itself it gets no darker.

```blood
sheet.trace(route, rubra.draw2d.Pen { wide: 4.0, dashes: [12.0, 8.0] }, rubra.core.Colour.WHITE)
```

### Sheet.lines

```blood
pub fn Sheet.lines(
    mut sheet: Sheet,
    places: [math.Vec2],
    pen: Pen,
    colour: rubra.core.Colour,
    is_closed: bool = false,
)
```

Draws lines through these places, one after the other. `is_closed` goes back to the first one.

### Sheet.polygon

```blood
pub fn Sheet.polygon(mut sheet: Sheet, corners: [math.Vec2], colour: rubra.core.Colour)
```

Fills the shape that has these corners. It may be bent inwards, and may cross itself.

### Sheet.new

```blood
pub fn Sheet.new(wide: f32 = 1280.0, high: f32 = 800.0) -> Sheet
```

An empty sheet. A window says how large it is, so its size only matters to somebody without one.

### Sheet.clear

```blood
pub fn Sheet.clear(mut sheet: Sheet)
```

Takes everything off the sheet for the next frame. Pictures that were kept stay.

### Sheet.is_empty

```blood
pub fn Sheet.is_empty(sheet: Sheet) -> bool
```

Whether nothing was drawn on it.

### Sheet.fill

```blood
pub fn Sheet.fill(mut sheet: Sheet, colour: rubra.core.Colour)
```

Paints the whole sheet with one colour, however large it is.

### Sheet.area

```blood
pub fn Sheet.area(mut sheet: Sheet, area: Area, colour: rubra.core.Colour, round: f32 = 0.0)
```

Draws a filled rectangle. With `round` its corners are parts of circles of this radius.

### Sheet.area_of_colours

```blood
pub fn Sheet.area_of_colours(
    mut sheet: Sheet,
    area: Area,
    colours: [rubra.core.Colour; 4],
    round: f32 = 0.0,
)
```

Draws a rectangle whose colours run from corner to corner: the upper left, upper right, lower right and
lower left one.

### Sheet.frame

```blood
pub fn Sheet.frame(
    mut sheet: Sheet,
    area: Area,
    colour: rubra.core.Colour,
    thick: f32 = 1.0,
    round: f32 = 0.0,
)
```

Draws the edge of a rectangle, which lies within it and is `thick` points thick.

### Sheet.circle

```blood
pub fn Sheet.circle(mut sheet: Sheet, middle: math.Vec2, radius: f32, colour: rubra.core.Colour)
```

Draws a filled circle.

### Sheet.ellipse

```blood
pub fn Sheet.ellipse(
    mut sheet: Sheet,
    middle: math.Vec2,
    radii: math.Vec2,
    colour: rubra.core.Colour,
    thick: f32 = 0.0,
)
```

Draws an ellipse with its two radii. With `thick` only its edge is drawn, so many points thick and within
it.

### Sheet.line

```blood
pub fn Sheet.line(
    mut sheet: Sheet,
    from: math.Vec2,
    to: math.Vec2,
    colour: rubra.core.Colour,
    thick: f32 = 1.0,
)
```

Draws a straight line from one place to another.

### Sheet.picture

```blood
pub fn Sheet.picture(
    mut sheet: Sheet,
    id: ImageId,
    area: Area,
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
    part: Option<Area> = .None,
    round: f32 = 0.0,
) requires holds(sheet, id)
```

Draws a picture into an area, or only a part of it, which is given in dots of the picture. `colour` is
that of the light that falls on it: white leaves it as it is.

### Sheet.triangles

```blood
pub fn Sheet.triangles(
    mut sheet: Sheet,
    places: [math.Vec2],
    colours: [rubra.core.Colour],
    triangles: [u32],
    image: Option<ImageId> = .None,
    uvs: [math.Vec2] = [],
) requires places.len() == colours.len() && (uvs.is_empty() || uvs.len() == places.len())
&& triangles.len() % 3 == 0
```

Draws triangles with a colour for each corner. `uvs` say where in the picture each corner lies, from 0 to
1, and may be left out without one.

### Sheet.is_plain

```blood
pub fn Sheet.is_plain(sheet: Sheet) -> bool
```

Whether no box on it is round or a frame, for the package that draws: see `sheet_shader`.

### Sheet.kept_orders

```blood
pub fn Sheet.kept_orders(sheet: Sheet) -> [Order] from { sheet }
```

Everything that is drawn, in this order, for the package that draws.

### Sheet.kept_corners

```blood
pub fn Sheet.kept_corners(sheet: Sheet) -> [CornerOnCard] from { sheet }
```

All corners, for the package that draws.

### Sheet.kept_triangles

```blood
pub fn Sheet.kept_triangles(sheet: Sheet) -> [u32] from { sheet }
```

The corners of all triangles, three for each, for the package that draws.

### Sheet.globals

```blood
pub fn Sheet.globals(sheet: Sheet, wide: u64, high: u64) -> [f32; 4]
```

The numbers for the shader that are the same for all corners, when so many dots are drawn: the size in
points, how sharp it is, and the time.

### Sheet.sprite

```blood
pub fn Sheet.sprite(
    mut sheet: Sheet,
    sprites: Sprites,
    player: Player,
    place: math.Vec2,
    stance: Stance = Stance {},
) requires player.movement < sprites.movements.len()
```

Draws a figure at a place, where its picture stands on its point.

### Sheet.sprite_frame

```blood
pub fn Sheet.sprite_frame(
    mut sheet: Sheet,
    sprites: Sprites,
    number: u64,
    place: math.Vec2,
    stance: Stance = Stance {},
) requires number < sprites.frames.len()
```

Draws one picture of a figure, whatever it plays.

### Sheet.stretch

```blood
pub fn Sheet.stretch(sheet: Sheet, from: u64) -> Stretch
```

What is drawn next, from an order on. The first one begins at 0, and each further one at the `end` of the
one before.

### Sheet.needs

```blood
pub fn Sheet.needs(sheet: Sheet) -> Needs
```

What the sheet asks for, for the package that draws.

### Sheet.keep_target

```blood
pub fn Sheet.keep_target(mut sheet: Sheet, target: Target, look: Look = Look {}) -> ImageId
```

Makes a target known to a sheet, so that it can be drawn there like any other picture. It shows what was
drawn into the target last. The same one is only kept once.

### Sheet.shows

```blood
pub fn Sheet.shows(sheet: Sheet, target: Target) -> bool
```

Whether anything on the sheet shows this target, for the package that draws. A sheet that is drawn into a
target may show the same one: it is then seen as it was before.

### Sheet.tiles

```blood
pub fn Sheet.tiles(
    mut sheet: Sheet,
    map: TileMap,
    set: TileSet,
    layer: u64 = 0,
    colour: rubra.core.Colour = rubra.core.Colour.WHITE,
) requires layer < map.layers.len()
```

Draws a layer of a map. Only the tiles that are seen take time, however large the map is. Those that move
go by `Sheet.seconds`.

### Sheet.trail

```blood
pub fn Sheet.trail(mut sheet: Sheet, trail: Trail, image: Option<ImageId> = .None)
```

Draws a trail as a ribbon, in its colour or with a picture. From left to right that goes from the thing to
the end of the trail, and from top to bottom from one edge to the other.

## Grows

```blood
@derive(Copy, Eq)
pub enum Grows { Right, Left, Up, Down }
```

The side that a bar grows to.

## BarKind

```blood
@derive(Copy)
pub struct BarKind {
    pub colour: rubra.core.Colour = rubra.core.Colour.GREEN
    /// What is seen where it is empty.
    pub empty: rubra.core.Colour = rubra.core.Colour { r: 0, g: 0, b: 0, a: 140 }
    /// The colour and the thickness of an edge around it, in points. The filled part lies within.
    pub edge: rubra.core.Colour = rubra.core.Colour { r: 0, g: 0, b: 0, a: 200 }
    pub thick: f32 = 2.0
    /// The radius of its corners.
    pub round: f32 = 4.0
    pub grows: Grows = .Right
}
```

What a bar looks like.

## BONES_OF_CORNER

```blood
pub const BONES_OF_CORNER: u64 = 4
```

So many bones hold a corner of a mesh at most.

## FlatFigure

```blood
pub struct FlatFigure {
    /// The bones, and one node for each piece, which hangs on its bone.
    pub figure: rubra.model.Figure
    /// The names of the pictures that the pieces are parts of. `Sheet.flat_figure` wants them in this order.
    pub pictures: Vec<str>
    pub pieces: Vec<FlatPiece>
    pub clothes: Vec<Clothes>
    /// How far the figure comes in one round of each movement, so that its feet do not slide. 0 where it
    /// does not move.
    pub strides: Vec<f32>
}
```

A figure in the plane of x and y, whose nodes turn around z. As on a sheet, x goes to the right and y
down, and a turn above 0 goes with the clock. One figure can be shown by many, each with a `Pose`.

```blood
let hero = rubra.draw2d.FlatFigure.read(std.sys.Fs.read_to_str("hero.toml")?)?
let player = rubra.model.Player.new(hero.figure)
let pose = hero.figure.rest()
if hero.figure.find_movement("walk") is .Some(walk) { player.play(walk) }
```

### FlatFigure.find_clothes

```blood
pub fn FlatFigure.find_clothes(figure: FlatFigure, name: str) -> Option<u64>
```

The number of the set of clothes with this name.

### FlatFigure.find_piece

```blood
pub fn FlatFigure.find_piece(figure: FlatFigure, name: str) -> Option<u64>
```

The number of the piece with this name.

### FlatFigure.stride

```blood
pub fn FlatFigure.stride(figure: FlatFigure, movement: u64) -> f32
```

How far the figure comes in one round of this movement.

### FlatFigure.shows

```blood
pub fn FlatFigure.shows(figure: FlatFigure, piece: u64, clothes: [u64]) -> bool
```

Whether a piece is seen with these clothes, which are numbers in `FlatFigure.clothes`. Later ones win
over earlier ones.

### FlatFigure.of_model

```blood
pub fn FlatFigure.of_model(model: rubra.model.Model) -> FlatFigure
```

Makes a flat figure of a model. Each part of the model is a piece, bent by its bones. Parts that lie
further forward, towards +z, are in front. The movements of the model are its movements; morphs are left
out. In a model y goes up, so it is turned here, and nowhere else.

The names of the pictures are the numbers of `Model.pictures`: give `Sheet.flat_figure` all of them in
that order, such as with `Sheet.keep_file`.

### FlatFigure.paper_person

```blood
pub fn FlatFigure.paper_person(
    mut sheet: Sheet,
    skin: rubra.core.Colour = rubra.core.Colour { r: 232, g: 180, b: 140, a: 255 },
    shirt: rubra.core.Colour = rubra.core.Colour { r: 60, g: 120, b: 190, a: 255 },
    trousers: rubra.core.Colour = rubra.core.Colour { r: 70, g: 75, b: 95, a: 255 },
) -> (FlatFigure, Vec<ImageId>)
```

A person of ten pieces of paper, 100 units high, who looks to the right. Their feet are at (0, 0). Its
movements are "stand", "walk", "run" and "jump", and its clothes "hat", "cap" and "coat". The picture is
put on `sheet`, and given back with the figure, as `Sheet.flat_figure` wants it.

```blood
let (person, images) = rubra.draw2d.FlatFigure.paper_person(mut window.sheet)
```

### FlatFigure.reach

```blood
pub fn FlatFigure.reach(
    figure: FlatFigure,
    mut pose: rubra.model.Pose,
    node: u64,
    goal: math.Vec2,
    is_left: bool = true,
) -> bool requires figure.figure.fits(pose)
```

Turns the two bones above `node` so that the node comes to `goal`, such as a hand to a ball. `node` is the
end, its parent the elbow or knee, and the one above that the shoulder or hip. With `is_left` the elbow
bends to the side that is on the left as seen from the shoulder towards the goal. `goal` is in the
figure's own places. Call it after `Player.pose`, and the pose is settled again afterwards. Returns
whether the goal was near enough, and otherwise the limb points at it.

### FlatFigure.read

```blood
pub fn FlatFigure.read(text: str) -> FlatFigure fails { BadFigure }
```

Reads a figure. The text may come from a stranger: what is refused in it is told with its line.

```blood
let figure = rubra.draw2d.FlatFigure.read(std.sys.Fs.read_to_str("hero.toml")?)?
```

## FlatPiece

```blood
pub struct FlatPiece {
    pub name: str
    /// The node of the piece, which has its place, turn and size, and in its one shape how far to the front
    /// it is. A movement may change them.
    pub node: u64
    /// Clothes take each other's place by their slots.
    pub slot: str = ""
    /// The number in `FlatFigure.pictures`, or none for a plain colour.
    pub picture: Option<u64> = .None
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
    pub shape: FlatShape
}
```

A part of a picture that hangs on a bone, or a mesh that bends with several.

## FlatShape

```blood
pub enum FlatShape {
    /// A rectangle of this size around the node, which shows an area of the picture in dots, or all of it.
    Part { area: Option<Area>, size: math.Vec2 }
    /// Corners that are held by up to 4 bones each.
    Mesh {
        corners: Vec<FlatCorner>
        /// Three corners for each triangle.
        triangles: Vec<u32>
        /// Whether `uv` of the corners counts in dots of the picture, or from 0 to 1.
        is_in_dots: bool
    }
}
```

What is seen of a piece.

## FlatCorner

```blood
@derive(Copy)
pub struct FlatCorner {
    /// Where it is when the figure is at rest, and where it is in the picture.
    pub at: math.Vec2
    pub uv: math.Vec2
    /// The bones that hold it, and how strongly each does. The strengths add up to 1.
    pub bones: [u16; 4]
    pub weights: math.Vec4
}
```

A corner of a mesh.

## Clothes

```blood
pub struct Clothes {
    pub name: str
    pub slots: Vec<str> = []
    /// Numbers in `FlatFigure.pieces`.
    pub pieces: Vec<u64> = []
}
```

A named set of clothes, which takes over its slots: of the pieces in such a slot only its own are seen.
Without pieces the slot is empty then. A piece that is in no set is seen as long as no chosen set takes
its slot, and a piece of a set only when its set is chosen.

## FlatTurn

```blood
@derive(Copy)
pub struct FlatTurn {
}
```

Which way a figure faces, and how it turns there: it gets narrow and then wide again as the other side of
it. Draw it with `FlatTurn.width` as the size along x.

```blood
turn.face(mouse.x < hero.x)
turn.advance(seconds)
let placing = rubra.draw2d.Affine.resized(math.Vec2.new(turn.width(), 1.0))
```

### FlatTurn.new

```blood
pub fn FlatTurn.new() -> FlatTurn
```

One that faces to the right, as the figure was made.

### FlatTurn.turn_around

```blood
pub fn FlatTurn.turn_around(mut turn: FlatTurn, seconds: f32 = 0.2)
```

Starts to turn to the other side, which takes this many seconds. In the middle of a turn it goes back
from where it is.

### FlatTurn.face

```blood
pub fn FlatTurn.face(mut turn: FlatTurn, is_back: bool, seconds: f32 = 0.2)
```

The same towards one side: to the left with `is_back`.

### FlatTurn.advance

```blood
pub fn FlatTurn.advance(mut turn: FlatTurn, seconds: f32)
```

Lets `seconds` go by.

### FlatTurn.is_back

```blood
pub fn FlatTurn.is_back(turn: FlatTurn) -> bool
```

Whether it faces the other way, or is turning there.

### FlatTurn.width

```blood
pub fn FlatTurn.width(turn: FlatTurn) -> f32
```

How wide the figure is seen: 1 as it was made, -1 mirrored, and in between while it turns.

## BadFigure

```blood
@derive(Eq)
pub struct BadFigure {
    /// Counted from 1, or 0 when it is about the text as a whole.
    pub line: u64
    pub why: str
}
```

Why a text is not a figure.

### BadFigure.text

```blood
pub fn BadFigure.text(bad: BadFigure) -> str
```

All of it in one line.

## Camera

```blood
@derive(Copy)
pub struct Camera {
    /// The place in the world that it looks at.
    pub place: math.Vec2
    /// Where on the sheet that place is seen, in points, or its middle.
    pub on_sheet: Option<math.Vec2>
    /// Radians by which it is turned with the clock. The world is seen turned the other way.
    pub turn: f32
    /// How many points of the sheet a point of the world is.
    pub zoom: f32
    /// Nothing beyond this is seen, such as the edges of a level. In a level that is smaller than what the
    /// camera sees, its middle is looked at.
    pub level: Option<Area>
    /// Seconds after which it has made up for about two thirds of the way to what it follows: across, and up
    /// and down. At 0 it is there at once.
    pub lag: f32
    pub lag_up: f32
}
```

A camera. All that can be set may be set at any time.

```blood
camera.follow(hero, clock.seconds)
sheet.placing = camera.placing(sheet)
// Everything that is drawn from here on lies in the world.
sheet.placing = rubra.draw2d.Affine.SAME
// And from here on on the sheet again, such as the score.
```

### Camera.new

```blood
pub fn Camera.new(place: math.Vec2 = math.Vec2.ZERO, zoom: f32 = 1.0) -> Camera
```

A camera that looks at `place`. The first `follow` arrives at once.

### Camera.follow

```blood
pub fn Camera.follow(mut camera: Camera, goal: math.Vec2, seconds: f32)
```

Follows `goal` softly. Give the place where it is drawn, from a `rubra.core.Smooth`, and not where the
last step left it. The path is the same at any frame rate. A `goal` that is no place is left out.

### Camera.cut

```blood
pub fn Camera.cut(mut camera: Camera)
```

Shows the next frame as a new picture and not as a way there: the next `follow` arrives at once.

### Camera.placing

```blood
pub fn Camera.placing(camera: Camera, sheet: Sheet) -> Affine requires camera.zoom > 0.0
```

Where the world lies on a sheet as this camera sees it. Give it to `Sheet.placing`.

### Camera.to_sheet

```blood
pub fn Camera.to_sheet(camera: Camera, sheet: Sheet, place: math.Vec2) -> math.Vec2
```

Where on the sheet a place in the world is seen, in points.

### Camera.to_world

```blood
pub fn Camera.to_world(
    camera: Camera,
    sheet: Sheet,
    place: math.Vec2,
) -> math.Vec2 requires camera.zoom > 0.0
```

The place in the world that is seen at a place of the sheet, such as that of the mouse.

## LEVELS_OF_CAUGHT

```blood
pub const LEVELS_OF_CAUGHT: u64 = 5
```

Versions from smooth to rough. The shader mixes the two that are closest.

## size_of_caught

```blood
pub fn size_of_caught(dots: u64, rows: u64) -> (u64, u64)
```

How large the picture of so many rows is, when each shows so many dots from the zenith to the ground.

## place_of_caught

```blood
pub fn place_of_caught(dots: u64, row: u64, level: u64) -> (u64, u64, u64, u64)
```

Where a version lies: its left and its upper edge, and how wide and high it is.

## Below

```blood
@derive(Copy)
pub struct Below {
    /// Half of the width and of the height that is seen one metre away, and the closest and the furthest that
    /// is seen. The last is 0 for a lens with perspective, which reaches endlessly far.
    pub lens: [f32; 4] = [1.0, 1.0, 0.05, 0.0]
    /// The way to the sun, and 1 while it shines.
    pub to_sun: [f32; 4] = [0.0, 1.0, 0.0, 0.0]
    pub sunlight: [f32; 4] = [0.0, 0.0, 0.0, 0.0]
    /// The way up in the world.
    pub up: [f32; 4] = [0.0, 1.0, 0.0, 0.0]
}
```

Numbers of the eye and of the sun, as shaders get them. Ways are told as the eye sees them: to the right,
up, and away from it.

### Below.of

```blood
pub fn Below.of(globals: [f32]) -> Below requires globals.len() >= NUMBERS_NEEDED
```

Takes these numbers from `rubra.draw.Frame.globals`.

## Effect

```blood
@derive(Copy)
pub enum Effect {
    /// Leaves everything as it is and costs nothing, for a game whose player chose none.
    Nothing
    Glow(Glow)
    Bloom(Bloom)
    Television(Television)
    Fringes(Fringes)
    Grade(Grade)
    Ripples(Ripples)
    Edges(Edges)
    Tone(Tone)
    Blur(Blur)
    Corners(Corners)
    Mist(Mist)
    Sharpen(Sharpen)
    Reflections(Reflections)
    Smooth(Smooth)
}
```

An effect with its settings. `Sheet.effect` puts it over what is there, and several follow each other in
the order of the calls. Lengths are in points, so that it looks the same on a sharp display.

### Effect.needs_depth

```blood
pub fn Effect.needs_depth(effect: Effect) -> bool
```

Whether an effect asks how far away the 3D picture below is.

### Effect.pass_count

```blood
pub fn Effect.pass_count(effect: Effect, sharpness: f32) -> u64
```

How many passes an effect has, for a picture that has `sharpness` dots for each point.

### Effect.pass

```blood
pub fn Effect.pass(effect: Effect, i: u64, sharpness: f32) -> Pass
```

One of these passes.

## Glow

```blood
@derive(Copy)
pub struct Glow {
    /// What is brighter than this shines, where 1 is white. It begins softly, `softness` before that.
    pub from: f32 = 0.8
    pub softness: f32 = 0.2
    pub strength: f32 = 0.6
    /// How far it reaches.
    pub radius: f32 = 8.0
}
```

Bright things shine beyond their edges, in a single pass. It is cheap, and good for a small glow.

## Bloom

```blood
@derive(Copy)
pub struct Bloom {
    pub from: f32 = 0.8
    pub softness: f32 = 0.4
    pub strength: f32 = 0.8
    /// How often the picture is halved, from 1 to 8. Each time it reaches twice as far.
    pub steps: u64 = 5
    /// How far apart the looks are, in dots of each smaller picture. Beyond 2 they are seen one by one.
    pub spread: f32 = 1.0
}
```

Bright things shine far beyond their edges, as in a camera: the picture is halved a few times and put
together again, which reaches wide and stays soft.

## Television

```blood
@derive(Copy)
pub struct Television {
    /// How dark the lines are, from 0 to 1, and how far it is from one to the next.
    pub lines: f32 = 0.35
    pub line_high: f32 = 3.0
    pub bulge: f32 = 0.06
    pub darkness: f32 = 0.5
}
```

An old television: dark lines, a glass that bulges, and dark corners.

## Fringes

```blood
@derive(Copy)
pub struct Fringes {
    /// How far they are apart from green in the corners. In the middle there is nothing of it.
    pub far: f32 = 3.0
    /// The same everywhere, as on a broken screen or after a hit.
    pub aside: math.Vec2 = math.Vec2.ZERO
}
```

Red and blue move apart, as through a cheap lens.

## Grade

```blood
@derive(Copy)
pub struct Grade {
    /// How many times as bright.
    pub exposure: f32 = 1.0
    /// Above 1 bright is brighter and dark is darker. A middle grey stays what it is.
    pub contrast: f32 = 1.0
    /// 0 is grey, and more than 1 stronger colours.
    pub saturation: f32 = 1.0
    /// How much light the corners lose, from 0 to 1.
    pub vignette: f32 = 0.35
    pub tint: rubra.core.Colour = rubra.core.Colour.WHITE
}
```

Brightness, contrast and colours of the whole picture, and darker corners.

## Ripples

```blood
@derive(Copy)
pub struct Ripples {
    /// How far dots move, how long a wave is, and how many of them pass in a second.
    pub strength: f32 = 4.0
    pub wide: f32 = 60.0
    pub speed: f32 = 0.5
}
```

Everything sways, as under water or above a fire.

## Edges

```blood
@derive(Copy)
pub struct Edges {
    pub strength: f32 = 3.0
    pub colour: rubra.core.Colour = rubra.core.Colour.BLACK
    /// Paper of this colour in the place of the picture, or none to draw the lines over it.
    pub paper: Option<rubra.core.Colour> = .None
}
```

Lines where something bright meets something dark, as drawn with a pen.

## Tone

```blood
@derive(Copy)
pub struct Tone {
    pub exposure: f32 = 1.0
    pub contrast: f32 = 1.0
    pub saturation: f32 = 1.0
}
```

Brings light beyond white back into what a screen can show, as film does: very bright colours turn pale in
place of being cut off. It is the curve named AgX.

## Blur

```blood
@derive(Copy)
pub struct Blur {
    /// The middle of the strip, from 0 at the top to 1 at the bottom, half of its height, and how much
    /// further it takes until everything is fully blurred. All three are parts of the height.
    pub middle: f32 = 0.55
    pub half: f32 = 0.12
    pub soft: f32 = 0.35
    /// How much the strip is turned, in radians.
    pub turn: f32 = 0.0
    /// How far dots are spread at the most.
    pub most: f32 = 8.0
    /// How many metres away it is sharp, in the place of the strip, and how much nearer or further still is.
    /// As far again it is fully blurred.
    pub focus: Option<f32> = .None
    pub focus_range: f32 = 2.0
}
```

Only a part of the picture is sharp: a strip across it, so that everything looks like a small model, or
what is as far away as something that matters.

## Corners

```blood
@derive(Copy)
pub struct Corners {
    /// How far around a place it is looked for others that take light from it, in metres.
    pub radius: f32 = 0.6
    pub strength: f32 = 1.5
    /// How much something has to stand out to count, so that slightly bent ground stays bright.
    pub least: f32 = 0.06
    /// How dark shadows of touching are, from 0 to 1, how long in metres, and how thick things are thought to
    /// be.
    pub contact: f32 = 0.5
    pub contact_long: f32 = 0.35
    pub contact_thick: f32 = 0.3
}
```

Corners and creases of the 3D picture get darker, and small things throw small shadows where they touch
the ground.

## Mist

```blood
@derive(Copy)
pub struct Mist {
    /// How much one metre of it hides, where it begins, and how much it hides at the most.
    pub thick: f32 = 0.03
    pub begins: f32 = 2.0
    pub most: f32 = 0.9
    /// How much of the sky it hides, as a part of `most`.
    pub on_sky: f32 = 0.35
    pub colour: rubra.core.Colour = rubra.core.Colour { r: 176, g: 190, b: 206 }
    /// How brightly the sun shines through it, and how closely around itself.
    pub rays: f32 = 0.8
    pub closeness: f32 = 6.0
}
```

Mist that hides what is far away in the 3D picture, with rays of the sun in it.

## Sharpen

```blood
@derive(Copy)
pub struct Sharpen {
    /// From 0 for nothing to 1.
    pub strength: f32 = 0.6
}
```

Makes fine things clearer, most where there is little contrast, so that edges get no seam.

## Reflections

```blood
@derive(Copy)
pub struct Reflections {
    pub strength: f32 = 0.6
    /// How far it looks, and how thick things are thought to be, in metres.
    pub reach: f32 = 12.0
    pub thick: f32 = 0.2
    /// How much of it is there where something is seen straight on, as a part of `strength`.
    pub straight_on: f32 = 0.25
    /// 1 lets only what faces up reflect, and 0 everything.
    pub only_ground: f32 = 1.0
    /// How far from the edge of the picture it begins to fade, as a part of the picture.
    pub fades: f32 = 0.12
}
```

The 3D picture is seen in itself, as on wet ground. Only what is in the picture can be seen that way.

## Smooth

```blood
@derive(Copy)
pub struct Smooth {
    /// How strong an edge has to be, as a part of the brightness there, and at the least.
    pub threshold: f32 = 0.125
    pub least: f32 = 0.03
    /// How much single dots are softened, from 0 to 1. Straight edges get a twentieth of a dot of it.
    pub softness: f32 = 0.75
}
```

Smooths edges that were drawn in steps, such as those within a picture. It is made for colours that a
screen can show, so it belongs behind `Tone`.

## KeptEffect

```blood
@derive(Copy)
pub struct KeptEffect { pub effect: Effect, pub cut: Option<Area> }
```

An effect of this frame, and the dots that it changes, or all of them.

## MOST_HALVINGS

```blood
pub const MOST_HALVINGS: u64 = 8
```

A bloom is halved at most so often.

## PassKind

```blood
@derive(Copy, Eq, Hash)
pub enum PassKind {
    /// The picture as it is.
    Same
    Glow
    /// What shines, at half the size, then smaller again and again, and larger again.
    Shining
    Halved
    Doubled
    Bloomed
    Television
    Fringes
    Grade
    Ripples
    Edges
    Tone
    Blur
    /// How much light reaches a place, at half the size, and the picture with that.
    Openness
    Corners
    Mist
    Sharpen
    Reflections
    Smooth
}
```

Which shader a pass needs. `pass_shader` has its text.

### PassKind.needs_depth

```blood
pub fn PassKind.needs_depth(kind: PassKind) -> bool
```

Whether the shader asks how far away something is.

## Pass

```blood
@derive(Copy)
pub struct Pass {
    pub kind: PassKind
    /// The picture that it looks into: 0 is the one that the effect began with, and 1 to `MOST_HALVINGS` are
    /// smaller ones, each half as large as the one before.
    pub reads: u64
    /// The one that it makes. 0 is what the effect gives in the end.
    pub writes: u64
    /// Whether it adds to what is in that already.
    pub adds: bool
    /// Whether it also looks into picture 1.
    pub has_second: bool
    pub values: [f32; 16]
}
```

One pass of an effect: it looks into a picture and makes another one of it.

### Pass.numbers

```blood
pub fn Pass.numbers(
    pass: Pass,
    sheet: Sheet,
    below: Below,
    cut: Option<Area>,
    wide: u64,
    high: u64,
) -> [f32; 40]
```

All numbers for the shader of a pass, in the order of `Given` there. `wide` and `high` are the size of the
whole picture.

## size_of_halving

```blood
pub fn size_of_halving(wide: u64, high: u64, number: u64) -> (u64, u64)
```

How large the picture with this number is, for one that has so many dots.

## PASS_AT

```blood
pub const PASS_AT: u64 = 0
```

Where the shader of a pass expects `Pass.numbers`.

## PASS_SAMPLER_AT

```blood
pub const PASS_SAMPLER_AT: u64 = 1
```

The way to look between dots.

## PASS_IMAGE_AT

```blood
pub const PASS_IMAGE_AT: u64 = 16
```

The picture that it looks into.

## SECOND_IMAGE_AT

```blood
pub const SECOND_IMAGE_AT: u64 = 17
```

Picture 1, for passes that have a second one.

## PASS_DEPTH_AT

```blood
pub const PASS_DEPTH_AT: u64 = 18
```

How far away everything in the 3D picture below is.

## pass_shader

```blood
pub fn pass_shader(kind: PassKind) -> str
```

The shader of a pass, with the functions `cover` for corners and `change` for dots.

## FontRefused

```blood
@derive(Eq, Show)
pub enum FontRefused {
    /// The file is broken, or is no font at all.
    Damaged(str)
    /// The file may be whole, but needs something that this package cannot do.
    Unknown(str)
    /// The file asks for more than a game wants to give it.
    TooLarge(str)
}
```

Font files are never trusted. One that is broken, asks for too much or needs what is not there is turned
down as a whole, with a reason that a person understands.

### FontRefused.why

```blood
pub fn FontRefused.why(refused: FontRefused) -> str
```

The reason, in words.

## Font

```blood
pub struct Font {
    /// What the font is called, such as "Rubra Plain".
    pub family: str = ""
    /// Which font of its family it is, such as "Bold".
    pub cut: str = ""
    /// How far its letters reach above the line that they stand on.
    pub above: f32 = 0.0
    /// How far they reach below it.
    pub below: f32 = 0.0
    /// What the font wants to be left empty between two lines.
    pub gap: f32 = 0.0
}
```

The outlines of letters, and everything that it takes to put them in a row. Sizes in here are parts of
the em, with y down: in a text of size 20, a letter with a width of 0.5 is 10 points wide.

### Font.count

```blood
pub fn Font.count(bytes: [u8]) -> u64
```

How many fonts a file holds: 1, or more for a collection, whose name often ends in `.ttc`. A game goes
through them with `Font.read(bytes, number)` to find the one it wants by its name.

### Font.read

```blood
pub fn Font.read(bytes: [u8], number: u64 = 0) -> Font fails { FontRefused }
```

Reads a font from the bytes of a `.ttf`, `.otf`, `.ttc` or `.otc` file. The last two hold several fonts,
of which `number` picks one. What the font needs of the file is copied, so that the bytes can go.

### Font.letters

```blood
pub fn Font.letters(font: Font) -> u64
```

How many letters the font has. Their numbers go from 0 to one less than this. Letter 0 is the mark for
letters that are not there.

### Font.number_of

```blood
pub fn Font.number_of(font: Font, letter: u32) -> u64
```

The number of a letter in this font, or 0 when the font lacks it. `letter` is its number in Unicode, such
as 'A'.

### Font.width_of

```blood
pub fn Font.width_of(font: Font, number: u64) -> f32
```

How far the next letter stands from this one.

### Font.outline

```blood
pub fn Font.outline(font: Font, number: u64) -> Path
```

The outline of a letter, to be filled by the rule "not zero". A space has an empty one. A letter that is
broken in the file looks like one that nobody has, so that a player can see that something is missing.

### Font.read_outline

```blood
pub fn Font.read_outline(font: Font, number: u64) -> Path fails { FontRefused }
```

The outline of a letter, or the reason why it cannot be drawn.

### Font.plain

```blood
pub fn Font.plain(thickness: f32 = PLAIN_THICKNESS) -> Font requires thickness >= 0.03 && thickness <= 0.18
```

The font inside, which needs no file: English, the languages of western and middle Europe, and some signs.
With another `thickness` it gets thinner or bolder, from 0.03 to 0.18 of an em.

## Fonts

```blood
pub struct Fonts { priv all: Vec<Font> }
```

The fonts of a text, in the order in which they are asked for a letter. The font inside is always the
last one, and has number 0, so that there is something to write with from the start. A letter that none of
them has is drawn as an empty box.

### Fonts.new

```blood
pub fn Fonts.new() -> Fonts
```

Only the font inside.

### Fonts.of

```blood
pub fn Fonts.of(move font: Font) -> Fonts
```

This font, and the font inside for what it lacks.

### Fonts.add

```blood
pub fn Fonts.add(mut fonts: Fonts, move font: Font) -> u64
```

Adds a font for letters that all fonts added before it lack. The first one that is added is the main
font, which says how high lines are. Gives the number that its letters have as `Letter.font`.

### Fonts.count

```blood
pub fn Fonts.count(fonts: Fonts) -> u64
```

How many fonts there are, with the font inside.

### Fonts.font

```blood
pub fn Fonts.font(fonts: Fonts, number: u64) -> view Font from { fonts } requires number < fonts.all.len()
```

The font with this number.

### Fonts.main

```blood
pub fn Fonts.main(fonts: Fonts) -> view Font from { fonts }
```

The font that is asked first.

## TextCursor

```blood
@derive(Copy)
pub struct TextCursor {
    pub top: math.Vec2
    pub high: f32
    pub line: u64
    /// Whether what is written here runs to the left.
    pub is_leftward: bool
}
```

Where the cursor stands before a letter: a line that goes `high` points down from `top`.

## Layout

```blood
pub struct Layout {
    /// All letters, line by line, and each line from left to right.
    pub letters: Vec<Letter> = []
    pub lines: Vec<TextLine> = []
    /// Points from the left side to the right one of the widest line.
    pub wide: f32 = 0.0
    /// Points from the top of the first line to the bottom of the last one.
    pub high: f32 = 0.0
    /// Points in one em, by which outlines of letters are to be multiplied.
    pub size: f32 = 0.0
    /// Points from the top of a line to that of the next one.
    pub line_high: f32 = 0.0
}
```

A text that is laid out. It can be set again and again: as soon as it was once as long as it needs to be,
that asks for no memory.

### Layout.letter_at

```blood
pub fn Layout.letter_at(layout: Layout, place: math.Vec2) -> Option<u64>
```

The letter under a place, as its number in `letters`, or nothing beside the text and between lines.
Marks do not count, as the letter that they sit on does.

### Layout.byte_at

```blood
pub fn Layout.byte_at(layout: Layout, place: math.Vec2) -> u64
```

Before which byte of the text the cursor goes when a player clicks here: before or behind the letter under
the place, whichever is nearer. Beside and below the text the nearest line and end count.

### Layout.cursor

```blood
pub fn Layout.cursor(layout: Layout, byte: u64) -> TextCursor
```

Where the cursor stands before the letter at this byte of the text. Behind the last byte it stands at the
end of the text. Where a line wraps, it stands at the start of the next one.

### Layout.new

```blood
pub fn Layout.new() -> Layout
```

A layout with nothing in it.

### Layout.of

```blood
pub fn Layout.of(fonts: Fonts, text: str, style: TextStyle = TextStyle {}) -> Layout
```

Lays out a text. To know only how large it gets, look at `wide` and `high`, and draw nothing.

### Layout.set

```blood
pub fn Layout.set(mut layout: Layout, fonts: Fonts, text: str, style: TextStyle = TextStyle {})
requires is_usable(style)
```

Lays out another text, or the same one in another way.

## Letter

```blood
@derive(Copy)
pub struct Letter {
    /// Its font, as `Fonts.font` counts them.
    pub font: u64
    /// Its number in that font, for `Font.outline`. The outline is in parts of `Layout.size`.
    pub number: u64
    /// Where its outline has its zero: on the line that letters stand on, at the left side of the letter.
    pub place: math.Vec2
    /// Points up to the next letter. Marks have 0.
    pub wide: f32
    /// The bytes of the text that it stands for.
    pub from: u64
    pub past: u64
    /// The line that it is in.
    pub line: u64
    /// Whether it is read from right to left.
    pub is_leftward: bool
    /// Whether it is a mark on another letter.
    pub is_mark: bool
}
```

One letter of a font at its place. Several letters of a text can be one of these, such as f and i, and
one letter can be several, such as a letter and its mark.

## TextLine

```blood
@derive(Copy)
pub struct TextLine {
    /// Its letters in `Layout.letters`, from left to right.
    pub first: u64
    pub past: u64
    /// Its bytes in the text, with spaces at its end, and without the sign that begins a new line.
    pub from: u64
    pub to: u64
    pub left: f32
    pub top: f32
    /// How far down the line lies that the letters stand on.
    pub base: f32
    /// Points from its first letter to its last, without spaces at its end.
    pub wide: f32
    /// Whether it runs to the left as a whole.
    pub is_leftward: bool
}
```

One line of a text. Places are in points from the upper left corner of the whole text.

## PLAIN_THICKNESS

```blood
pub const PLAIN_THICKNESS: f32 = 0.082
```

How thick the lines of the font inside are, in parts of the em.

## BOLD_THICKNESS

```blood
pub const BOLD_THICKNESS: f32 = 0.132
```

The same for headlines and buttons.

## TextAlign

```blood
@derive(Copy, Eq, Show)
pub enum TextAlign {
    Left
    Middle
    Right
    /// Along both sides: the room between words grows. The last line of each paragraph stays as it is.
    Both
}
```

On which side the lines of a text stand.

## TextDirection

```blood
@derive(Copy, Eq, Show)
pub enum TextDirection {
    /// The first letter of each paragraph that has a way of its own decides: to the left for Arabic and
    /// Hebrew, and to the right for all others.
    Auto
    /// To the right, as in English.
    Rightward
    /// To the left, as in Arabic.
    Leftward
}
```

Which way a text runs as a whole. Words of a script that runs the other way keep their own way within it.

## TextStyle

```blood
@derive(Copy)
pub struct TextStyle {
    /// Points in one em, which is the size that programs for writing show too. A line is about 1.2 times
    /// as high, by the font.
    pub size: f32 = 16.0
    /// Points between letters, on top of what the font has. With any at all, fi stays two letters. Arabic
    /// words stay joined, so that letters in them get none.
    pub spacing: f32 = 0.0
    /// How high a line is, as a multiple of what the font asks for.
    pub line_height: f32 = 1.0
    /// On which side the lines stand: of `widest` when there is one, and of the widest line otherwise.
    pub align: TextAlign = .Left
    /// Points after which a line wraps. Without it only a new line in the text begins one.
    pub widest: Option<f32> = .None
    /// Which way the text runs as a whole.
    pub direction: TextDirection = .Auto
    /// How far apart the places are that a tab jumps to, in widths of a space.
    pub tab: f32 = 4.0
}
```

How a text is laid out. A game writes only what is different from this.

## ImageId

```blood
@derive(Copy, Eq, Hash)
pub struct ImageId { index: u32 }
```

A picture that was given to a `Sheet` with `keep_dots` or `keep_file`.

### ImageId.number

```blood
pub fn ImageId.number(id: ImageId) -> u64
```

The place of a picture among those that are kept.

## Beside

```blood
@derive(Copy, Eq, Hash)
pub enum Beside {
    /// The dots at its edge go on.
    Edge
    /// It begins again, as wallpaper does.
    Again
    /// It begins again as in a mirror, so that no seam is seen.
    Mirrored
}
```

What is beside a picture when something is larger than it.

## Look

```blood
@derive(Copy, Eq, Hash)
pub struct Look {
    pub right: Beside = .Edge
    pub below: Beside = .Edge
    /// Whether its dots stay sharp squares when it is drawn larger, as in games with few dots.
    pub is_blocky: bool = false
    /// Whether smaller copies are made of it, so that it does not flicker when it is drawn small.
    pub has_sizes: bool = true
    /// Whether its dots are amounts for a shader of the game and not colours, such as the ways that a surface
    /// looks. Then they reach the shader as they are, from 0 to 1.
    pub is_numbers: bool = false
}
```

How a picture is looked into.

## Broken

```blood
pub struct Broken { pub why: str }
```

Why a file cannot be used.

## KeptImage

```blood
pub struct KeptImage {
    pub wide: u64
    pub high: u64
    /// Red, green, blue and how solid it is for each dot from the upper left, encoded for the eye. The first
    /// three are made less by the fourth already, so that nothing dark is seen around soft edges.
    pub dots: Vec<u8>
    pub look: Look
    /// Two with the same number look the same.
    pub mark: u64
    /// The number at the beginning of this frame, and what has changed since: left, top, right and bottom.
    pub mark_before: u64
    pub changed: Option<(u64, u64, u64, u64)>
    /// Whether changes only go where nothing was used before, as letters do. Then they can be written while
    /// the card still draws with the picture.
    pub only_grows: bool
    /// A picture that is drawn into in the place of dots, see `Sheet.keep_target`.
    pub target: Option<Target>
}
```

A picture as it lies on the card.

## divide

```blood
pub fn divide(mut dots: Vec<u8>)
```

The other way round: the colours of dots as they are seen where nothing is behind them, for a file. What
is drawn into a target is made less by how solid it is.

## FontsId

```blood
@derive(Copy, Eq)
pub struct FontsId { index: u32 }
```

Fonts that were given to a sheet with `keep_fonts`.

## PLAIN_FONTS

```blood
pub const PLAIN_FONTS: FontsId = FontsId { index: 0 }
```

The font inside, which needs no file.

## BOLD_FONTS

```blood
pub const BOLD_FONTS: FontsId = FontsId { index: 1 }
```

The same with thicker lines, for headlines and buttons.

## MOST_FLAT_LAMPS

```blood
pub const MOST_FLAT_LAMPS: u64 = 64
```

So many lamps shine at once at most. Of more, those count that light most of the sheet.

## Cone

```blood
@derive(Copy, Eq)
pub struct Cone {
    /// Which way it goes, in radians: 0 is to the right, and above 0 goes with the clock.
    pub way: f32
    /// How wide it is from one side to the other, in radians.
    pub wide: f32
    /// Over this much of an angle it fades out, at each side.
    pub soft: f32 = 0.2
}
```

A cone of light, such as that of a torch.

## FlatLamp

```blood
@derive(Copy, Eq)
pub struct FlatLamp {
    pub place: math.Vec2 = math.Vec2.ZERO
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
    /// How bright it is where it is: 1 shows what is under it in its own colour.
    pub strength: f32 = 1.0
    /// How far its light goes.
    pub reach: f32 = 200.0
    /// How high it is above the sheet, which only shows on bumpy pictures.
    pub height: f32 = 40.0
    /// How large it is: the larger, the softer its shadows get away from their walls.
    pub softness: f32 = 4.0
    pub cone: Option<Cone> = .None
    pub throws_shadow: bool = true
}
```

A lamp. Places and sizes are as those of `Sheet.placing`, so that a camera works for them.

## Wall

```blood
@derive(Copy, Eq)
pub struct Wall { pub from: math.Vec2, pub to: math.Vec2 }
```

A wall that no light goes through.

## Light

```blood
pub struct Light {
    pub ambient: rubra.core.Colour = rubra.core.Colour { r: 70, g: 70, b: 100, a: 255 }
    pub lamps: Vec<FlatLamp> = []
    pub walls: Vec<Wall> = []
}
```

The light of a picture: what falls on everything, and the lamps and walls.

## walls_of

```blood
pub fn walls_of(map: TileMap, is_solid: (i64, i64) -> bool) -> Vec<Wall>
```

The walls of everything solid in a tile map, in the places of the map. Edges that lie in one line are one
wall.

```blood
light.walls = rubra.draw2d.walls_of(map, { x, y => map.is_solid(x, y) })
```

## add_walls

```blood
pub fn add_walls(
    mut walls: Vec<Wall>,
    wide: u64,
    high: u64,
    tile: math.Vec2,
    at: math.Vec2,
    is_solid: (i64, i64) -> bool,
)
```

The same for any grid of squares, added to what is there. Outside of the grid nothing is solid.

## Softener

```blood
pub struct Softener {
}
```

Softens pictures and keeps its room, for whoever does that in every frame. The second picture of the same
size asks for no memory.

### Softener.new

```blood
pub fn Softener.new() -> Softener
```

A blur without any room yet.

### Softener.soften

```blood
pub fn Softener.soften(mut blur: Softener, mut dots: Dots, strength: f32)
```

Softens a picture as `Dots.blur` does. Light is mixed, and nothing dark comes out of dots that are not
solid. At the edges their last dots go on.

The time grows with the strength: each dot looks at `8 * strength` others along each side.

## Dots

```blood
pub struct Dots {
    pub wide: u64
    pub high: u64
    pub bytes: Vec<u8>
}
```

A picture as plain bytes: red, green, blue and how solid it is for each dot, row by row from the upper
left. The colours are not made less by how solid they are.

### Dots.blur

```blood
pub fn Dots.blur(mut dots: Dots, strength: f32)
```

Softens a picture once. `strength` is the width of the bell curve in dots, that is its standard deviation:
an edge becomes about four times that wide.

### Dots.smaller

```blood
pub fn Dots.smaller(
    dots: Dots,
    wide: u64,
    high: u64,
) -> Dots requires wide > 0 && high > 0 && wide <= dots.wide && high <= dots.high
```

A smaller copy, in which each dot has the light of all that it stands for.

### Dots.sizes

```blood
pub fn Dots.sizes(dots: Dots) -> Vec<Dots>
```

All smaller copies, each half as wide and as high as the one before, down to a single dot.

### Dots.normals

```blood
pub fn Dots.normals(dots: Dots, height: f32 = 4.0, goes_on: bool = false) -> Dots
```

Which way a surface looks at each dot when the brightness of this picture is its height, for lamps that
shine on something flat. `height` says how many dots white lies above black. With `goes_on` the picture
begins again beyond its edges, and otherwise its last dots go on.

Red is to the right, green up and blue towards the eye, each from -1 to 1 as 0 to 255.

### Dots.new

```blood
pub fn Dots.new(
    wide: u64,
    high: u64,
    colour: rubra.core.Colour = rubra.core.Colour.BLANK,
) -> Dots requires is_fine_size(wide, high)
```

A picture in one colour.

```blood
let wood = rubra.draw2d.Dots.noise(256, 256, rubra.draw2d.NoiseKind { size: 40.0 })
let id = wood.keep(mut sheet)
```

### Dots.from_bytes

```blood
pub fn Dots.from_bytes(
    move bytes: Vec<u8>,
    wide: u64,
    high: u64,
) -> Dots requires is_fine_size(wide, high) && bytes.len() == wide * high * BYTES_OF_DOT
```

A picture from bytes that something else made.

### Dots.from_file

```blood
pub fn Dots.from_file(file: [u8]) -> Dots fails { Broken }
```

A picture from a PNG, JPEG or WebP file, by how it begins.

```blood
let hero = rubra.draw2d.Dots.from_file(std.sys.Fs.read("hero.png")?)?
```

### Dots.to_png

```blood
pub fn Dots.to_png(dots: Dots) -> Vec<u8> fails { Broken }
```

The picture as a PNG file.

### Dots.keep

```blood
pub fn Dots.keep(dots: Dots, mut sheet: Sheet, look: Look = Look {}) -> ImageId
```

Gives the picture to a sheet, which hands it to the card.

### Dots.at

```blood
pub fn Dots.at(dots: Dots, x: u64, y: u64) -> rubra.core.Colour requires x < dots.wide && y < dots.high
```

The colour of a dot.

### Dots.set

```blood
pub fn Dots.set(
    mut dots: Dots,
    x: u64,
    y: u64,
    colour: rubra.core.Colour,
) requires x < dots.wide && y < dots.high
```

Gives a dot another colour.

### Dots.part

```blood
pub fn Dots.part(
    dots: Dots,
    left: u64,
    top: u64,
    wide: u64,
    high: u64,
) -> Dots requires wide > 0 && high > 0 && left + wide <= dots.wide && top + high <= dots.high
```

Cuts a part out, whose upper left corner is at `left` and `top`.

### Dots.put

```blood
pub fn Dots.put(mut dots: Dots, other: Dots, left: i64, top: i64, is_mixed: bool = false)
```

Puts another picture into this one, with its upper left corner at `left` and `top`. What reaches beyond
the edges is left out. With `is_mixed` this one is seen through it where it is not solid. Without it takes
the place of what was there.

### Dots.checks

```blood
pub fn Dots.checks(
    wide: u64,
    high: u64,
    first: rubra.core.Colour,
    second: rubra.core.Colour,
    size: u64 = 8,
) -> Dots requires is_fine_size(wide, high) && size > 0
```

Squares of two colours in turn, `size` dots along each side.

### Dots.run

```blood
pub fn Dots.run(
    wide: u64,
    high: u64,
    from: rubra.core.Colour,
    to: rubra.core.Colour,
    way: math.Vec2 = math.Vec2.Y,
) -> Dots requires is_fine_size(wide, high)
```

A colour that runs evenly in light into another one along `way`, such as `math.Vec2.Y` for down. The first
and the last dots along that way have just these colours.

### Dots.run_from_middle

```blood
pub fn Dots.run_from_middle(
    wide: u64,
    high: u64,
    inside: rubra.core.Colour,
    outside: rubra.core.Colour,
    begins_at: f32 = 0.0,
) -> Dots requires is_fine_size(wide, high) && begins_at >= 0.0 && begins_at < 1.0
```

A colour that runs evenly in light into another one from the middle to a circle that touches the nearer
edges, and stays from there on. Up to `begins_at`, a part of the way from 0 to 1, it stays the first one.

```blood
// Soft and round, such as smoke.
let white = rubra.core.Colour.WHITE
let puff = rubra.draw2d.Dots.run_from_middle(64, 64, white, rubra.core.Colour.BLANK)
```

### Dots.noise

```blood
pub fn Dots.noise(
    wide: u64,
    high: u64,
    kind: NoiseKind = NoiseKind {},
) -> Dots requires is_fine_size(wide, high) && kind.size > 0.0 && kind.layers > 0
&& kind.layers <= MOST_LAYERS
```

Clouds, hills or cells that look like chance, and are the same again for the same seed.

### Dots.to_png_with

```blood
pub fn Dots.to_png_with(
    dots: Dots,
    level: u8,
    filters: [PngFilter] = ALL_PNG_FILTERS,
) -> Vec<u8> requires level <= HARDEST_PACKING && !filters.is_empty()
```

The picture as a PNG file that is packed in another way than `to_png` does: `level` from 0, which packs
nothing, to 9, which takes longest, and with these filters.

```blood
let quick = shot.to_png_with(1, [.Above])
```

## Pattern

```blood
@derive(Copy, Eq)
pub enum Pattern {
    /// Soft hills and valleys on a grid, such as clouds.
    Perlin
    /// The same without a grid that the eye finds.
    Simplex
    /// Cells around points that lie anywhere, dark at each point and light where two cells meet. For stones,
    /// scales and water.
    Cells
}
```

Which kind of noise.

## NoiseKind

```blood
@derive(Copy)
pub struct NoiseKind {
    pub pattern: Pattern = .Perlin
    /// Dots from one hill to about the next.
    pub size: f32 = 32.0
    /// How often half as much of it is added at half the size. More of them give finer details.
    pub layers: u32 = 4
    /// Another number gives another picture, and the same one the same picture again.
    pub seed: u32 = 1
    /// Where in the endless noise the upper left corner lies, in dots. Pictures whose places lie side by side
    /// fit together.
    pub at: math.Vec2 = math.Vec2.ZERO
    /// The colour of the lowest and of the highest places. What is between them is mixed number by number,
    /// so that the picture can be read as heights.
    pub low: rubra.core.Colour = rubra.core.Colour.BLACK
    pub high: rubra.core.Colour = rubra.core.Colour.WHITE
}
```

What noise is like.

## PngFilter

```blood
@derive(Copy, Eq, Show)
pub enum PngFilter {
    Plain
    /// From the dot to the left.
    Left
    /// From the dot above.
    Above
    /// From the middle of both.
    Between
    /// From the one of the dots to the left, above, and between them that seems nearest, after Paeth.
    Nearest
}
```

How a row of a PNG file is written: as it is, or as what is different from dots that are known already.

## ALL_PNG_FILTERS

```blood
pub const ALL_PNG_FILTERS: [PngFilter; 5] = [.Plain, .Left, .Above, .Between, .Nearest]
```

All of them. For each row the one is taken that leaves the smallest numbers.

## Mask

```blood
@derive(Copy, Eq)
pub struct Mask { pub first: u64, pub end: u64 }
```

The shape of a mask: the orders from `first` up to `end` that are a part of it. Others may lie among them.

## Shown

```blood
@derive(Copy, Eq)
pub struct Shown {
    /// The place of the shape in `kept_masks`.
    pub mask: u64
    /// Whether that is what lies within the shape, or all the rest.
    pub is_inside: bool
    /// The place in `kept_shown` of the mask around this one, of which only a part is left.
    pub outer: Option<u64>
}
```

What of a sheet is seen through a mask.

## NinePatch

```blood
@derive(Copy)
pub struct NinePatch {
    pub image: ImageId
    /// Only this part of the picture, in dots, or all of it.
    pub part: Option<Area> = .None
    /// How many dots of the picture the corners are wide and high, on each side.
    pub left: f32 = 0.0
    pub top: f32 = 0.0
    pub right: f32 = 0.0
    pub bottom: f32 = 0.0
    /// How many points a dot of the picture is, for games with large dots.
    pub size: f32 = 1.0
    /// Whether edges and middle are laid side by side in place of stretched. As many whole ones as fit are
    /// taken, a little wider or narrower than they are.
    pub is_repeated: bool = false
}
```

A picture cut into nine by two lines down and two across. The corners stay as they are, the edges grow in
one direction and the middle in both.

```blood
let button = rubra.draw2d.NinePatch.new(picture, 6.0)
sheet.nine_patch(button, rubra.draw2d.Area.new(20.0, 20.0, 240.0, 48.0))
```

### NinePatch.new

```blood
pub fn NinePatch.new(image: ImageId, corner: f32) -> NinePatch
```

A patch from a whole picture whose corners are `corner` dots along both sides.

## ParticleKind

```blood
@derive(Copy)
pub struct ParticleKind {
    /// Seconds until it is gone.
    pub life: [f32; 2] = [0.5, 1.0]
    /// The way that they fly at first, of any length.
    pub way: math.Vec2 = math.Vec2.NEG_Y
    /// How far they fly off that way to both sides, in radians. 0 is a jet, and `std.f32.PI` is every way.
    pub spread: f32 = 0.5
    /// Points per second at the beginning.
    pub speed: [f32; 2] = [40.0, 120.0]
    /// Points along each side at the beginning.
    pub size: [f32; 2] = [3.0, 6.0]
    /// How many times that large it is at its end: 0 for a spark that shrinks away, and 4 for smoke.
    pub grows_to: f32 = 1.0
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
    /// Its colour at the end, or nothing when it is to keep its colour and vanish slowly.
    pub fades_to: Option<rubra.core.Colour> = .None
    /// How much the air holds it back. With 1 a third of its speed is left after a second, and with 0 all.
    pub drag: f32 = 0.0
    /// What is added to its speed in each second. Smoke rises, so there it points up.
    pub gravity: math.Vec2 = math.Vec2 { x: 0.0, y: 600.0 }
    /// How much of its speed is left after it bounces. 0 sticks where it lands.
    pub bounce: f32 = 0.4
    /// Seconds of its way that it is drawn long, along that way. 0 leaves it as it is.
    pub stretch: f32 = 0.0
    /// Radians by which it is turned at the beginning, and by which it goes on turning in each second.
    pub turn: [f32; 2] = [0.0, 0.0]
    pub spin: [f32; 2] = [0.0, 0.0]
}
```

What particles are like. Of two numbers the first is the least and the second the most, and chance picks
one between them for each particle.

`drag`, `gravity`, `bounce` and `stretch` hold for all particles that fly. The rest is settled when one
begins, so a game may change it between two bursts: `sparks.kind.way = wall.normal`.

## Particle

```blood
@derive(Copy)
pub struct Particle {
    pub place: math.Vec2
    /// Points per second along each axis.
    pub speed: math.Vec2
    /// Seconds since it began. Below 0 it begins within the next step, and is not seen yet.
    pub age: f32
    /// Seconds from its beginning to its end.
    pub life: f32
    pub size: f32
    pub end_size: f32
    /// Radians by which it was turned at the beginning, and more in each second.
    pub turn: f32
    pub spin: f32
    /// Amounts of light at the beginning and at the end, and how solid it is.
    pub light: math.Vec4
    pub end_light: math.Vec4
}
```

One that flies. Whoever wants to hang a light or a sound on it finds here where it is.

## Obstacle

```blood
@derive(Copy)
pub struct Obstacle {
    /// Where the particle meets it.
    pub place: math.Vec2
    /// Straight away from it, of any length.
    pub normal: math.Vec2
}
```

What is in the way of a particle.

## Particles

```blood
pub struct Particles {
    pub kind: ParticleKind
}
```

Particles of one kind, with room for so many and never more.

```blood
let sparks = rubra.draw2d.Particles.new(500, rubra.draw2d.ParticleKind { stretch: 0.02 })
sparks.burst(place, 40)
// In every frame:
sparks.step(clock.seconds)
sheet.mixing = .Added
sheet.particles(sparks)
```

### Particles.new

```blood
pub fn Particles.new(most: u64, kind: ParticleKind = ParticleKind {}, seed: u64 = 1) -> Particles
```

Room for `most` particles. The same seed gives the same particles again.

### Particles.burst

```blood
pub fn Particles.burst(mut particles: Particles, at: math.Vec2, count: u64)
```

Lets `count` particles begin at a place, all at once. Those that find no room are left out.

### Particles.stream

```blood
pub fn Particles.stream(
    mut particles: Particles,
    mut stream: Stream,
    at: math.Vec2,
    seconds: f32,
) requires stream.per_second >= 0.0 && stream.per_second < std.f32.INFINITY
```

Lets a stream flow for the seconds of a step, while it moves from where it was to `at`. Call it before
`step`, with the same seconds. The particles come evenly in time and along the way, at any frame rate.

```blood
smoke.stream(mut chimney, place, clock.seconds)

```
When its source is set somewhere else, begin with a new `Stream`, or there are particles all the way.

### Particles.step

```blood
pub fn Particles.step(
    mut particles: Particles,
    seconds: f32,
) requires particles.kind.drag >= 0.0 && particles.kind.bounce >= 0.0 && particles.kind.bounce <= 1.0
```

Moves all particles on by the seconds of a step, and takes out those that are at their end. They fly
through everything. Where they are depends on the time that passed, and not on how many steps it took.

### Particles.step_against

```blood
pub fn Particles.step_against(
    mut particles: Particles,
    seconds: f32,
    obstacle: (math.Vec2, math.Vec2) -> Option<Obstacle>,
) requires particles.kind.drag >= 0.0 && particles.kind.bounce >= 0.0 && particles.kind.bounce <= 1.0
```

The same in a world that they bounce off. `obstacle` is asked with where a particle is and where it wants
to be, and answers with what is in the way, or nothing. Tiles answer that with `TileMap.between`.

```blood
sparks.step_against(clock.seconds) { from, to => map.between(from, to) }
```

### Particles.all

```blood
pub fn Particles.all(particles: Particles) -> [Particle] from { particles }
```

All that fly, in no order that means anything.

### Particles.clear

```blood
pub fn Particles.clear(mut particles: Particles)
```

Takes them all out at once.

## Stream

```blood
@derive(Copy)
pub struct Stream {
    /// How many begin in a second. It may change at any time, and 0 turns it off.
    pub per_second: f32
}
```

Something that gives off particles all the time, such as a chimney. Each has one of its own, and they may
share their particles.

### Stream.new

```blood
pub fn Stream.new(per_second: f32) -> Stream requires per_second >= 0.0 && per_second < std.f32.INFINITY
```

A stream that lets so many particles begin in a second.

## Parts

```blood
pub struct Parts {
    pub image: ImageId
    /// Where each of them lies, in dots of the picture.
    pub areas: Vec<Area>
}
```

Small pictures that lie in one large one, by number.

## grid

```blood
pub fn grid(
    wide: u64,
    high: u64,
    area_wide: u64,
    area_high: u64,
    edge: u64 = 0,
    apart: u64 = 0,
) -> Vec<Area> requires area_wide > 0 && area_high > 0
```

Cuts a picture of so many dots into equal areas, row by row from the upper left. `edge` is how many dots
are around all of them, and `apart` how many are between two. What does not fit whole is left out.

```blood
let parts = sheet.keep_parts(picture, rubra.draw2d.grid(picture.wide, picture.high, 16, 16))
```

## PathStep

```blood
@derive(Copy)
pub enum PathStep {
    /// Goes there without drawing. A new outline begins.
    Move(math.Vec2)
    Line(math.Vec2)
    /// A curve that is pulled towards one place: that place, and where it ends.
    Bend(math.Vec2, math.Vec2)
    /// A curve that leaves towards one place and arrives from another: both, and where it ends.
    Curve(math.Vec2, math.Vec2, math.Vec2)
    /// Goes back straight to where this outline began.
    Close
}
```

A piece of an outline, which goes on from where the last one ended.

## Path

```blood
pub struct Path { pub steps: Vec<PathStep> = [] }
```

Outlines, one after the other. Places are in points with y down, as on a `Sheet`.

### Path.new

```blood
pub fn Path.new() -> Path
```

An outline without anything in it yet.

### Path.move_to

```blood
pub fn Path.move_to(mut path: Path, place: math.Vec2)
```

Begins an outline at this place.

### Path.line_to

```blood
pub fn Path.line_to(mut path: Path, place: math.Vec2)
```

Goes straight to this place.

### Path.bend_to

```blood
pub fn Path.bend_to(mut path: Path, pull: math.Vec2, place: math.Vec2)
```

Goes to `place` in a curve that is pulled towards `pull`.

### Path.curve_to

```blood
pub fn Path.curve_to(mut path: Path, out: math.Vec2, back: math.Vec2, place: math.Vec2)
```

Goes to `place` in a curve that leaves towards `out` and arrives from `back`.

### Path.close

```blood
pub fn Path.close(mut path: Path)
```

Goes back straight to where this outline began, which closes it.

### Path.arc

```blood
pub fn Path.arc(
    mut path: Path,
    middle: math.Vec2,
    radii: math.Vec2,
    from: f32,
    by: f32,
    turn: f32 = 0.0,
)
```

Goes along an ellipse with this middle, and with radii along its own x and y. It begins at the angle
`from` and goes on by `by`, with the clock when that is above 0. The ellipse as a whole is turned by
`turn`. When an outline has been begun, a straight line leads to the beginning of the arc.

### Path.arc_to

```blood
pub fn Path.arc_to(
    mut path: Path,
    radii: math.Vec2,
    turn: f32,
    around: Around,
    place: math.Vec2,
)
```

Goes from where it is to `place` along an ellipse of this size, which is turned by `turn`. There are up to
four such ways, and `around` says which. An ellipse that is too small to reach `place` is made as large as
it needs to be. This is the arc of SVG.

### Path.smooth

```blood
pub fn Path.smooth(mut path: Path, places: [math.Vec2], is_closed: bool = false)
```

A smooth curve that goes through all of these places, one after the other. It goes on from where the path
is when an outline has been begun. A closed one comes back to its first place as smoothly.

### Path.end

```blood
pub fn Path.end(path: Path) -> Option<math.Vec2>
```

Where the path is, or nothing before its first step.

### Path.is_open

```blood
pub fn Path.is_open(path: Path) -> bool
```

Whether an outline has been begun and not closed, so that a line would go on from it.

### Path.bounds

```blood
pub fn Path.bounds(path: Path) -> Option<Area>
```

The smallest rectangle that has all of the path in it, or nothing for a path without lines. Pulls of
curves count only as far as the curve itself goes. Steps with a number that is none are left out.

### Path.cover_into

```blood
pub fn Path.cover_into(
    path: Path,
    affine: Affine,
    rule: Inside,
    wide: u64,
    high: u64,
    mut into: Vec<u8>,
    mut room: PathRoom,
)
```

Works out for each dot of a small picture how much of it the path covers: 0 for nothing, and 255 for all
of it. The picture has `wide` times `high` dots, row after row, and `into` holds only these afterwards.
The path is seen through `affine`, which can move it by parts of a dot. Where outlines lie over each other
nothing counts twice.

### Path.fill_into

```blood
pub fn Path.fill_into(
    path: Path,
    affine: Affine,
    how: Filling,
    mut pieces: Pieces,
    mut room: PathRoom,
) requires how.dots > 0.0
```

Adds the triangles that fill a path to `pieces`. The path is seen through `affine`, and all outlines count
as closed. No two triangles lie over each other, so that it can be seen through evenly.

The cover is right for the place and the size it was made for. After moving by whole dots it still is.
After anything else the path should be filled again, or its edges get a little softer.

### Path.lines_into

```blood
pub fn Path.lines_into(path: Path, affine: Affine, loose: f32, mut lines: Lines)
```

Puts the outlines of a path into `lines`, in place of what was there. Nothing is further from its curve
than `loose`, measured after `affine`. Steps with a number that is none are left out, and what lies
further out than a million is pulled in to there.

### Path.through

```blood
pub fn Path.through(path: Path, affine: Affine) -> Path
```

The path after `affine`: moved, turned, resized or slanted.

### Path.add

```blood
pub fn Path.add(mut path: Path, other: Path, affine: Affine = Affine.SAME)
```

Adds all outlines of another path, moved, turned, resized or slanted.

### Path.clear

```blood
pub fn Path.clear(mut path: Path)
```

Forgets all outlines, and keeps the memory for the next ones.

### Path.circle

```blood
pub fn Path.circle(mut path: Path, middle: math.Vec2, radius: f32)
```

Adds a circle.

### Path.ellipse

```blood
pub fn Path.ellipse(mut path: Path, middle: math.Vec2, radii: math.Vec2, turn: f32 = 0.0)
```

Adds an ellipse with radii along its own x and y, which is turned as a whole by `turn`.

### Path.rectangle

```blood
pub fn Path.rectangle(mut path: Path, area: Area, corners: RoundCorners = RoundCorners {})
```

Adds a rectangle, with round corners if asked for. Corners that are too round to fit beside each other all
become smaller by the same part.

### Path.polygon

```blood
pub fn Path.polygon(mut path: Path, places: [math.Vec2])
```

Adds a closed outline with these corners.

### Path.regular

```blood
pub fn Path.regular(mut path: Path, middle: math.Vec2, radius: f32, sides: u32, turn: f32 = 0.0)
```

Adds a polygon whose `sides` are all as long as each other. Its corners lie on the circle. One of them
points up, unless it is turned.

### Path.star

```blood
pub fn Path.star(mut path: Path, middle: math.Vec2, outer: f32, inner: f32, points: u32, turn: f32 = 0.0)
```

Adds a star. Its points lie on the outer circle, and the corners between them on the inner one. One point
is up, unless it is turned.

### Path.slice

```blood
pub fn Path.slice(mut path: Path, middle: math.Vec2, radius: f32, from: f32, by: f32)
```

Adds a slice of a cake: from the middle to the circle at the angle `from`, along it by `by`, and back.

### Path.ring

```blood
pub fn Path.ring(
    mut path: Path,
    middle: math.Vec2,
    inner: f32,
    outer: f32,
    from: f32 = 0.0,
    by: f32 = std.f32.TAU,
)
```

Adds a ring, or the part of one from the angle `from` on by `by`. What is inside `inner` stays empty.

### Path.outline_into

```blood
pub fn Path.outline_into(path: Path, pen: Pen, dots: f32, mut into: Path, mut room: PathRoom)
```

Puts what a pen leaves along a path into `into`, in place of what was there. It is to be filled by
`Inside.NotZero`. Curves are followed as closely as a picture with so many `dots` in a point needs.

### Path.trace_into

```blood
pub fn Path.trace_into(
    path: Path,
    affine: Affine,
    pen: Pen,
    how: Filling,
    mut pieces: Pieces,
    mut room: PathRoom,
) requires how.dots > 0.0
```

Adds the triangles for a pen that goes along a path. The path and the width of the pen are seen through
`affine`. The rule in `how` does not count.

### Path.holds

```blood
pub fn Path.holds(
    path: Path,
    affine: Affine,
    rule: Inside,
    place: math.Vec2,
    mut room: PathRoom,
    loose: f32 = LOOSE,
) -> bool
```

Whether a place lies in what a path fills, such as a click on a badge with a hole in it. The path is seen
through `affine`, and a curve counts as passing where it does to `loose`.

## Pieces

```blood
pub struct Pieces {
    pub places: Vec<math.Vec2> = []
    pub covers: Vec<f32> = []
    pub triangles: Vec<u32> = []
}
```

Triangles that fill something. At each corner is how much of a dot is covered there: 1 inside, and 0
along the outer side of the soft edge, which is one dot wide.

### Pieces.clear

```blood
pub fn Pieces.clear(mut pieces: Pieces)
```

Forgets all triangles, and keeps the memory for the next ones.

## Around

```blood
@derive(Copy, Eq)
pub enum Around {
    ShortWithClock
    ShortAgainstClock
    LongWithClock
    LongAgainstClock
}
```

Which way an arc takes from one place to another. A long one goes at least half around its ellipse.

## Inside

```blood
@derive(Copy, Eq)
pub enum Inside {
    /// Whatever the outlines go around. An outline that goes the other way around cuts a hole into one around
    /// it.
    NotZero
    /// Whatever they go around once, three times, and so on. An outline within another is always a hole.
    EvenOdd
}
```

What counts as inside of a path.

## PathRoom

```blood
pub struct PathRoom {
}
```

Room to work in for whatever fills paths. Keep one and use it again and again: no memory is asked for once
it has seen the largest path.

### PathRoom.new

```blood
pub fn PathRoom.new() -> PathRoom
```

Nothing in it yet.

## Filling

```blood
@derive(Copy)
pub struct Filling {
    pub rule: Inside = .NotZero
    /// How many dots of the screen a point is wide: 2 on most displays of today, times how much a camera
    /// enlarges. The soft edge is one such dot wide.
    pub dots: f32 = 1.0
    /// How many dots a line may be beside the curve it stands for.
    pub loose: f32 = LOOSE
    /// The part that is seen, in points. Nothing is made for what lies outside of it.
    pub seen: Option<Area> = .None
}
```

How a path is filled.

## LOOSE

```blood
pub const LOOSE: f32 = 0.02
```

A line may be so much of a dot beside its curve, unless a game asks for something else. At a fiftieth no
dot along an edge changes by more than 7 of 255.

## Lines

```blood
pub struct Lines {
    pub places: Vec<math.Vec2> = []
    /// For each place whether the path has a step that ends there. The others only follow a curve.
    pub is_corner: Vec<bool> = []
    pub outlines: Vec<LineStretch> = []
}
```

Outlines that are made of straight lines only.

### Lines.new

```blood
pub fn Lines.new() -> Lines
```

No lines yet.

### Lines.clear

```blood
pub fn Lines.clear(mut lines: Lines)
```

Forgets all lines, and keeps the memory for the next ones.

## LineStretch

```blood
@derive(Copy, Eq)
pub struct LineStretch {
    pub from: u64
    pub to: u64
    /// Whether it goes on from its last place to its first.
    pub is_closed: bool
}
```

The places of one outline: from `from` up to and without `to`.

## RoundCorners

```blood
@derive(Copy, Eq)
pub struct RoundCorners {
    pub upper_left: f32 = 0.0
    pub upper_right: f32 = 0.0
    pub lower_right: f32 = 0.0
    pub lower_left: f32 = 0.0
}
```

How round each corner of a rectangle is. The numbers are the radii.

### RoundCorners.all

```blood
pub fn RoundCorners.all(radius: f32) -> RoundCorners
```

All four corners are as round as each other.

## LineEnds

```blood
@derive(Copy, Eq)
pub enum LineEnds {
    /// Right where the path ends.
    Flat
    /// With half of a circle around where the path ends.
    Round
    /// Half of the width further.
    Square
}
```

How a line begins and ends, and each dash of it.

## LineCorners

```blood
@derive(Copy, Eq)
pub enum LineCorners {
    /// Its sides go on until they meet.
    Pointed
    /// Along a circle.
    Round
    /// Straight from one side to the other.
    Cut
}
```

What a line looks like where it turns at once.

## Pen

```blood
pub struct Pen {
    /// In points. Lines thinner than a dot get lighter.
    pub wide: f32 = 1.0
    pub ends: LineEnds = .Flat
    pub corners: LineCorners = .Pointed
    /// A corner whose point would be more than so many times as long as the line is wide gets cut.
    pub point_limit: f32 = 4.0
    /// How long the dashes and the gaps are by turns, beginning with a dash. A dash of 0 with round ends is a
    /// dot. Without any, and with a number that makes no sense, the line is whole.
    pub dashes: Vec<f32> = []
    /// How far into the dashes the line begins. When it grows, they walk back towards the beginning.
    pub dash_start: f32 = 0.0
}
```

What a path is drawn with.

## Way

```blood
pub struct Way {
}
```

A path that is measured, for whatever goes along it: a train, an enemy, letters on an arc. Asking it for a
place needs no memory.

### Way.along

```blood
pub fn Way.along(path: Path, loose: f32 = LOOSE) -> Way
```

Measures a path. Its curves become lines that are nowhere further off than `loose`. When a path has
several outlines, the way jumps from the end of each to the beginning of the next.

### Way.length

```blood
pub fn Way.length(way: Way) -> f32
```

How long the whole path is.

### Way.at

```blood
pub fn Way.at(way: Way, far: f32) -> Option<OnWay>
```

The place and the direction after going so far. Before the beginning it is the beginning, and after the
end the end. There is none on a path without lines.

## OnWay

```blood
@derive(Copy, Eq)
pub struct OnWay {
    pub place: math.Vec2
    /// Where the path goes on to, with a length of 1.
    pub direction: math.Vec2
}
```

A place on a path.

## VALUES_AT

```blood
pub const VALUES_AT: u64 = 2
```

Where a shader of the game expects `Sheet.values`.

## ORDER_AT

```blood
pub const ORDER_AT: u64 = 3
```

Where it expects `More.numbers_for_shader`.

## NUMBERS_AT

```blood
pub const NUMBERS_AT: u64 = 4
```

Where it expects `Sheet.kept_numbers`.

## BEHIND_SAMPLER_AT

```blood
pub const BEHIND_SAMPLER_AT: u64 = 7
```

The way to look into the picture behind.

## BEHIND_AT

```blood
pub const BEHIND_AT: u64 = 18
```

The picture behind.

## DEPTH_BELOW_AT

```blood
pub const DEPTH_BELOW_AT: u64 = 19
```

How far away everything in the 3D picture below is.

## MASK_AT

```blood
pub const MASK_AT: u64 = 20
```

How much of each dot the mask of an order lets through.

## DEPTH_IN_PICTURE_AT

```blood
pub const DEPTH_IN_PICTURE_AT: u64 = 21
```

How far away everything in the thing's own picture is.

## NUMBERS_OF_VALUES

```blood
pub const NUMBERS_OF_VALUES: u64 = 16
```

`values` in the shader of a game has so many numbers.

## ShaderId

```blood
@derive(Copy, Eq, Hash)
pub struct ShaderId { index: u32 }
```

A shader of the game's own, which was given to a sheet with `keep_shader`.

## KeptShader

```blood
pub struct KeptShader {
    pub source: str
    /// Whether it looks at the picture behind, and at the depth of the 3D picture below.
    pub looks_behind: bool
    pub needs_depth: bool
    /// Two with the same number are the same.
    pub mark: u64
}
```

A shader of the game's own, as text that is put into the one of Rubra.

## More

```blood
@derive(Copy, Eq)
pub struct More {
    /// The place of its shader in `kept_shaders`, and of the values of that in `kept_values`.
    pub shader: Option<u64> = .None
    pub values: u64 = 0
    /// What leads from the number of a corner to that of its four numbers in `kept_numbers`.
    pub to_numbers: i64 = 0
    /// Orders with the same number see the same picture behind them. Those with 0 do not look.
    pub look: u32 = 0
    /// The place in `kept_shown` of the mask that it is seen through.
    pub shown: Option<u64> = .None
    /// The place in `kept_masks` of the mask that it gives its shape. Then it is no part of the picture.
    pub shape: Option<u64> = .None
    /// The place in `kept_effects`. Such an order has no triangles.
    pub effect: Option<u64> = .None
}
```

What an order has besides its triangles: a shader of the game, a mask, or an effect in their place.

### More.numbers_for_shader

```blood
pub fn More.numbers_for_shader(more: More, below: [f32; 4], inside: [f32; 4]) -> [f32; 8]
```

The numbers of `Order` in the shader of a game. `below` and `inside` are the lenses of the 3D picture
below and of the target that the thing shows, as `Below.lens` has them.

## GLOBALS_AT

```blood
pub const GLOBALS_AT: u64 = 0
```

Where the shader expects `Sheet.globals`.

## CORNERS_AT

```blood
pub const CORNERS_AT: u64 = 1
```

Where it expects `Sheet.kept_corners`.

## SAMPLER_AT

```blood
pub const SAMPLER_AT: u64 = 6
```

The way to look into the picture of an order.

## IMAGE_AT

```blood
pub const IMAGE_AT: u64 = 17
```

The picture of an order.

## sheet_shader

```blood
pub fn sheet_shader(
    piece: str = "",
    is_masked: bool = false,
    is_shape: bool = false,
    is_plain: bool = false,
) -> str
```

The shader for everything on a sheet: `see` and `paint`. What comes out is light that is made less by how
solid it is. `piece` is a shader of the game, or nothing. It `is_masked` when it only paints where a mask
says, and `is_shape` when it paints that mask. `is_plain` is for a sheet of which `Sheet.is_plain` says
so.

## Mixing

```blood
@derive(Copy, Eq, Hash)
pub enum Mixing {
    /// As much of it is seen as it is solid.
    Over
    /// Its light is added, as with sparks and glows.
    Added
    /// What is below is seen through it as through coloured glass, so white changes nothing.
    Multiplied
    /// Makes brighter, but never brighter than white.
    Screened
    /// Its light is taken away.
    Subtracted
    /// As `Over`, for colours that are made less by how solid they are already. So something can shine and
    /// hide at once, such as fire with smoke: a colour that is not solid at all is only added.
    Prepared
}
```

How a colour is mixed with what is below it.

## CornerOnCard

```blood
@derive(Copy)
pub struct CornerOnCard {
    /// The place on the sheet in points, and the place in the picture from 0 to 1.
    pub place_and_uv: simd<f32, 4>
    /// Light, made less by how solid it is.
    pub light: simd<f32, 4>
    /// The place in the box from its middle, and half of the size of that. Without a box half is 0.
    pub in_box: simd<f32, 4>
    /// How round the box is, how thick its edge is, and how much of a dot is covered.
    pub shape: simd<f32, 4>
}
```

A corner as the card gets it, in four registers of four numbers. They are written at once, which takes a
tenth of the time that sixteen numbers one after the other do.

## Order

```blood
@derive(Copy, Eq)
pub struct Order {
    /// The first of its corners in `Sheet.kept_triangles`, and how many it has.
    pub first: u64
    pub count: u64
    /// The picture that they look into, or none.
    pub image: Option<ImageId>
    pub mixing: Mixing
    /// Nothing is drawn outside of this, in dots.
    pub cut: Option<Area>
    /// A shader of the game, a mask, or an effect in the place of triangles.
    pub more: More = More {}
}
```

Triangles that are drawn at once, as they look into the same picture and are mixed in the same way.

## SpriteFrame

```blood
@derive(Copy)
pub struct SpriteFrame {
    /// The part of the picture, in dots.
    pub part: Area
    /// The point that lies at the place where the figure is drawn, such as between its feet: in dots from the
    /// upper left corner of the part. The figure is turned and mirrored around it.
    pub stands: math.Vec2 = math.Vec2.ZERO
    /// How long it is shown, unless a movement says something else.
    pub seconds: f32 = 0.1
}
```

One picture of a figure.

## Goes

```blood
@derive(Copy, Eq)
pub enum Goes {
    /// It stays at its last picture, such as falling down.
    Once
    /// It begins again, such as walking.
    Again
    /// It goes back and forth, such as breathing. The first and the last picture are shown once each time.
    ToAndFro
}
```

How a movement goes on at its end.

## ShownFrame

```blood
@derive(Copy)
pub struct ShownFrame {
    /// Its number in `Sprites.frames`.
    pub frame: u64
    /// Seconds in place of those of the frame.
    pub seconds: Option<f32> = .None
    /// What the game is told when this picture appears, such as the sound of a step.
    pub event: Option<u64> = .None
}
```

A picture within a movement.

## Movement

```blood
pub struct Movement {
    pub name: str = ""
    pub shown: Vec<ShownFrame>
    pub goes: Goes = .Again
    pub is_mirrored: bool = false
    pub is_upside_down: bool = false
}
```

Pictures in an order, such as walking or jumping.

### Movement.new

```blood
pub fn Movement.new(name: str, first: u64, count: u64, goes: Goes = .Again) -> Movement requires count > 0
```

A movement of `count` pictures that follow each other, from number `first` on.

## Sprites

```blood
pub struct Sprites {
    pub image: ImageId
    pub frames: Vec<SpriteFrame>
    pub movements: Vec<Movement>
}
```

All pictures and movements of a kind of figure. Many figures share it, each with its own `Player`.

### Sprites.new

```blood
pub fn Sprites.new(
    parts: Parts,
    stands: math.Vec2 = math.Vec2 { x: 0.5, y: 1.0 },
    seconds: f32 = 0.1,
) -> Sprites
```

A figure whose pictures lie in `parts`. Each stands on the point `stands` of itself, from 0 to 1 from the
upper left, which is the middle of its lower edge if nothing else is said.

```blood
let parts = sheet.keep_parts(dots, rubra.draw2d.grid(dots.wide, dots.high, 32, 32))
let hero = rubra.draw2d.Sprites.new(parts)
let running = hero.add(rubra.draw2d.Movement.new("run", 4, 8))
let player = rubra.draw2d.Player.new()
// In every frame:
player.play(hero, running)
player.advance(hero, clock.seconds)
sheet.sprite(hero, player, place)
```

### Sprites.add

```blood
pub fn Sprites.add(mut sprites: Sprites, move movement: Movement) -> u64 requires !movement.shown.is_empty()
```

Adds a movement and returns its number.

### Sprites.find

```blood
pub fn Sprites.find(sprites: Sprites, name: str) -> Option<u64>
```

The number of a movement with this name.

### Sprites.seconds_of

```blood
pub fn Sprites.seconds_of(sprites: Sprites, movement: u64) -> f32
```

Seconds from the beginning of a movement to its end, or until it begins again.

## Player

```blood
@derive(Copy)
pub struct Player {
    /// How fast time goes for it. Below 0 movements go backwards.
    pub speed: f32
    pub is_paused: bool
}
```

How far one figure is in its movement.

### Player.new

```blood
pub fn Player.new(speed: f32 = 1.0) -> Player
```

A player at the beginning of movement number 0.

### Player.play

```blood
pub fn Player.play(
    mut player: Player,
    sprites: Sprites,
    movement: u64,
    is_anew: bool = false,
) requires movement < sprites.movements.len()
```

Goes over to a movement. The one that plays already goes on or stays at its end, so this may be called in
every frame, unless `is_anew` says that it is to begin again. Backwards it begins at its end.

### Player.advance

```blood
pub fn Player.advance(mut player: Player, sprites: Sprites, seconds: f32)
```

Lets seconds go by.

### Player.advance_telling

```blood
pub fn Player.advance_telling(mut player: Player, sprites: Sprites, seconds: f32, tell: u64 -> ())
```

The same, and tells the event of each picture that appeared meanwhile, in their order. Each is told just
once, also when a frame of the game takes longer than many pictures.

```blood
player.advance_telling(hero, clock.seconds) { event =>
    if event == FOOT_DOWN { sounds.play(step) }
}
```

### Player.playing

```blood
pub fn Player.playing(player: Player) -> u64
```

The movement that plays.

### Player.frame

```blood
pub fn Player.frame(player: Player, sprites: Sprites) -> u64
```

The number of the picture that is shown now.

### Player.is_over

```blood
pub fn Player.is_over(player: Player) -> bool
```

Whether a movement that runs once has come to its end.

### Player.rounds

```blood
pub fn Player.rounds(player: Player) -> u64
```

How many times it has begun again.

### Player.seconds

```blood
pub fn Player.seconds(player: Player, sprites: Sprites) -> f32
```

How many seconds into this round it is.

### Player.call

```blood
pub fn Player.call(mut player: Player, sprites: Sprites, rules: [Rule], number: u64) -> bool
```

Tells a figure that something happened. The first of the rules that holds is followed, and the answer is
whether there was one.

```blood
let rules: Vec<rubra.draw2d.Rule> = [
    rubra.draw2d.Rule { to: jumping, when: .Called(JUMP) }
    rubra.draw2d.Rule { from: .Some(jumping), to: standing, when: .Over }
]
player.call(hero, rules, JUMP)
```

### Player.advance_by_rules

```blood
pub fn Player.advance_by_rules(
    mut player: Player,
    sprites: Sprites,
    rules: [Rule],
    seconds: f32,
    tell: u64 -> (),
)
```

Lets seconds go by as `advance_telling` does, and follows the rules for the end of a movement. The time
that is left then belongs to the next one, so that the same is seen at any frame rate.

## Stance

```blood
@derive(Copy)
pub struct Stance {
    /// How many points a dot of the picture is, across and down.
    pub size: math.Vec2 = math.Vec2.ONE
    /// Radians by which it is turned with the clock.
    pub turn: f32 = 0.0
    pub is_mirrored: bool = false
    pub is_upside_down: bool = false
    /// The colour of the light that falls on it. White leaves it as it is.
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
}
```

How a figure is drawn.

## When

```blood
@derive(Copy, Eq)
pub enum When {
    /// When the game calls this number with `Player.call`, such as a jump.
    Called(u64)
    /// When a movement that runs once has come to its end.
    Over
}
```

When a rule holds.

## Rule

```blood
@derive(Copy)
pub struct Rule {
    /// The movement that it holds for, or every one but `to`.
    pub from: Option<u64> = .None
    pub to: u64
    pub when: When
    /// Whether the new movement begins where the old one was, such as walking on with something in the hand.
    pub goes_on: bool = false
}
```

From which movement to which one, and when.

## Needs

```blood
@derive(Copy, Eq)
pub struct Needs {
    /// How far away the 3D picture below is.
    pub depth: bool = false
    /// How often something looks at the picture behind it.
    pub looks: u32 = 0
    pub effects: bool = false
    pub masks: bool = false
}
```

What a sheet asks for besides one simple pass over everything.

## Stretch

```blood
@derive(Copy, Eq)
pub struct Stretch {
    /// Effects over all that is there by then: the first of `kept_effects`, and the one after the last.
    pub effects: (u64, u64)
    /// The first order, and the one after the last. Parts of masks may lie among them, which are skipped.
    pub first: u64
    pub end: u64
    /// Whether something in it looks at the picture behind it.
    pub looks: bool
    /// Whether something in it, or one of the effects before it, wants the depth of the 3D picture below.
    pub needs_depth: bool
    /// Whether nothing comes after it, and whether effects do.
    pub is_last: bool
    pub is_before_effects: bool
}
```

Orders that are drawn in one go, and what has to happen before them.

### Stretch.has_effects

```blood
pub fn Stretch.has_effects(stretch: Stretch) -> bool
```

Whether effects come before the orders.

### Stretch.is_empty

```blood
pub fn Stretch.is_empty(stretch: Stretch) -> bool
```

Whether there is nothing to draw in it.

## TargetKind

```blood
@derive(Copy, Eq, Hash)
pub struct TargetKind {
    /// Whether light may go beyond white in it, for effects that come later. It takes twice the room.
    pub is_bright: bool = false
    /// Whether a shader can ask how far away everything in it is.
    pub has_depth: bool = false
    /// Whether smaller copies are made each time, so that it does not flicker when it is shown small.
    pub has_sizes: bool = false
}
```

What a target can have besides so many dots.

## Target

```blood
@derive(Copy, Eq, Hash)
pub struct Target {
    pub wide: u64
    pub high: u64
    pub kind: TargetKind
    /// Which of all targets of a card it is.
    pub number: u64
}
```

A picture that is drawn into. The window or the card gives them out with `target`, and draws into them
with `paint_into`, `paint_sheet_into` and `paint_both_into`. It lasts until `drop_target`.

```blood
let map = window.target(200, 200)?
let on_sheet = window.sheet.keep_target(map)
while window.next_frame() {
    window.paint_into(map, seen_from_above)?
    window.sheet.picture(on_sheet, rubra.draw2d.Area.new(20.0, 20.0, 200.0, 200.0))
    window.show()
}
```

## Tile

```blood
@derive(Copy, Eq)
pub struct Tile {
    /// The number of its picture in `TileSet.parts`.
    pub number: u16
    /// Quarters of a turn with the clock.
    pub quarters: u8 = 0
    /// Whether left and right are swapped, before it is turned. Upside down is this and two quarters.
    pub is_mirrored: bool = false
}
```

What lies at a place of a map.

### Tile.NONE

```blood
pub const Tile.NONE: Tile = Tile { number: NO_TILE }
```

Nothing.

## TileSet

```blood
pub struct TileSet {
    pub parts: Parts
}
```

The pictures of tiles, by number.

### TileSet.new

```blood
pub fn TileSet.new(move parts: Parts) -> TileSet requires parts.areas.len() < NO_TILE.to_u64()
```

The pictures that lie in `parts`. Those of `Sheet.keep_parts` never show a seam between two tiles.

### TileSet.animate

```blood
pub fn TileSet.animate(
    mut set: TileSet,
    number: u16,
    numbers: [u16],
    seconds: f32,
) requires number.to_u64() < set.moves.len() && !numbers.is_empty() && seconds > 0.0
```

Lets every tile with this number show other ones in turn, each for so many seconds, such as water. All of
them move at the same time.

### TileSet.shown

```blood
pub fn TileSet.shown(
    set: TileSet,
    number: u16,
    seconds: f32,
) -> u16 requires number.to_u64() < set.moves.len()
```

The number of the picture that a tile shows after so many seconds.

## TileMap

```blood
pub struct TileMap {
    /// How many tiles it has along both sides.
    pub wide: u64
    pub high: u64
    /// How large a tile is in the world, in points.
    pub tile: math.Vec2
    /// Where its upper left corner lies in the world.
    pub at: math.Vec2
    /// Whether everything beyond its edges is solid, so that nobody falls out.
    pub is_solid_outside: bool
}
```

A map: tiles in one or more layers, and which places are solid.

```blood
let map = rubra.draw2d.TileMap.new(200, 40, math.Vec2.splat(16.0))
map.put(3, 12, rubra.draw2d.Tile { number: 7 })
map.make_solid([7, 8, 9])
// In every frame:
sheet.tiles(map, set)
```

### TileMap.new

```blood
pub fn TileMap.new(
    wide: u64,
    high: u64,
    tile: math.Vec2,
    layers: u64 = 1,
) -> TileMap requires wide > 0 && high > 0 && layers > 0 && tile.x > 0.0 && tile.y > 0.0
```

An empty map without anything solid. Layer 0 is the one furthest behind.

### TileMap.put

```blood
pub fn TileMap.put(
    mut map: TileMap,
    x: u64,
    y: u64,
    tile: Tile,
    layer: u64 = 0,
) requires x < map.wide && y < map.high && layer < map.layers.len()
```

Lays a tile somewhere, or takes it away with `Tile.NONE`. Whether the place is solid stays as it was.

### TileMap.tile_at

```blood
pub fn TileMap.tile_at(
    map: TileMap,
    x: i64,
    y: i64,
    layer: u64 = 0,
) -> Tile requires layer < map.layers.len()
```

The tile at a place of the map, which is `Tile.NONE` where there is none and outside.

### TileMap.set_solid

```blood
pub fn TileMap.set_solid(
    mut map: TileMap,
    x: u64,
    y: u64,
    is_solid: bool,
) requires x < map.wide && y < map.high
```

Says whether nothing gets through a place, whatever lies there.

### TileMap.make_solid

```blood
pub fn TileMap.make_solid(
    mut map: TileMap,
    numbers: [u16],
    layer: u64 = 0,
) requires layer < map.layers.len()
```

Makes every place solid where a tile with one of these numbers lies.

### TileMap.is_solid

```blood
pub fn TileMap.is_solid(map: TileMap, x: i64, y: i64) -> bool
```

Whether nothing gets through a place.

### TileMap.place_of

```blood
pub fn TileMap.place_of(map: TileMap, place: math.Vec2) -> (i64, i64)
```

Which place of the map lies at a place of the world, as column and row. Outside of the map these are below
0 or too large.

### TileMap.area_of

```blood
pub fn TileMap.area_of(map: TileMap, x: i64, y: i64) -> Area
```

Where a tile lies in the world.

### TileMap.slide

```blood
pub fn TileMap.slide(
    map: TileMap,
    area: Area,
    way: math.Vec2,
) -> Slid requires area.wide > 0.0 && area.high > 0.0
```

Moves an upright rectangle by `way`, and lets it slide along solid tiles. It never goes through one,
however fast it is, and is not caught where two tiles meet. What lies within a wall at the beginning may
get out of it.

```blood
let slid = map.slide(hero, speed.scale(clock.seconds))
hero = slid.area
if slid.is_below { speed.y = 0.0 }
```

### TileMap.between

```blood
pub fn TileMap.between(map: TileMap, from: math.Vec2, to: math.Vec2) -> Option<Obstacle>
```

What of the map is in the way from one place to another, for particles and for shots. What begins within
a wall is let out of it.

```blood
sparks.step_against(clock.seconds) { from, to => map.between(from, to) }
```

## is_in_circle

```blood
pub fn is_in_circle(place: math.Vec2, middle: math.Vec2, radius: f32) -> bool
```

Whether a place lies in a circle.

## circles_touch

```blood
pub fn circles_touch(middle: math.Vec2, radius: f32, other: math.Vec2, other_radius: f32) -> bool
```

Whether two circles touch.

## circle_touches_area

```blood
pub fn circle_touches_area(middle: math.Vec2, radius: f32, area: Area) -> bool
```

Whether a circle touches a rectangle.

## circle_touches_line

```blood
pub fn circle_touches_line(middle: math.Vec2, radius: f32, from: math.Vec2, to: math.Vec2) -> bool
```

Whether a circle touches the line from `from` to `to`.

## circle_touches_polygon

```blood
pub fn circle_touches_polygon(middle: math.Vec2, radius: f32, corners: [math.Vec2]) -> bool
```

Whether a circle touches a polygon, also when it lies within it.

## closest_on_line

```blood
pub fn closest_on_line(place: math.Vec2, from: math.Vec2, to: math.Vec2) -> math.Vec2
```

The place on the line from `from` to `to` that is closest to `place`.

## is_near_line

```blood
pub fn is_near_line(place: math.Vec2, from: math.Vec2, to: math.Vec2, reach: f32) -> bool
```

Whether a place is no further than `reach` from the line from `from` to `to`, such as a finger from a
wire.

## lines_cross_at

```blood
pub fn lines_cross_at(a: math.Vec2, b: math.Vec2, c: math.Vec2, d: math.Vec2) -> Option<math.Vec2>
```

Where the line from `a` to `b` crosses the one from `c` to `d`, or nothing. Lines that lie on each other
have no such place.

## lines_touch

```blood
pub fn lines_touch(a: math.Vec2, b: math.Vec2, c: math.Vec2, d: math.Vec2) -> bool
```

Whether two lines touch, also when one lies on the other.

## is_in_triangle

```blood
pub fn is_in_triangle(place: math.Vec2, a: math.Vec2, b: math.Vec2, c: math.Vec2) -> bool
```

Whether a place lies in a triangle. The corners may go around either way.

## is_in_polygon

```blood
pub fn is_in_polygon(place: math.Vec2, corners: [math.Vec2]) -> bool
```

Whether a place lies in a polygon, which may have dents. Where it goes over itself, places it goes around
twice are outside.

## line_touches_polygon

```blood
pub fn line_touches_polygon(from: math.Vec2, to: math.Vec2, corners: [math.Vec2]) -> bool
```

Whether a line touches a polygon, also when it lies within it.

## polygons_touch

```blood
pub fn polygons_touch(corners: [math.Vec2], others: [math.Vec2]) -> bool
```

Whether two polygons touch, also when one lies within the other. `Area.corners` makes a polygon of a
rectangle.

## TrailKind

```blood
@derive(Copy)
pub struct TrailKind {
    /// Seconds until a place on it is gone.
    pub life: f32 = 0.5
    /// Points from edge to edge where the thing is.
    pub width: f32 = 8.0
    /// How many times that wide it is at its end. 0 ends in a point.
    pub grows_to: f32 = 0.0
    pub colour: rubra.core.Colour = rubra.core.Colour.WHITE
    /// Its colour at the end, or nothing when it is to keep its colour and vanish slowly.
    pub fades_to: Option<rubra.core.Colour> = .None
    /// Points between two places that are kept. Fewer places cost less, and more make a rounder bend.
    pub apart: f32 = 3.0
}
```

What a trail is like. A game may change it while the trail grows: a place keeps the width and the colour
that were set when it was pushed.

## TrailSample

```blood
@derive(Copy)
pub struct TrailSample {
    pub place: math.Vec2
    /// Seconds since the thing was there.
    pub age: f32
    /// Points from edge to edge, before the trail grows or shrinks towards its end.
    pub width: f32
    /// Amounts of light, and how solid it is, before it fades.
    pub light: math.Vec4
}
```

A place that a trail goes through.

## Trail

```blood
pub struct Trail {
    pub kind: TrailKind
}
```

The ribbon behind one thing, with room for so many places and never more.

```blood
let comet = rubra.draw2d.Trail.new(rubra.draw2d.TrailKind { width: 12.0 })
// In every frame:
comet.step(clock.seconds)
comet.push(place)
sheet.trail(comet)
```

### Trail.new

```blood
pub fn Trail.new(kind: TrailKind = TrailKind {}, most: u64 = 128) -> Trail requires most >= 2
```

A trail with room for `most` places. When there are more, the oldest are gone early.

### Trail.push

```blood
pub fn Trail.push(mut trail: Trail, place: math.Vec2)
```

Says where the thing is now. Call it in every frame, also when the thing stands still. The trail always
reaches the thing, but a new place is only kept when it is far enough from the one before.

### Trail.step

```blood
pub fn Trail.step(mut trail: Trail, seconds: f32)
```

Lets the seconds of a step pass. The end of the trail follows evenly, at any frame rate.

### Trail.count

```blood
pub fn Trail.count(trail: Trail) -> u64
```

How many places it goes through.

### Trail.sample

```blood
pub fn Trail.sample(trail: Trail, i: u64) -> TrailSample requires i < trail.count
```

One of the places, the oldest first.

### Trail.clear

```blood
pub fn Trail.clear(mut trail: Trail)
```

Forgets where the thing was. Call it when the thing is set somewhere else, or the trail goes there too.

## Slid

```blood
@derive(Copy)
pub struct Slid {
    pub area: Area
    pub is_left: bool = false
    pub is_right: bool = false
    /// It hit its head.
    pub is_above: bool = false
    /// It stands on the ground.
    pub is_below: bool = false
}
```

Where something came to, and on which of its sides it met a wall on the way.
