# Packages






| Package | What | Needs |
|---|---|---|
| [`rubra.core`](../packages/core/index.md) | entities, stores, systems, events, fixed steps, random, easing, splines, trees of things, levels from files | nothing |
| [`rubra.input`](../packages/input/index.md) | keys, mouse, gamepads, touch, gestures, text, actions, replays | core |
| [`rubra.saves`](../packages/saves/index.md) | saved games, packing, codes to share | core |
| [`rubra.physics`](../packages/physics/index.md) | bodies in 3D, joints, shapes, meshes, terrain, ragdolls, cloth, rays and searches | core |
| [`rubra.character`](../packages/character/index.md) | figures that walk, climb, jump and swim | core, physics |
| [`rubra.physics2d`](../packages/physics2d/index.md) | bodies in 2D, joints, tiles, rays, characters | core |
| [`rubra.shader`](../packages/shader/index.md) | one language for shaders, for every graphics system and the CPU | nothing |
| [`rubra.draw`](../packages/draw/index.md) | the picture in 3D: lights, shadows, materials, sky, fog, particles, trails, decals, terrain | core, shader, model |
| [`rubra.draw2d`](../packages/draw2d/index.md) | shapes, paths, sprites, tiles, text and fonts, masks, effects over the picture | core, model, shader |
| [`rubra.camera`](../packages/camera/index.md) | cameras that follow, look around, aim and keep out of walls | core, input, draw, physics |
| [`rubra.model`](../packages/model/index.md) | glTF and OBJ, bones, movements, faces, levels of detail, compressed meshes and pictures | core |
| [`rubra.audio`](../packages/audio/index.md) | mixer, music, 3D sound, buses, effects, five file formats | nothing |
| [`rubra.ui`](../packages/ui/index.md) | ready menus, and widgets for tools and editors | core, input, draw2d |
| [`rubra.nav`](../packages/nav/index.md) | ways over land and grids, crowds, flocks | core |
| [`rubra.scene`](../packages/scene/index.md) | the stage of a game in 3D | core, physics, character, camera, draw, model |
| [`rubra.scene2d`](../packages/scene2d/index.md) | the stage of a flat game | core, physics2d, draw2d, model |
| [`rubra.headless`](../packages/headless/index.md) | a window that is not there, for tests | core, input, shader, draw, draw2d, audio, model |
| [`rubra.metal`](../packages/metal/index.md) | the picture through Metal, shared by macOS and iOS | core, shader, draw, draw2d |
| [`rubra.macos`](../packages/macos/index.md) | window, loudspeaker, gamepads and files on macOS | metal, input, audio |
| [`rubra.web`](../packages/web/index.md) | the same in a browser | shader, model, draw, draw2d, input, audio |
| [`rubra.game`](../packages/game/index.md) | what a usual game needs of several packages at once: menus, a pause, settings, saved games | core, input, saves, audio, draw, draw2d, model, ui |

A package takes no other one along that a game may not want. So there are two stages, one for 3D and one for flat games, and `rubra.core` reads the files of levels for both. `rubra.draw` knows nothing of physics, and the packages for the systems nothing of stages, menus or saves: `rubra.core` says
what a system has to offer, such as files and a window, and each system offers it. `rubra.game` ties them together for those who want that.

A package cannot hand on another one, as a trial with Blood 0.0.26 showed. So a game lists each package that it uses, and the command writes that list when it begins one.


## Not there yet

| Package | What | Needs |
|---|---|---|
| [`rubra.vulkan`](../packages/vulkan/index.md) | the picture through Vulkan, shared by Linux, Windows and Android | core, shader, draw, draw2d |
| [`rubra.linux`](../packages/linux/index.md) | the same on Linux | vulkan, input, audio |
| [`rubra.windows`](../packages/windows/index.md) | the same on Windows | vulkan, input, audio |
| [`rubra.ios`](../packages/ios/index.md) | the same on iPhone and iPad | metal, input, audio |
| [`rubra.android`](../packages/android/index.md) | the same on Android | vulkan, input, audio |
