# Files for the tests

Everything here was made for this project on 29 December 2026, and nothing was taken from elsewhere.

| File | Made with | What it is |
|---|---|---|
| `arm.glb` | Blender 5.3.1 | an arm with two bones, a shape, two materials, a picture and a movement of one second |
| `arm_packed.glb`, `arm_packed_new.glb` | the same | the same, packed with `EXT_meshopt_compression` and with `KHR_meshopt_compression` |
| `arm.obj`, `arm.mtl` | the same | the same arm at rest |
| `arm_at_10.txt`, `arm_at_15.txt` | the same | where Blender has each corner at pictures 10 and 15 of 30, as x, y and z of glTF |
| `packed.txt` | the encoder and decoder that the authors of the extension publish for JavaScript, version 1.1.1, run with Node | packed bytes, and what they unpack to |
| `dots_bc3.ktx2`, `dots_bc7.ktx2`, `dots_astc.ktx2` | TextureConverter 5.2 of Xcode | a picture of 32 by 24 dots with all its smaller versions |
| `blocks.txt` | the card of an Apple M5, over Metal | blocks of BC3, BC7 and ASTC, and the 16 dots that the card makes of each |

## `packed.txt`

A line for each: name, mode, filter, number of entries, bytes of an entry, the packed bytes and the unpacked bytes in hexadecimal. The unpacked ones come from that decoder. The content is:
300 corners with a wave, two rising numbers of 2 bytes, a number of which only two bits in the middle change, bytes by chance and a rising number; a grid of 12 by 12 squares followed by
triangles by chance; 200 numbers of 2 bytes; and 64 directions, turns, numbers and colours by chance, with the filters.

## The picture of dots

At column x and row y: red is 255 x / 31, green 255 y / 23, blue 255 or 40 in squares of 4 by 4 dots, and how solid it is is 255 left of column 20 and 255 (0.5 + 0.5 sin(x + y)) from there
on, all rounded down. The commands were, for each form and with `--srgb_format` for BC3 and ASTC:

```text
TextureConverter --alpha_mode=Preserve --compression_format=BC7 --compression_quality=Highest --output=dots_bc7.ktx2 dots.png
```

## `blocks.txt`

A line for each: form, block, and dots with 4 bytes each, in hexadecimal. The blocks are random bits, with the first bits set so that every layout of BC7 comes 8 times and the layouts of ASTC
that fit 4 by 4 dots come often. A small program put them into a texture of the form `BC3_RGBA`, `BC7_RGBAUnorm` or `ASTC_4x4_LDR`, read each dot in a compute function, and rounded it to 8
bits. The tables in `pictures/bc7_parts.blood` were read from the same card: with blocks whose colours differ only by part, and with blocks whose steps are all ones.

## The arm

`blender -b --factory-startup --python arm.py -- FOLDER` made all files whose names begin with `arm`. This is `arm.py`:

```python
import bpy, sys, os
out = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
# An arm that lies along X: a tube of 6 sides and 7 rings, 2 metres long.
verts, faces, SIDES, RINGS = [], [], 6, 7
import math
for r in range(RINGS):
    x = 2.0 * r / (RINGS - 1)
    for s in range(SIDES):
        a = 2 * math.pi * s / SIDES
        verts.append((x, 0.2 * math.cos(a), 0.2 * math.sin(a)))
for r in range(RINGS - 1):
    for s in range(SIDES):
        a, b = r * SIDES + s, r * SIDES + (s + 1) % SIDES
        faces.append((a, a + SIDES, b + SIDES, b))
mesh = bpy.data.meshes.new("arm")
mesh.from_pydata(verts, [], faces)
mesh.update()
uv = mesh.uv_layers.new(name="uv")
for loop in mesh.loops:
    v = mesh.vertices[loop.vertex_index].co
    uv.data[loop.index].uv = (v.x / 2, math.atan2(v.z, v.y) / (2 * math.pi) + 0.5)
arm = bpy.data.objects.new("arm", mesh)
scene.collection.objects.link(arm)
# Two materials: one for the upper half, one for the lower.
def image():
    img = bpy.data.images.new("dots", 4, 4)
    img.pixels = [c for i in range(16) for c in ((1, 0, 0, 1) if (i + i // 4) % 2 else (0, 0, 1, 1))]
    img.pack()
    return img
def material(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes["Principled BSDF"], m.node_tree
m, b, t = material("skin")
tex = t.nodes.new("ShaderNodeTexImage"); tex.image = image()
t.links.new(tex.outputs["Color"], b.inputs["Base Color"])
b.inputs["Roughness"].default_value = 0.75
b.inputs["Coat Weight"].default_value = 0.5
b.inputs["Coat Roughness"].default_value = 0.25
mesh.materials.append(m)
m, b, t = material("glass")
b.inputs["Base Color"].default_value = (0.25, 0.5, 1.0, 1.0)
b.inputs["Alpha"].default_value = 0.5
b.inputs["Metallic"].default_value = 0.125
b.inputs["Specular IOR Level"].default_value = 0.25
b.inputs["Emission Color"].default_value = (1.0, 0.5, 0.0, 1.0)
b.inputs["Emission Strength"].default_value = 4.0
m.surface_render_method = "BLENDED"
m.use_backface_culling = False
mesh.materials.append(m)
for p in mesh.polygons: p.material_index = 0 if p.center.x < 1 else 1
# A shape: the muscle in the upper half grows.
arm.shape_key_add(name="rest")
key = arm.shape_key_add(name="muscle")
for i, v in enumerate(mesh.vertices):
    if 0.3 < v.co.x < 0.8: key.data[i].co = (v.co.x, v.co.y * 1.5, v.co.z * 1.5)
# Two bones, with an elbow at 1 metre where both hold.
data = bpy.data.armatures.new("bones")
rig = bpy.data.objects.new("rig", data)
scene.collection.objects.link(rig)
rig.location = (0.5, -0.25, 1.0)
rig.rotation_euler = (0, 0, 0.5)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
u = data.edit_bones.new("upper"); u.head = (0, 0, 0); u.tail = (1, 0, 0)
f = data.edit_bones.new("fore"); f.head = (1, 0, 0); f.tail = (2, 0, 0); f.parent = u; f.use_connect = True
bpy.ops.object.mode_set(mode="OBJECT")
arm.parent = rig
mod = arm.modifiers.new("rig", "ARMATURE"); mod.object = rig
up, lo = arm.vertex_groups.new(name="upper"), arm.vertex_groups.new(name="fore")
for v in mesh.vertices:
    w = min(max((v.co.x - 0.6) / 0.8, 0.0), 1.0)
    if w < 1: up.add([v.index], 1 - w, "REPLACE")
    if w > 0: lo.add([v.index], w, "REPLACE")
# One movement of a second: the arm bends, and the muscle grows with it.
for bone in rig.pose.bones: bone.rotation_mode = "QUATERNION"
import mathutils
for frame, angle in ((0, 0.0), (15, 1.2), (30, 0.0)):
    rig.pose.bones["fore"].rotation_quaternion = mathutils.Quaternion((1, 0, 0), angle)
    rig.pose.bones["fore"].keyframe_insert("rotation_quaternion", frame=frame)
    rig.pose.bones["upper"].rotation_quaternion = mathutils.Quaternion((0, 0, 1), angle / 2)
    rig.pose.bones["upper"].keyframe_insert("rotation_quaternion", frame=frame)
    key.value = angle / 1.2
    key.keyframe_insert("value", frame=frame)
rig.animation_data.action.name = "bend"
mesh.shape_keys.animation_data.action.name = "bend"
scene.frame_start, scene.frame_end = 0, 30
def dump(frame, name):
    scene.frame_set(frame)
    graph = bpy.context.evaluated_depsgraph_get()
    done = arm.evaluated_get(graph)
    with open(os.path.join(out, name), "w") as file:
        for v in done.data.vertices:
            p = done.matrix_world @ v.co
            # glTF has Y up and looks along +Z.
            file.write("%.6f %.6f %.6f\n" % (p.x, p.z, -p.y))
dump(10, "arm_at_10.txt"); dump(15, "arm_at_15.txt")
scene.frame_set(0)
bpy.ops.export_scene.gltf(filepath=os.path.join(out, "arm.glb"), export_format="GLB", export_animations=True,
    export_animation_mode="ACTIVE_ACTIONS", export_force_sampling=True, export_tangents=False)
for name, extension in (("arm_packed.glb", "EXT_meshopt_compression"), ("arm_packed_new.glb", "KHR_meshopt_compression")):
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, name), export_format="GLB", export_animations=True,
        export_animation_mode="ACTIVE_ACTIONS", export_force_sampling=True, export_tangents=False,
        export_meshopt_compression_enable=True, export_meshopt_extension=extension)
bpy.ops.wm.obj_export(filepath=os.path.join(out, "arm.obj"), export_materials=True, export_animation=False)
```
