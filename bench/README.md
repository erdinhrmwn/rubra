# The rivals

The same work in Rubra and its rivals, on one thread, with how much longer or shorter each takes. What Rubra cannot do yet is timed in the rivals alone, and gets its deltas
as soon as it can. The table in [ROADMAP.md](../ROADMAP.md) comes from here.

```bash
rubra bench build
rubra bench
```

`rubra bench build` builds the rivals in other languages, once. That takes some minutes, most of them for the pictures of Bevy. `rubra bench` takes about two minutes. After it can come
`physics`, `rays`, `entities`, `sound` or `pictures` for one part.
Let nothing else run beside it.

`rubra measure` does what is too long for a test, and takes about two minutes. It compares where each box ends up with the steadiest rival, looks how far large stacks went aside
after a minute, and plays four hours of a small game: figures, a lift, water, stairs, and crates that come and go. It fails when a box is more than 5 cm higher
or lower than in the rival, when one went aside more than 1 cm further than the furthest there or more than 5 cm in a minute, when somebody falls out of the world, or when the memory still
grows in the second half. How far apart a box is in both is shown and does not count, as a stack may lean either way.

| Rival | What is measured | Where |
|---|---|---|
| Rapier 0.36.1 | physics and rays | `rapier/`, a program in Rust |
| Bevy 0.20.1 | entities, as it has no physics of its own | `bevy/`, a program in Rust |
| Bevy 0.20.1 | pictures in 3D | `bevy_picture/`, a program in Rust |
| Kira 0.12.6 | mixing 64 sounds | `kira/`, a program in Rust |
| Jolt 5.7.0 | physics, as it comes and with two parts to a step, and rays | `jolt/`, a program in C++ |

**What is the same for all:** the things in `scenes.blood`, 500 kg for each cubic metre, friction 0.5, no bounce, 60 steps a second, 60 steps before the clock starts and 600 that count, nothing
asleep, one thread, the best of three runs, and each engine built for this processor.

**What is not:** how often an engine goes over its contacts. Each keeps what it comes with. Jolt is shown a second time with each step in two parts, as its tall towers fall otherwise. They
also fell with its own damping, with sharp edges and, from 40 boxes on, with four times as many rounds. So the last column counts as much as the
time: an engine that lets a tower fall has done less work, or other work.

**Rays** are 20,000 from all sides, sixty times over and the best of those, at the heap of 1,000 boxes, right after a step in which all of them moved. Rubra and Rapier also tell which way is out where a ray hits, and Jolt only
how far it is. That all three hit as often and as far away on average shows that they did the same work.

**Entities** are measured in Bevy as its guides show it, and once more in the fastest way that it offers for each kind of work, and the deltas are to that one. Each of the two ways of
Rubra has its own delta, as a game chooses one for each component. The fastest ways are a program of their own, as more code in one changed how fast the other was.

**Pictures** are of the hall in `hall.blood`: 400 boxes, 100 figures of 12 parts each that walk, 30 lamps that go around, a sun with shadows in two layers, and 5,000 sparks that are seen
through. Each has 2560 by 1440 dots with 4 samples. 600 frames follow each other as fast as they can, without a window and without waiting for a display, and the clock stops when the card is
done with the last one. Two layers of shadows have 2048 dots along each side, and reach 20 and 60 metres. Everything moves by the same formulas, and how the last frame looks in each engine lies
in `dist/` for whoever wants to see that they did the same work. The hall was written before Rubra could draw its lamps, shadows and sparks. The figures are made of stiff
parts until stage 3 brings bones.

| Engine | ms for a frame |
|---|---:|
| Rubra | 2.04 |
| Bevy 0.20.1 at its fastest: orders straight from the processor, sparks in one mesh, all threads | 4.30 (+111%) |
| Bevy 0.20.1 as it comes, on one thread | 4.56 (+124%) |

Each is the middle of three runs on 29 December 2026 on a MacBook with an M5. Rubra draws on one thread. The two pictures are nearly the same: one dot in 800 differs by more than a tenth of
the whole range, most of them at the edges of shadows. Rubra also sorts all sparks by distance, which one mesh does not.

A delta of +7% means that the rival takes 7% longer. Times change by some percent from run to run, so below 10% it is close to a draw.

A rival in another language is given `SCENE WARM STEPS RUNS`, with the scene as `text_of` in `scenes.blood` writes it, and prints the milliseconds of a step, how far anything sank and how far anything strayed. It "fell" when a box sank by more
than half a metre, and "leans" when one strayed that far. A rival that also prints where each box ended up can be compared by `rubra measure`. A new rival is a line in `rivals.blood`.

## What makes it fair

- Every tool gets the same scenario: the same things, numbers, steps and outcome. The outcome is looked at, as less work is no speed.
- Every tool may use the fastest way that it offers. What that way gives up is said beside it.
- Scenarios are chosen before anything is measured, and stay in the table when Rubra loses.
- What differs and cannot be made the same is written down here.

## Getting the source again

Jolt lies in `rivals/`, which Git ignores. It is a copy of a fixed commit, so that the numbers stay comparable. From this folder:

```bash
git clone --depth 1 --branch v5.7.0 --filter=blob:none --sparse https://github.com/jrouwe/JoltPhysics rivals/jolt
git -C rivals/jolt sparse-checkout set --no-cone '/Jolt/' '/LICENSE'
```

Jolt is under the MIT licence, and commit `cf16769b`. Only its folder `Jolt/` is taken, about 5 MB. The rivals in Rust come from crates.io, in the versions of their lock files.
