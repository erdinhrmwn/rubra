# Making assets

At the end of this page there is a wooden crate in your game that you made yourself, and you know which tool makes everything else.

All of these tools are free. Take one when you need it, and not all of them at once.

| For | Take | It gives Rubra |
|---|---|---|
| Houses, furniture, crates, carts | [Sculta](https://github.com/wrong-nebula/sculta): shapes written as text | GLB |
| Wood, dirt and wear on a model | [TextureCraft](https://github.com/storytold/texturecraft) | GLB with its pictures |
| Grass, bricks and skies | [A page of their own](surfaces.md). For one that nobody has: [MaterialCraft](https://github.com/storytold/materialcraft) | JPG, or PNG through TextureCraft |
| People | [Ara 3D Gen](https://ara3dgen.com): body, clothes, bones, faces and 260 movements, in a browser or from the terminal. [Grab3D](https://grab3d.com/tools/character-mixer/) for simple, round ones | GLB |
| Animals, monsters, trees, rocks | [Animals and monsters](creatures.md), [trees, rocks and plants](plants.md) | GLB |
| People that neither can make | [Blender](https://www.blender.org) with [MPFB](https://github.com/makehumancommunity/mpfb2) | GLB |
| Machines, cloth and ropes that move | [BoneDry](https://github.com/wrong-nebula/bonedry) | GLB |
| Signs, logos, icons, posters | [VectorCraft](https://github.com/storytold/vectorcraft) or [Graphite](https://github.com/GraphiteEditor/Graphite), and [PhotoCraft](https://github.com/storytold/photocraft) for photos | PNG, WebP |
| Flat figures, blinking eyes, mouths | [AniCraft](https://github.com/storytold/anicraft) | PNG with many frames |
| Menus, before they are built | [FigCraft](https://github.com/storytold/figcraft) | a plan to build from |
| Sounds and music | [SoundCraft](https://github.com/storytold/soundcraft) or [LoopCraft](https://github.com/storytold/loopcraft), see [making sounds](making-sounds.md) | WAV, FLAC |
| Maps of tiles | [Tiled](https://www.mapeditor.org), see [the files of levels](../levels.md#maps-from-tiled) | TMJ |
| Smaller PNG files | [oxipng](https://github.com/oxipng/oxipng) | the same picture |

Simple sounds need no tool: `Clip.made` of [`rubra.audio`](../../pkg/audio/README.md) has eight. The Craft apps are young and say so themselves. Save often, and keep what you export.

## A crate, from nothing

**1. The shape.** Sculta reads metres, with `z` up, and turns that around in the file. Write `crate.sculta`:

```text
s = 0.6
def plank(z) = box(s - 0.02, 0.02, 0.17, z0=z) | bevel(all, 0.004, segs=2)
_front = [plank(z) | move(0, -s/2 + 0.02, 0) for z in [0.02, 0.215, 0.41]]
_back  = [plank(z) | move(0, s/2 - 0.02, 0) for z in [0.02, 0.215, 0.41]]
_left  = [plank(z) | rot(0,0,90) | move(-s/2 + 0.02, 0, 0) for z in [0.02, 0.215, 0.41]]
_right = [plank(z) | rot(0,0,90) | move(s/2 - 0.02, 0, 0) for z in [0.02, 0.215, 0.41]]
_posts = [box(0.05, 0.05, s, at=(x, y, 0), z0=0) for x in [-0.275, 0.275] for y in [-0.275, 0.275]]
_bottom = box(s - 0.06, s - 0.06, 0.02, z0=0.02)
crate = union(_front + _back + _left + _right + _posts + [_bottom]) | mat("wood", color=(0.68, 0.51, 0.37))
```

```bash
bunx sculta-3d@0.5.1 eval --strict --scene --out crate.glb --render crate.png crate.sculta
```

A name with `_` in front is a helper and does not land in the file. It stands on `z = 0`, so in the game it stands on the ground. `crate.png` shows it.

**2. The wood.** TextureCraft lays the surface out flat by itself. This looks for corners and edges, puts on one of its 90 materials, and dirt where dirt gathers. Write `crate.json`:

```json
{"open": "crate.glb", "steps": [
  {"id": "bake.run", "params": {"ts": "all"}},
  {"id": "material.apply", "params": {"material": "Wood Weathered"}},
  {"id": "layer.add.fill", "params": {"name": "Dirt", "color": "#3A2A1C", "roughness": 0.95}},
  {"id": "mask.add.black", "params": {}},
  {"id": "effect.add.generator", "params": {"generator": "dirt"}},
  {"id": "file.exportMesh", "params": {"path": "crate_wood.glb"}}
], "save": "crate.tcraft"}
```

```bash
/Applications/ArtCraft/TextureCraft.app/Contents/MacOS/texturecraft-cli batch crate.json
```

`crate.tcraft` can be opened in the app, to go on by hand.

**3. Into the game.** Put `crate_wood.glb` into `games/first/models/`. Names begin in the folder of the game. Put this into `main`, above the loop. `stage` is `game.stage` in a game from `rubra new`:

<!-- at hand: mut window: rubra.macos.Window, mut stage: rubra.scene.Stage; needs: rubra.macos.Host -->
```blood
let assets = rubra.game.Assets.new()
let crate = assets.model(mut window.picture, "models/crate_wood.glb", [0.4, 0.1])
for problem in assets.problems { std.sys.Stdio.eprintln("${problem.file}: ${problem.why}") }

let look = rubra.scene.Look.model(crate)
// The model begins at the ground, and a body in its middle.
look.placing.position = math.Vec3.new(0.0, -0.3, 0.0)
stage.add(rubra.physics.Body.loose(.Box(math.Vec3.splat(0.3)), math.Vec3.new(2.0, 0.3, -3.0), 40.0), look)
```

Run into it: it can be pushed. `[0.4, 0.1]` makes two simpler versions for far away. **A grey crate in its place means that the file is missing or damaged**, and the terminal says which.

## What Rubra loads

Models as GLB, glTF, also with files beside it, and OBJ. Pictures as PNG, JPEG, WebP and KTX2. Sounds as WAV, FLAC, QOA, Ogg Vorbis and MP3. Fonts as TrueType, collections and CFF.

`rubra.game.Assets` loads each of them by its name, as above: `model`, `picture`, `texture`, `sound`, `music` and `font`. More on [its page](../../pkg/game/README.md#load-what-the-game-brings-along). They may come from anywhere, as whatever is damaged or too large is refused. A `.blend`, `.fbx` or `.stl` goes through Blender by itself, which has to be there, and the game asks for it as `.glb`. **`rubra share` and `rubra serve` also make files smaller**, and never touch yours: sounds as QOA, and the pictures of a model packed for the card. A file beside another says what else to do, such as `largest = 1024` in `crate.glb.toml`: [all of its words](../../pkg/game/README.md#have-the-files-made-ready).

**When a model is a large file**, it is mostly its pictures. [glTF Transform](https://gltf-transform.dev) packs them anew as WebP. A tree of 5.3 MB had 1.7 MB after that. Look at it once more in the game, as WebP leaves out a little:

```bash
bunx --bun @gltf-transform/cli@4.5.1 webp model.glb smaller.glb
```

## Everything else

- **A material of your own:** `materialcraft-cli export boards.sbs boards --profile maps --normal-format opengl` writes a folder of pictures, and `file.importPbrFolder` takes it into TextureCraft. The straight way, `material.load` with a `.mcmat`, stopped with an error on the Mac where this was tried.
- **People:** `ARA3D_TELEMETRY=0 bunx --bun ara3d@0.34.0 export --preset "The Chef" --animations walk,run,idle,jump_air --detail low --out models`. The first time it loads 50 MB. `ara3d new hero` begins one of your own. The movements are called `Walk`, `Run`, `Idle` and `Jump (in air)` in the file, and `find_movement` wants the name as it is there.
- **People of others:** `ara3d export --model body.gltf --animations walk,run,idle` gives a body from elsewhere bones that move, and makes one GLB of it. That went well with the [free bodies of Quaternius](https://quaternius.com/packs/universalbasecharacters.html). With an avatar in VRM the arms broke at the shoulders, so look at each one. **With Blender,** write each step as a script for `blender -b -P`, export GLB with `export_animation_mode='NLA_TRACKS'`, and keep to 4 bones for each corner.
- **Signs:** `vectorcraft-cli run --in sign.svg --export sign.png --width 1024`. **Flat figures:** `file.export_sprite_sheet` in AniCraft writes all frames into one PNG, with their places in a JSON beside it. Turn `background` off, and `keep_parts` of [`rubra.draw2d`](../../pkg/draw2d/README.md) cuts it.
- **Left out:** Hullyeah, as TextureCraft lays surfaces out and `rubra.model` makes the simpler versions. noise-rs and fundsp, as Blood makes noise and sounds from code itself. GeoMeshy is worth a look for things with much detail, and not for people.

## With an agent

The apps can be worked by an agent over MCP. It asks the ArtCraft gateway in this order: `craft_list_apps`, `craft_find_tools`, `craft_describe_tool`, `craft_call_tool`. For the wood above that is `mesh_import`, `command_batch` with the same steps, and `mesh_export`.

- Files go through `~/Documents/ArtCraft/Agents/` and the name of the app. Other folders are refused. AniCraft and FigCraft have servers of their own. SoundCraft brings none for the Mac yet, so there it is the window.
- The app opens while the agent works. Save your own work in it first, and let the agent look at what is open before it begins something new. Look at the picture afterwards. An agent says "done" when the command went well, and not when the crate looks good.

## Before it goes into the game

- [ ] It has the right size in metres, and stands on the ground.
- [ ] Pictures are as large as they are seen: 1024 dots for a crate. With 2048 the same file had 4.9 MB in place of 1.6 MB.
- [ ] What it was made from lies beside it: `.sculta`, `.tcraft`, `.py`, `.svg`. Without that nobody can change it later.
- [ ] It stands in a list with name, link, author and licence, also when you made it yourself.

**Look at the licence before you load something down, and at that of each single thing.** What MakeHuman brings itself is CC0, and what others made for it is not always. A licence of a tool counts for its code and not for your crate: The clothes called "Ara Style" are CC BY 4.0, so their maker is named in the credits. Sculta is GPL-3.0 up to 0.5.1 and MIT from 0.6.0 on. No mark of a real company, and no face of a real person.

## Try this

Make a second crate that is twice as high, by changing one number in `crate.sculta` and adding planks. You see that it is right when it stands beside the first one and both stand on the ground.
