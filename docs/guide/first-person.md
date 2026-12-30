# In first person

At the end of this page you look through the eyes of somebody who holds a weapon, aims over it, and shoots crates off one another. The large one of this is the [shooting range](../../examples/range/README.md): play it first, with `rubra play range`.

## 1. Through their eyes

Run `rubra new gallery`, and put this into `games/gallery/main.blood` in the place of all that is there. Take `main_tests.blood` away. After each step run `rubra play gallery`:

<!-- opens a window -->
```blood
namespace gallery

pub fn main() -> u8 {
    provide { rubra.macos.Host } {
        let .Some(window) = rubra.macos.open("Gallery") else { return 1 }
        let stage = rubra.scene.Stage.new()
        lay_out(mut stage)
        let hero = stage.add_walker(math.Vec3.ZERO, rubra.character.Build {}, rubra.scene.Look { is_hidden: true })
        let camera = rubra.camera.Camera.new()
        window.input.pointer_mode = .Held
        while window.next_frame() {
            if window.input.was_pressed(.Escape) { window.quit() }
            camera.look(window.input, window.seconds)
            camera.distance = 0.0
            stage.steer(hero, camera.along_ground(window.input.arrows()).scale(3.0))
            stage.advance(window.seconds)
            let eyes = (stage.position(hero) ?? math.Vec3.ZERO).add(math.Vec3.new(0.0, 1.65, 0.0))
            camera.follow(eyes, window.seconds)
            stage.draw(camera, mut window.picture)
            window.show()
        }
        window.close()
    }
    0
}

priv fn lay_out(mut stage: rubra.scene.Stage) {
    let ground = rubra.physics.Body.fixed(.Box(math.Vec3.new(50.0, 1.0, 50.0)), math.Vec3.NEG_Y)
    stage.add(ground, rubra.scene.Look { colour: rubra.core.Colour.GREEN })
    stage.add(rubra.physics.Body.fixed(.Box(math.Vec3.new(6.0, 2.0, 0.2)), math.Vec3.new(0.0, 2.0, -12.0)))
    let wood = rubra.scene.Look { colour: rubra.core.Colour.ORANGE }
    for i in 0..9 {
        let place = math.Vec3.new((i % 3).to_f32() * 1.5 - 1.5, 0.25 + (i / 3).to_f32() * 0.5, -9.0)
        stage.add(rubra.physics.Body.loose(.Box(math.Vec3.splat(0.25)), place, 100.0), wood)
    }
}
```

A `distance` of 0 is in the head, and in the loop it stays that when somebody turns the wheel. The hero is hidden, or one would see them from inside. `Held` lets the mouse turn without an end, so there has to be a key to get out.

## 2. Something in the hand

Between `begin_hand` and `end_hand` places count from the eye: to the right, up, and `-z` ahead. `aimed` is 0 at the hip and 1 before the eye. Put this below `lay_out`:

```blood
priv fn draw_weapon(mut picture: rubra.draw.Picture, part: rubra.draw.MeshId, aimed: f32, since_shot: f32) {
    let held = math.Vec3.new(0.12, -0.12, -0.5).lerp(math.Vec3.new(0.0, -0.06, -0.45), aimed)
    let at = held.add(math.Vec3.new(0.0, 0.0, 0.04 * std.f32.exp(-since_shot * 16.0)))
    let barrel = rubra.core.Placing { position: at, scale: math.Vec3.new(0.03, 0.04, 0.2) }
    let below = math.Vec3.new(0.0, -0.06, 0.07)
    let grip = rubra.core.Placing { position: at.add(below), scale: math.Vec3.new(0.03, 0.1, 0.05) }
    picture.begin_hand()
    for one in [barrel, grip] { picture.mesh(part, one, rubra.core.Colour.DARK_GREY) }
    picture.end_hand()
}
```

Above the loop comes `let part = window.picture.keep(rubra.draw.cube_mesh())`, and below `stage.draw` comes `draw_weapon(mut window.picture, part, 0.0, 1.0)`. Walk up to the wall: the weapon never goes into it. For a model take `picture.model` in place of `picture.mesh`.

## 3. Shoot

A shot is a ray from the eye. It leaves out whoever shoots. What it meets first is pushed where it was hit, so a crate that is hit at its edge spins:

```blood
priv fn shoot(mut stage: rubra.scene.Stage, camera: rubra.camera.Camera, hero: rubra.core.Entity) {
    let search = rubra.physics.Search { skip: .Some(hero), ..rubra.physics.Search.SHOT }
    let .Some(hit) = stage.world.raycast(camera.place(), camera.forward(), 200.0, search) else { return }
    let _ = stage.world.push_at(hit.entity, camera.forward().scale(60.0), hit.at)
}
```

Above the loop come `let shake = rubra.camera.Shake.new()` and `let since_shot: f32 = 1.0`. This goes above `stage.draw`:

<!-- at hand: mut window: rubra.macos.Window, mut stage: rubra.scene.Stage, mut camera: rubra.camera.Camera, hero: rubra.core.Entity, part: rubra.draw.MeshId, mut shake: rubra.camera.Shake, mut since_shot: f32, shoot: (mut rubra.scene.Stage, rubra.camera.Camera, rubra.core.Entity) -> (), draw_weapon: (mut rubra.draw.Picture, rubra.draw.MeshId, f32, f32) -> (); needs: rubra.macos.Host -->
```blood
since_shot += window.seconds
if window.input.was_clicked(.Left) && since_shot > 0.2 {
    since_shot = 0.0
    shake.kick(rubra.camera.Kick { up: 0.03, back: 0.03 })
    shoot(mut stage, camera, hero)
}
shake.advance(window.seconds)
```

And this below it, in the place of the line with `draw_weapon`:

```blood
window.picture.eye = shake.eye(camera)
draw_weapon(mut window.picture, part, camera.aimed(), since_shot)
let goal = camera.place().add(camera.forward().scale(10.0))
if window.picture.eye.dot_of(goal, window.sheet.wide.to_u64(), window.sheet.high.to_u64()) is .Some(dot) {
    window.sheet.circle(dot, 3.0, rubra.core.Colour.WHITE)
}
```

**Only the picture is kicked, and not the camera.** So the next shot goes where the player aims, and the dot is drawn there and not in the middle. Put `shake.strength` into the settings: at 0 nothing shakes, and some people get sick otherwise.

## 4. Aim

Put `camera.aim = rubra.camera.Aim { distance: 0.0, shoulder: 0.0, zoom: 2.0 }` above the loop, and this into it above `camera.look`:

```blood
camera.is_aiming = window.input.is_clicking(.Right)
```

Things look twice as large, and the mouse turns half as fast. The weapon has a lens of its own and keeps its size, and `camera.aimed()` brings it before the eye. With `window.input.wants_raw_mouse = true` the mouse turns without what the Mac adds for fast moves: see [`rubra.input`](../../pkg/input/README.md).

## Try this

Leave a hole in the wall. `rubra.draw.Marks` keeps them, and [`rubra.draw`](../../pkg/draw/README.md) shows how. Take `hit.at` and `hit.normal` from `shoot`, and only from what is `Fixed`, as a crate would leave its hole behind in the air. You see that it is right when the hole lies under the dot, also when you shoot from the side.
