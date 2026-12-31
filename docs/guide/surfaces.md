# Surfaces and skies

At the end of this page your crate stands on real grass, beside a wall of bricks and under a sky with clouds.

Both of these places have hundreds of surfaces and skies under CC0, so nobody has to be named:

| | Surfaces | Skies |
|---|---|---|
| [Poly Haven](https://polyhaven.com) | [Textures](https://polyhaven.com/textures) | [HDRIs](https://polyhaven.com/hdris), about 800 |
| [ambientCG](https://ambientcg.com) | [Materials](https://ambientcg.com/list?type=material) | yes, not tried here |

## A surface

A surface is several pictures of the same place: its colour, its bumps, how rough it is, and where dirt and shade gather. Take them as **JPG and in 1K**. That is enough for a wall or a floor, and larger ones
only fill the memory.

From Poly Haven take three files of a texture, and put them into `games/first/looks/`:

| File | What it is |
|---|---|
| `…_diff_1k.jpg`, or `…_diffuse_1k.jpg` | The colour |
| `…_nor_gl_1k.jpg` | The bumps. **`gl` and not `dx`**, or light comes from below |
| `…_arm_1k.jpg` | Shade, roughness and metal in one, laid out as Rubra wants it |

This makes a material of them, with their names in the order of the table. `often` says how many times it is repeated along each side:

```blood
/// A material from three files of Poly Haven. What is missing has checks in its place.
priv fn surface(
    mut assets: rubra.game.Assets,
    mut picture: rubra.draw.Picture,
    names: [str],
    often: f32,
) -> rubra.draw.MaterialId needs { rubra.core.Files } {
    let images: Vec<rubra.draw.ImageId> = []
    for name in names { images.push(assets.texture(mut picture, "looks/$name")) }
    let scale = math.Vec2.splat(often)
    let looks = rubra.model.Material {
        colour_picture: .Some(rubra.model.PictureUse { picture: 0, scale })
        bumps_picture: .Some(rubra.model.PictureUse { picture: 1, scale })
        metal_and_roughness_picture: .Some(rubra.model.PictureUse { picture: 2, scale })
        shade_picture: .Some(rubra.model.PictureUse { picture: 2, scale })
    }
    picture.keep_material(looks, images)
}
```

Make the material once, above the loop: `let bricks = surface(mut assets, mut window.picture, ["wall_diff_1k.jpg", "wall_nor_gl_1k.jpg", "wall_arm_1k.jpg"], 1.0)`, with `rubra.game.Assets.new()` for `assets`. Then something on the
stage can be made of it. `stage` is `game.stage` in a game from `rubra new`:

<!-- at hand: mut stage: rubra.scene.Stage, bricks: rubra.draw.MaterialId -->
```blood
let look = rubra.scene.Look { colour: rubra.core.Colour.WHITE, material: bricks }
stage.add(rubra.physics.Body.fixed(.Box(math.Vec3.new(2.0, 1.5, 0.2)), math.Vec3.new(4.0, 1.5, -5.0)), look)
```

White leaves the colours as they are. On a ground of 40 metres 12 times is right for grass, and 14 times for paving stones. The one from `rubra new` has 100 metres, so take 30.

ambientCG packs a ZIP with one file for each thing. Take `Color`, `NormalGL`, `Roughness` and `AmbientOcclusion`: four pictures in place of three, the third for `metal_and_roughness_picture` and the fourth for `shade_picture`. Then
**say `metal: 0.0`** in the material, as its picture of roughness would count as metal otherwise.

## A sky

Rubra takes a picture that is twice as wide as it is high, with straight up at its top. It does not read `.hdr` and `.exr`. Poly Haven has a "Tonemapped JPG" of each sky, which is 8,192 dots wide and has 20 MB. A quarter of that is
enough, and on a Mac this makes it:

```bash
sips -Z 2048 -s format jpeg -s formatOptions 85 sky_large.jpg --out sky.jpg
```

Those with `puresky` in their name have no houses or hills in them. Above the loop, with a file in `games/first/looks/`:

<!-- at hand: mut window: rubra.macos.Window, mut assets: rubra.game.Assets; needs: rubra.macos.Host -->
```blood
let sky = assets.texture(mut window.picture, "looks/sky.jpg")
window.picture.sky = .Own(sky)
```

Everything is lit by it, and whatever shines shows it.

**Let the sun shine from where it stands in the picture**, or shadows point at it. Look where it is in the JPG, as a part of its width and of its height, and put that into `x` and `y`. In "Kloofendal 48d Partly Cloudy" it is 0.6 and 0.23:

<!-- at hand: mut window: rubra.macos.Window; needs: rubra.macos.Host -->
```blood
let (x, y) = (0.6f32, 0.23f32)
let (turn, down) = ((x - 0.5) * 2.0 * std.f32.PI, y * std.f32.PI)
let aside = std.f32.sin(down)
window.picture.sun(math.Vec3.new(-std.f32.sin(turn) * aside, -std.f32.cos(down), std.f32.cos(turn) * aside))
```

A picture of a sky stands still. For a day that passes take a sky from colours, as [`rubra.draw`](../../pkg/draw/README.md#light) has it, and move the sun.

## When memory gets tight

A JPG is small as a file, and unpacked it takes four bytes for each dot on the card. **KTX2 stays packed there, and takes a quarter.** The program `ktx` of [KTX-Software](https://github.com/KhronosGroup/KTX-Software/releases) makes such files, with all smaller sizes in them:

```bash
ktx create --format ASTC_4x4_SRGB_BLOCK --generate-mipmap --astc-quality thorough --zstd 18 wall_diff_1k.jpg wall_diff_1k.ktx2
ktx create --format ASTC_4x4_UNORM_BLOCK --assign-tf linear --generate-mipmap --astc-quality thorough --zstd 18 wall_arm_1k.jpg wall_arm_1k.ktx2
```

The first line is for colours and skies. **The second is for bumps and `arm`**, as those are numbers and no colours. In the game only the ending of the name changes.

| Two surfaces and a sky, on an M5 | JPG | KTX2 |
|---|---:|---:|
| Memory of the whole program | 242 MB | 138 MB |
| Reading the files | 36 ms | 12 ms |
| Size of the files | 3.1 MB | 9.6 MB |

Nobody sees a difference. The files are larger, so for a browser JPG or WebP may be the better choice. ASTC is for Macs and phones. Cards in Windows computers want BC7, which takes two steps: `ktx create --format R8G8B8_SRGB --encode uastc`, and
then `ktx transcode --target bc7 --zstd 18`. **The file of the first step alone is refused**, and so is any other that says "Basis" or "UASTC". Where a card does not take a form, Rubra unpacks it, and nothing is saved.

Keep the JPG, as a packed picture cannot be changed any more. **Pictures inside of a model need none of this**: `rubra share` and `rubra serve` pack them by themselves, see [`rubra.game`](../../pkg/game/README.md#have-the-files-made-ready).

## Try this

Put a ball beside the crate, with a material of `metal: 1.0` and `roughness: 0.05`. You see that the sky is right when its clouds are in the ball.
