# Vectors and turns

At the end of this page you can say where something is, which way another thing is from there, and how it is turned.

Places, speeds and directions are a `math.Vec3`: three numbers for `x`, `y` and `z`. How something is turned is a `math.Quat`. Both come from Blood's own package `math`.

**`y` is up.** `x` goes to the right and `z` towards you, when the eye stands where [the first game](begin.md) has it. Lengths are metres.

## Places and ways

Blood has no `+` or `*` for vectors. They have functions, which give back a new one and leave the old one as it was:

```blood
let hero = math.Vec3.new(1.0, 0.0, 3.0)
let coin = math.Vec3.new(4.0, 0.0, -1.0)

let way = coin.sub(hero)
let far = hero.distance(coin)
let direction = way.normalize_or_zero()
let one_step_on = hero.add(direction.scale(0.5))
let halfway = hero.lerp(coin, 0.5)

assert far == 5.0 && halfway == math.Vec3.new(2.5, 0.0, 1.0)
```

**The way from `a` to `b` is `b.sub(a)`.** To mix the two up is the usual reason why something runs away from the player in place of towards them.

| | |
|---|---|
| `Vec3.new(x, y, z)`, `Vec3.splat(x)` | Makes one. The second has the same number three times |
| `Vec3.ZERO`, `ONE`, `X`, `Y`, `Z`, `NEG_X`, `NEG_Y`, `NEG_Z` | The usual ones |
| `a.add(b)`, `a.sub(b)`, `a.scale(2.0)`, `a.neg()` | Sums |
| `a.length()`, `a.distance(b)` | Metres. To find out only what is nearer, `distance_sq` takes less time |
| `a.normalize_or_zero()` | The same direction, 1 long. When there is none, `ZERO` |
| `a.dot(b)` | Above 0 when they point the same way, below 0 when against each other |
| `a.cross(b)` | A direction at right angles to both |
| `a.lerp(b, 0.5)` | Something between the two |
| `a.x`, `a.y`, `a.z` | The numbers. They can be changed: `a.y = 0.0` |

## Something that goes somewhere

A place changes by its speed, times how long it goes on. This follows the hero with 2 metres a second, and stops half a metre before them:

<!-- at hand: mut dog: math.Vec3, hero: math.Vec3, seconds: f32 -->
```blood
let way = hero.sub(dog)
if way.length() > 0.5 {
    dog = dog.add(way.normalize_or_zero().scale(2.0 * seconds))
}
```

Without `normalize_or_zero` it would be faster the further it is away.

## Who is in front

`dot` tells whether somebody can be seen. Both directions are 1 long, so 1 is straight ahead, 0 is beside and -1 is behind. 0.7 is an eighth of a turn to each side:

<!-- at hand: guard: math.Vec3, looks: math.Vec3, hero: math.Vec3 -->
```blood
let towards = hero.sub(guard).normalize_or_zero()
let is_seen = looks.dot(towards) > 0.7
```

## Turns

Angles are radians: `std.f32.PI` is half a turn.

```blood
let quarter = math.Quat.from_rotation_y(std.f32.PI / 2.0)
let was_ahead = quarter.mul_vec3(math.Vec3.Z)
let tilted_too = quarter.mul(math.Quat.from_rotation_x(0.2))

assert was_ahead.distance(math.Vec3.X) < 0.001
```

A turn around `y` goes from `z` to `x`: against the clock, when seen from above.

| | |
|---|---|
| `Quat.IDENTITY` | Not turned |
| `Quat.from_rotation_y(angle)`, `_x`, `_z` | Turned around one axis |
| `Quat.from_axis_angle(axis, angle)` | Around any axis that is 1 long |
| `Quat.from_rotation_arc(from, to)` | What turns one direction into the other |
| `p.mul(q)` | First `q`, then `p` |
| `q.mul_vec3(v)` | A direction, turned |
| `p.slerp(q, 0.5)` | Something between the two |

Do not keep three angles and change them on their own. Near straight up two of them do the same, and the thing gets stuck. Keep the `Quat`, or a `turn` and a `tilt` as `rubra.camera` does.

## Try this

Let the ball from [the first page](begin.md) go around the block. A quarter of a turn a second is `from_rotation_y` with the time times `std.f32.PI / 2.0`, and it turns a vector that is 2 metres long. You see that it is
right when the ball is back where it was after four seconds.
