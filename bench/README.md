# The rivals

The same work in Rubra and its rivals, on one thread, with how much longer or shorter each takes. What Rubra cannot do yet is timed in the rivals alone, and gets its deltas
as soon as it can. The table in [ROADMAP.md](../ROADMAP.md) comes from here.

```bash
rubra bench build
rubra bench
```

`rubra bench build` builds the rivals in other languages, once. `rubra bench` takes about 25 seconds. After it can come `physics`, `entities` or `sound` for one part.
Let nothing else run beside it.

| Rival | What is measured | Where |
|---|---|---|
| Rapier 0.36.1 | physics | `rapier/`, a program in Rust |
| Bevy 0.20.1 | entities, as it has no physics of its own | `bevy/`, a program in Rust |
| Kira 0.12.6 | mixing 64 sounds | `kira/`, a program in Rust |
| Jolt 5.7.0 | physics, as it comes and with two parts to a step | `jolt/`, a program in C++ |

**What is the same for all:** the boxes in `scenes.blood`, 500 kg each, friction 0.5, no bounce, 60 steps a second, 60 steps before the clock starts and 600 that count, nothing
asleep, one thread, the best of three runs, and each engine built for this processor.

**What is not:** how often an engine goes over its contacts. Each keeps what it comes with. Jolt is shown a second time with each step in two parts, as its tall towers fall otherwise. They
also fell with its own damping, with sharp edges and, from 40 boxes on, with four times as many rounds. So the last column counts as much as the
time: an engine that lets a tower fall has done less work, or other work.

A delta of +7% means that the rival takes 7% longer. Times change by some percent from run to run, so below 10% it is close to a draw.

A rival in another language is given `SCENE WARM STEPS RUNS`, and prints the milliseconds of a step, how far a box sank and how far one strayed. It "fell" when a box sank by more
than half a metre, and "leans" when one strayed that far. A new rival is a line in `rivals.blood`.

## Getting the source again

Jolt lies in `rivals/`, which Git ignores. It is a copy of a fixed commit, so that the numbers stay comparable. From this folder:

```bash
git clone --depth 1 --branch v5.7.0 --filter=blob:none --sparse https://github.com/jrouwe/JoltPhysics rivals/jolt
git -C rivals/jolt sparse-checkout set --no-cone '/Jolt/' '/LICENSE'
```

Jolt is under the MIT licence, and commit `cf16769b`. Only its folder `Jolt/` is taken, about 5 MB. The rivals in Rust come from crates.io, in the versions of their lock files.
