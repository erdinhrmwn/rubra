# Benchmarks

On one thread, of the 17 scenes of physics in the first table, Rubra is faster than the fastest rival in 16, and 0 are draws, with less than 10% between the two. It loses 1: 4,000 loose boxes, which stand in Rapier.

## What it has to beat

Measured on 2 January 2027 on a MacBook with an M5, with Blood 0.0.30, one thread and nothing asleep. Milliseconds for a step, each the middle of three runs, and of five in physics:

| Scene | Rubra | Rapier 0.36.1 | Jolt 5.7.0 | Jolt, 2 parts |
|---|---:|---:|---:|---:|
| Pyramid of 210 boxes | 0.075 | 0.116 | 0.176 | 0.332 |
| Pyramid of 465 boxes | 0.170 | 0.270 | 0.476, falls | 0.835 |
| Block of 512 boxes | 0.106 | 0.214 | 0.272 | 0.532 |
| Tower of 20 boxes | 0.004 | 0.008 | 0.011, falls | 0.017 |
| Tower of 40 boxes | 0.008 | 0.014 | 0.022, falls | 0.035, falls |
| Heap of 1,000 boxes | 0.217 | 0.352 | 0.773 | 1.168 |
| 4,000 tipped boxes that fall | 3.237 | 3.791 | 7.605 | 12.108 |
| 4,000 loose boxes, which stand in Rapier | 3.704 | 1.853 | 7.452 | 8.955 |
| 1,000 balls in a pit | 0.479 | 0.533 | 1.026 | 1.953 |
| 1,000 capsules in a pit | 0.588 | 0.672 | 1.350 | 2.369 |
| 1,000 of all three in a pit | 0.607 | 0.770 | 1.304 | 2.235 |
| Pyramid of 210 cylinders | 0.075 | 0.119 | 0.181 | 0.339 |
| 1,000 cylinders in a pit | 1.134 | 1.396 | 2.083 | 3.990 |
| 1,000 hulls of 16 corners in a pit | 0.784 | 0.992 | 1.831 | 3.469 |
| 1,000 compounds of two boxes in a pit | 1.021 | 1.167 | 1.840 | 3.240 |
| 1,000 of all three on a mesh | 0.943 | 1.075 | 1.532 | 2.860 |
| 1,000 of all three on uneven ground | 0.950 | 1.102 | 1.567 | 2.907 |

The 4,000 tipped boxes fall in every engine. Begun level, the same boxes are a loose tower that comes down in Rubra and stands in Rapier, so that those two times are of different work. That it
does not stand here is a weakness, which `better.columns` in [PARITY.md](../progress/index.md) is about. On four threads Rubra loses to Rapier with the pit and with the net of joints, and draws the heap.

"Falls" is after 11 seconds. Jolt is shown as it comes and with two smaller steps in each, which hold up more. Jolt is made for many threads and Rapier can use them, so this says nothing
about large scenes on all cores.

Bevy has no physics of its own, so it is measured by its entities and by its pictures, of which one takes 4.20 ms in the hall of `bench` at its fastest, and 2.38 ms in Rubra, with figures that bones bend. In Chrome the same takes 4.37 ms and 3.10 ms. Times change by some percent from run to run, so a delta below 10% is close to a draw. [bench](../benchmarks/index.md)
measures this again.


## The rivals

The same work in Rubra and its rivals, on one thread but where a table says otherwise, with how much longer or shorter each takes. What Rubra cannot do yet is timed
in the rivals alone, and gets its deltas as soon as it can. The table in [ROADMAP.md](https://github.com/erdinhrmwn/rubra/blob/main/ROADMAP.md) comes from here.

```bash
rubra bench build
rubra bench
```

`rubra bench build` builds the rivals in other languages, once. That takes some minutes, most of them for the pictures of Bevy. `rubra bench` takes some minutes too. After it can come
`physics`, `joints`, `threads`, `rays`, `entities`, `sound`, `pictures`, `flat`, `physics2d`, `figures` or `models` for one part, and `web` for pictures in Chrome.
Let nothing else run beside it.

`rubra measure` does what is too long for a test, and takes about five minutes. It compares where each box ends up with the steadiest rival, looks how far large stacks went aside
after a minute, drops every heap from twelve beginnings to see that nothing goes through the ground, and plays four hours of a small game: figures, a lift, water, stairs, and crates that come and go. Five more
games begin in another way each, as a single one may just be lucky. It fails when a box is more than 5 cm higher
or lower than in the rival, when one went aside more than 1 cm further than the furthest there, when one goes aside more than 5 cm in a minute and further than in the rival, when in a heap the middle of anything gets below the ground or anything is a quarter faster than it can have become by falling, when somebody falls out of the world, or when the memory still
grows in the second half. How far apart a box is in both is shown and does not count, as a stack may lean either way. Only the pyramid of 210 cylinders
goes further than those 5 cm: 9.1 cm after a minute, and in Rapier 19.8.

It also drops 100 columns of 20 loose boxes and counts those that still stand after 11 seconds, and fails when that is more than five fewer than in the rival. **It fails there now:** in Rubra
most of them lean more and more until they fall, as the springs of its contacts are too soft for so much weight above them.

| Rival | What is measured | Where |
|---|---|---|
| Rapier 0.36.1 | physics, joints and rays | `rapier/`, a program in Rust |
| Rapier 0.36.1 with `parallel` | several threads | `rapier_threads/`, the same program with that feature |
| Bevy 0.20.1 | entities, as it has no physics of its own | `bevy/`, a program in Rust |
| Bevy 0.20.1 | pictures in 3D | `bevy_picture/`, a program in Rust |
| Kira 0.12.6 | mixing 64 sounds | `kira/`, a program in Rust |
| Jolt 5.7.0 | physics and joints, as it comes and with two parts to a step, several threads, and rays | `jolt/`, a program in C++ |

**What is the same for all:** the things in `scenes.blood`, 500 kg for each cubic metre, friction 0.5, no bounce, 60 steps a second, 60 steps before the clock starts and 600 that count, nothing
asleep, one thread, and the best of three runs. The rivals are built for this processor. Rubra is built as games are, for every Mac with Apple silicon; building it for this
processor changes its times in physics by less than 1.5%. The tables on this page are of 1 January 2027, on a MacBook with an M5 and Blood 0.0.30, each number the middle of three
rounds, and of five for physics, threads and both kinds of pictures, where times of rivals moved more than usual. Not so for models, which were not measured again.

**Rubble** is the scene `4000 boxes that fall over`: made as the heap of 1,000 is, with 40 layers. It leans and falls while the clock runs, so that most of what touches has gaps
and keeps changing. It was added because no other scene shows that, and its times are in the table of [ROADMAP.md](https://github.com/erdinhrmwn/rubra/blob/main/ROADMAP.md).
Its times compare two different things, though: in Rubra the tower is down after 5 to 8 seconds, and in Rapier it still stands at its full height after 11. So there is a second scene, `4000 tipped
boxes that fall`, in which each box begins turned, the same way for every engine, and the heap falls in all. Its boxes begin further apart, so that no two begin inside each other.
There Rubra takes 3.24 ms for a step and Rapier 3.79. One round of five gave 6.16 for Rubra, where the others gave 3.22 to 3.58; alone, in turns with Rapier, six runs lay within 2%.

**What is not:** how often an engine goes over its contacts. Each keeps what it comes with. Jolt is shown a second time with each step in two parts, as its tall towers fall otherwise. They
also fell with its own damping, with sharp edges and, from 40 boxes on, with four times as many rounds. So the last column counts as much as the
time: an engine that lets a tower fall has done less work, or other work.

**Joints** are two scenes of `scenes.blood`, written before anything of them was measured: a level net of 900 balls a metre apart, held at its four corners, on 1,740 joints that turn in every
way, and 20 chains of 20 capsules with a box of 500 kg at the end, on hinges whose lines turn by 90 degrees from one to the next, pulled aside by 1 radian so that they swing. The rows of the net are
as long as its corners are apart, so it sags only as far as its joints give way. Those who are joined do not meet each other, everything else does. The outcome counts as much as the time: how
far the two sides of a joint are apart at worst, over all counted steps. A scene "broke" when that is more than half a metre, and "flew" when something came half a metre higher than anything
began, as nothing pushes.

| Scene | Engine | ms for a step | Delta | Apart, mm | Afterwards |
|---|---|---:|---:|---:|---|
| Net of 900 balls on 1,740 joints | Rubra | 0.388 | | 372.5 | holds |
| | Rapier 0.36.1 | 0.407 | +5% | 548.9 | **broke and flew** |
| | Jolt 5.7.0 | 0.515 | +33% | 642.8 | **broke** |
| | Jolt 5.7.0, 2 parts | 1.023 | +164% | 199.4 | holds |
| 20 chains with weights | Rubra | 0.135 | | 35.8 | holds |
| | Rapier 0.36.1 | 0.201 | +49% | 37.0 | holds |
| | Jolt 5.7.0 | 0.251 | +86% | 46.4 | holds |
| | Jolt 5.7.0, 2 parts | 0.501 | +271% | 17.4 | holds |

The net is close to a draw with Rapier, which there lets joints come half a metre apart. Jolt with two parts
takes much longer and keeps both scenes tighter: the net to 199 mm and the chains to 17 mm. Rapier has a second kind of joint, which cannot come apart and cannot make a loop, so that it could
take the chains and not the net. It was not measured. In Rubra balls and plain hinges push four at a time, those that share no body and in an order that ends where one by one does.

**Threads** are the two heaps of 1,000 and the net, on one thread and on four. In Rubra that is `step_on_threads`, which for a large world works on contacts and joints in another order
(`for_threads`), so that it ends up a little elsewhere than on one thread. Large is from 2,500 patches of touch, a joint counting as one and a half: a smaller world is stepped as on one thread,
as that order costs more there than threads give back. Of these three only the net is large. In Rapier it is the feature `parallel` with `RAYON_NUM_THREADS=4`, and in Jolt its
`JobSystemThreadPool` with three threads beside the one that steps.

| Scene | Engine | 1 thread | 4 threads | Times as fast |
|---|---|---:|---:|---:|
| Heap of 1,000 boxes | Rubra | 0.217 | 0.216 | 1.0 |
| | Rapier 0.36.1 | 0.351 | 0.233 | 1.5 |
| | Jolt 5.7.0 | 0.761 | 0.325 | 2.3 |
| | Jolt 5.7.0, 2 parts | 1.168 | 0.569 | 2.0 |
| 1,000 boxes, balls and capsules in a pit | Rubra | 0.608 | 0.632 | 1.0 |
| | Rapier 0.36.1 | 0.781 | 0.439 | 1.8 |
| | Jolt 5.7.0 | 1.330 | 0.815 | 1.6 |
| | Jolt 5.7.0, 2 parts | 2.311 | 1.489 | 1.5 |
| Net of 900 balls on 1,740 joints | Rubra | 0.389 | 0.367 | 1.1 |
| | Rapier 0.36.1 | 0.406 | 0.246 | 1.7 |
| | Jolt 5.7.0 | 0.523 | 0.308 | 1.7 |
| | Jolt 5.7.0, 2 parts | 1.035 | 0.619 | 1.7 |

Milliseconds for a step. **On four threads Rubra loses the pit and the net to Rapier**, and draws the heap. It gains from threads only in larger worlds: a heap of 4,000
boxes takes it 3.76 ms on one thread and 2.62 ms on four. How far the joints of the net came apart is as in the table of joints, but in Rubra on four threads, where it is 390.2 mm.

**Flat figures** are of `flat_figures.blood`: 100 paper people of 10 pieces on bones that walk, 16 lamps that go around of which 4 throw shadows, and 50 walls, in 2560 by 1440 dots. The pieces
are stiff, so nothing bends. **Rubra is alone here:** the sprites of Bevy 0.20.1 have neither bones nor lamps, and no other rival here draws flat pictures. A frame takes 1.59 ms.

**Rays** are 20,000 from all sides, sixty times over and the best of those, at the heap of 1,000 boxes, right after a step in which all of them moved. Rubra and Rapier also tell which way is out where a ray hits, and Jolt only
how far it is. That all three hit as often and as far away on average shows that they did the same work.

**Entities** are measured in Bevy as its guides show it, and once more in the fastest way that it offers for each kind of work, and the deltas are to that one. Each of the two ways of
Rubra has its own delta, as a game chooses one for each component. The fastest ways are a program of their own, as more code in one changed how fast the other was.

**Pictures** are of the hall in `hall.blood`: 400 boxes, 100 figures of 12 parts each that walk, 30 lamps that go around, a sun with shadows in two layers, and 5,000 sparks that are seen
through. Each has 2560 by 1440 dots with 4 samples. 600 frames follow each other as fast as they can, without a window and without waiting for a display, and the clock stops when the card is
done with the last one. Two layers of shadows have 2048 dots along each side, and reach 20 and 60 metres. Everything moves by the same formulas, and how the last frame looks in each engine lies
in `dist/` for whoever wants to see that they did the same work. The hall was written before Rubra could draw its lamps, shadows and sparks. The figures are made of stiff
parts here.

| Engine | ms for a frame |
|---|---:|
| Rubra | 2.09 |
| Bevy 0.20.1 at its fastest: orders straight from the processor, sparks in one mesh, one thread | 4.28 (+105%) |
| Bevy 0.20.1 as it comes, on one thread | 4.57 (+119%) |

Rubra draws on one thread. The two pictures are nearly the same: one dot in 800 differs by more than a tenth of
the whole range, most of them at the edges of shadows. Rubra also sorts all sparks by distance, which one mesh does not.

**Pictures in a browser** are of both halls in Chrome, by `rubra bench web`, which is not part of `rubra bench`. The program for Bevy is the same as on the Mac, built for WebGPU with
SIMD and in one thread, as a browser has no other. Every engine asks for its frames with `requestAnimationFrame`, and `page/clock.js` gives it the next one at once. With WebGPU no engine gets
more than two pictures ahead of the card, and the clock begins and ends when the card has done everything before. WebGL says late that a picture is done, so there it may be 60. Rubra draws onto
the canvas of the page and Bevy onto a picture of the same size, as in its program for the Mac, which spares it the way to the screen.

| Engine | stiff parts | skins |
|---|---:|---:|
| Rubra, WebGPU | 2.78 | 3.10 |
| Rubra, WebGL 2 | 5.74 | 7.85 |
| Bevy 0.20.1, WebGPU, as it comes | 4.44 (+60%) | 4.37 (+41%) |
| Bevy 0.20.1, WebGPU, orders straight from the processor | 4.65 (+67%) | 4.64 (+50%) |

Milliseconds for a frame, each the middle of three runs on 1 January 2027 in Chrome 159. How both look was compared by eye. For this `rubra bench build` needs
`wasm-bindgen`, once: `cargo install wasm-bindgen-cli --version 0.2.131`.

**Pictures with skins** are of the same hall, in which each figure is one mesh that 12 bones bend on the card (`figures.blood`). The mesh is that of the twelve stretched balls, with as many
corners and triangles as twelve parts have, and each bone moves by the formula of its part. A corner is held by the bone of its part, and near the joint also by the one that this part hangs on
and a little by the one after that, by a formula that ends without a kink. Both engines get places, normals, bones and weights from the same function, and both have to work out a new matrix for every
bone in each frame. That the skins are right is seen without any clock: with only one bone for each corner a figure stands where its twelve stiff parts stand. A test shows that for the numbers
of `figures.blood`, and the program for Bevy draws it when its last word is `stiff-skins` in place of `skins`, for a picture to lay beside that of `parts`.

| Engine | ms for a frame |
|---|---:|
| Rubra | 2.38 |
| Bevy 0.20.1 at its fastest: orders straight from the processor, sparks in one mesh, all threads | 4.20 (+76%) |
| Bevy 0.20.1 as it comes, on one thread | 4.30 (+81%) |

One dot in 1,000 differs by more than a tenth of the whole range. Skins take 14% longer than stiff parts in Rubra, and no longer in Bevy.

What Bevy does with them is what its guides show, with what its source says is least work:
- `SkinnedMesh` with an entity for each bone. The bones hang on nothing, as the formulas say where each is in the world, so Bevy has no tree to walk through.
- One mesh and one entity for a figure. Its three paints differ in colour and in how rough they are, and come from two pictures with a dot for each paint. A mesh for each colour would be three
  times as many things, and Bevy would send the bones for each of them again.
- Corners in the short form that Bevy offers for them (`MeshCompressionArgs::regular`), 32 bytes in place of 56. Its stiff parts are drawn as before, in the long form, which has 32 bytes
  without bones.
- The box around a figure follows its bones (`DynamicSkinnedMeshBounds`), so that figures beside the picture are left out. Nothing has to be set for figures to be drawn together: on a card
  with storage buffers, such as this one, Bevy does so by itself.

What differs and stays so: roughness has 8 bits in those pictures and 32 in the stiff parts, and the balls of Bevy's stiff parts have their poles in front and behind, while those of the
figure's mesh are above and below, as in Rubra. Neither is seen but in single dots at edges.

**Flat physics** is of the scenes in `flat_scenes.blood`, which were written before `rubra.physics2d` was measured: pyramids of 210 and 5,050 boxes, a wall of 900, towers of 20 and 40, 2,000 boxes, balls,
capsules and hexagons that fall into a pit, and a net of 900 balls on 1,740 hinges. The rival is Rapier's own 2D version, built and used as its 3D one. All get the same masses, friction, gravity and
steps of a sixtieth of a second, on one thread and with nothing asleep. Balls that are joined still meet each other in both, as that is how the rival comes. The rows of a pyramid and of the wall begin
half a centimetre apart, and what comes down by closing these gaps does not count as falling.

| Scene | Rubra | Rapier 0.36.1, in 2D | Delta |
|---|---:|---:|---:|
| Pyramid of 210 boxes | 0.026 | 0.043 | +70% |
| Pyramid of 5,050 boxes | 0.819 | 1.281, falls | +56% |
| Wall of 900 boxes | 0.063 | 0.132 | +110% |
| Tower of 20 boxes | 0.001 | 0.003 | +117% |
| Tower of 40 boxes | 0.003 | 0.005, falls | +94% |
| 2,000 boxes, balls, capsules and hexagons in a pit | 0.463 | 0.494 | +7% |
| Net of 900 balls on 1,740 hinges | 0.103 | 0.132 | +28% |
| A ray at the things in the pit, in nanoseconds | 237 | 303 | +28% |

Milliseconds for a step. The pit is close to a draw, with 7% in each of the runs. All 20,000 rays hit the same in both, and are as long together.

**Flat pictures** are of the scene in `flat.blood`, which was written before Rubra had letters: 20,000 sprites that go around and turn, each with a colour of its own and one of 16 frames of one sheet, and
200 texts whose numbers change in each frame, in 2560 by 1440 dots. Both engines read the same scene, the same picture and the same font, which is the one that comes with Bevy. Bevy has an
entity for each sprite and each text, as in its own tests of many sprites and many texts, and is measured on one thread and on all, with 4 samples for each dot as in Rubra and with one.

| Engine | ms for a frame |
|---|---:|
| Rubra, on one thread | 1.63 |
| Bevy 0.20.1 at its fastest: without smooth edges, on all threads | 1.99 (+22%) |
| Bevy 0.20.1 with smooth edges as in Rubra, on all threads | 3.34 (+105%) |
| Bevy 0.20.1 without smooth edges, on one thread | 3.57 (+119%) |
| Bevy 0.20.1 with smooth edges, on one thread | 3.67 (+125%) |

Without smooth edges Bevy does less work, and still takes longer. Rubra draws the sprites from smaller sizes of their picture as well, which
Bevy does not.

**Sound** is of 64 sounds that go round and round, in `sounds.blood`: 512 samples at a time for each side, 1,000 times, the best of five runs, on one thread and without a loudspeaker. They play as
they are, each at a speed of its own, and each at a place in the world as well. Both engines make samples between two others in the same way, from four of them. How loud all are together is
printed as well, and is the same in both, but for the places: there each engine has its own rule for how sounds get quieter with distance, and Kira needs a track for each sound.

| How they play | Rubra | Kira 0.12.6 |
|---|---:|---:|
| As they are | 0.51 | 4.34 (+757%) |
| Each at a speed of its own | 3.17 | 4.87 (+53%) |
| Each also at a place in the world | 3.70 | 20.81 (+462%) |

Nanoseconds for each sample of each sound.

**Models** are measured in Rubra alone, in `models.blood` and `walkers.blood`: standing a figure, making a mesh simpler, unpacking pictures, and people who walk about. No rival here does the
same work by itself. The numbers are on the pages of [`rubra.model`](../packages/model/index.md) and [`rubra.character`](../packages/character/index.md).

A delta of +7% means that the rival takes 7% longer. Times change by some percent from run to run, so below 10% it is close to a draw.

A rival in another language is given `SCENE WARM STEPS RUNS`, with the scene as `text_of` in `scenes.blood` writes it, and prints the milliseconds of a step, how far anything sank and how far anything strayed. It "fell" when a box sank by more
than half a metre, and "leans" when one strayed that far. A rival that also prints where each box ended up can be compared by `rubra measure`. A new rival is a line in `rivals.blood`.

### What makes it fair

- Every tool gets the same scenario: the same things, numbers, steps and outcome. The outcome is looked at, as less work is no speed.
- Every tool may use the fastest way that it offers. What that way gives up is said beside it.
- Scenarios are chosen before anything is measured, and stay in the table when Rubra loses.
- What differs and cannot be made the same is written down here.

### Getting the source again

Jolt lies in `rivals/`, which Git ignores. It is a copy of a fixed commit, so that the numbers stay comparable. From this folder:

```bash
git clone --depth 1 --branch v5.7.0 --filter=blob:none --sparse https://github.com/jrouwe/JoltPhysics rivals/jolt
git -C rivals/jolt sparse-checkout set --no-cone '/Jolt/' '/LICENSE'
```

Jolt is under the MIT licence, and commit `cf16769b`. Only its folder `Jolt/` is taken, about 5 MB. The rivals in Rust come from crates.io, in the versions of their lock files.
