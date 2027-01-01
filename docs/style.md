# How code is written here

Blood's own guides come first: `blood guide style` and `blood guide naming`. This page has what they leave open, and what is stricter here. `check` refuses whatever a program can
tell, which is marked with (checked).

## Laid out for reading

More lines are fine. Cramped lines are not.

- At most 110 characters in a line (checked).
- One statement in a line. A loop has no other block inside of it on the same line (checked).
- `if`, `for` and `while` with a body on a line of its own have braces. Only a guard such as `if x == 0 { return }` stays on one line.
- Leave early in place of nesting. No deeper than three levels, and no `if` within the value of another `if`.
- Name a value before it is used in a longer call.
- An empty line between guards, work and result.
- Long lists, structs and calls have one entry in a line.
- A comment stands above the line it is about, and not behind it.

```blood
/// How far a body may still fall, or nothing when there is no ground below it.
pub fn room_below(world: World, body: Body) -> Option<f32> {
    if body.is_fixed() { return .None }

    let down = math.Vec3.NEG_Y
    let .Some(hit) = world.raycast(body.position, down, FAR) else { return .None }

    .Some(hit.distance - body.reach())
}
```

## Names

- Say what it is for the game: `World.sleepers`, and not `World.inactive_island_body_count`.
- The package is part of the name, so it is not said twice: `rubra.physics.World`, and not `rubra.physics.PhysicsWorld`.
- Without short forms, but for `x`, `y`, `z`, `i` and what everyone writes that way, such as `id` and `fov`.
- Units are metres, kilograms, seconds and radians. A name says so only when it is something else: `angle_in_degrees`.
- No bare numbers. A constant has a comment that says why it is that large.
- Files, functions and fields in `snake_case`, types and choices in `UpperCamel`, constants in `UPPER_CASE`, tests in `*_tests.blood`.

## Public and private

- Every item and field is `pub` or `priv` (checked).
- Whatever is `pub` has a comment (checked), which begins with what it does for a game. The list of functions is made of these.
- As little as possible is `pub`. What only a test wants to see stays `priv`, as tests lie in the same namespace.
- Settings are a struct whose fields all have a usual value, so that a game writes only what is different.

## Mistakes

- What a game can do wrong while it is written, such as a density of 0, stops the program at once and says what was wrong.
- What comes from outside, such as a file, `fails` with a reason that a person understands: which file, which line, what was expected.
- Nothing is swallowed. A fallback says so once.

## Speed

- First plain, then measured, then fast. A clever part says in its comment what it gains, and has a plain version in the tests that must give the same.
- A step or frame that goes on as before asks for no memory. The hot paths have a test with `@budget(max_heap_allocs: 0)`.
- Nothing in a simulation depends on time, chance from outside, or addresses.

## Tests

- A test is named after what a player or a game would notice, and has the name of its line in [PARITY.md](../PARITY.md): `test "physics.solver: a tower of 20 stands for a minute"`.
- It fails when the feature is taken out. That something is a number, or did not crash, is no proof.
- Limits come from a formula, from a rival or from what can be seen, with a comment on which.

## Comments and words

- Why, and not what. No code that is commented out, and no notes on what changed; Git has those.
- Everything is in English, in short plain sentences.
- A shortcut that is meant to be one is marked `// ponytail:` with what is missing and when it has to come.

## Other languages

Only where Blood cannot be: JavaScript in `pkg/web/site/` and `site/`, and programs that drive a rival in `bench/`. They follow the same rules as far as they can, with the formatter of their
language. Python scripts that make models with Blender lie beside the models.
