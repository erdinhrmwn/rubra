# The stage

At the end of this page your meadow has crates that tumble, a ferry with a coin on it, and a sign that turns, and you know how to add anything else.

This goes on from [a first game](coins.md). Everything that is there stands on a `rubra.scene.Stage`: it has the bodies that fall and push, the looks that one sees, and the time in which it all happens.

## Something that falls

Put this above the loop, below the line with `add_walker`. Run into it:

<!-- at hand: mut stage: rubra.scene.Stage -->
```blood
let wood = rubra.scene.Look { colour: rubra.core.Colour.ORANGE }
for i in 0..4 {
    let place = math.Vec3.new(4.0, 0.5 + i.to_f32(), -4.0)
    stage.add(rubra.physics.Body.loose(.Box(math.Vec3.splat(0.5)), place, 40.0), wood)
}
```

Four crates stand on one another, and fall over when you push them. There are three kinds of bodies, and that is the first thing to decide about whatever you add:

| | For | |
|---|---|---|
| `Body.fixed` | Ground, walls, trees | Nothing moves it |
| `Body.loose` | Crates, balls, barrels | It falls and can be pushed. The last number is how heavy it is: kilograms for each cubic metre. Water has 1,000 |
| `Body.driven` | Lifts, doors, ferries | It goes where the game sends it, and pushes all else aside |

**`.Box` has half of the size**: 0.5 to each side of the middle makes a crate of one metre. A thing without a look is grey.

## Something that goes its way

<!-- at hand: mut stage: rubra.scene.Stage -->
```blood
let deck = rubra.physics.Shape.Box(math.Vec3.new(1.0, 0.1, 1.0))
let ferry = stage.add(rubra.physics.Body.driven(deck, math.Vec3.new(-4.0, 0.1, -4.0)))
let way = rubra.physics.Travel { speed: 2.0, wait: 1.0, repeats: .ToAndFro }
stage.give_path(ferry, [math.Vec3.new(0.0, 3.0, 0.0), math.Vec3.new(0.0, 3.0, -6.0)].to_vec(), way)
```

Step onto it: it takes you along. The stops count from where the ferry is.

## Something that hangs on something else

<!-- at hand: mut stage: rubra.scene.Stage, ferry: rubra.core.Entity, mut coins: Vec<rubra.core.Entity> -->
```blood
let gold = rubra.scene.Look { colour: rubra.core.Colour.GOLD }
let coin = stage.add(rubra.physics.Body.area(.Ball(0.4), math.Vec3.ZERO), gold)
stage.hang(coin, ferry, math.Vec3.new(0.0, 1.0, 0.0))
coins.push(coin)
```

This coin is one metre above the ferry, wherever that goes. As it is in `coins`, it is picked up like all others, and the game now has thirteen.

## Something that is only seen

A sign has no body. It is a place with a look, and here it turns by itself, half a radian a second:

<!-- at hand: mut stage: rubra.scene.Stage -->
```blood
let sign = stage.add_place(math.Vec3.new(0.0, 3.5, -10.0))
let board = rubra.physics.Shape.Box(math.Vec3.new(1.0, 0.4, 0.05))
stage.looks.insert(sign, rubra.scene.Look { form: .Shape(board), colour: rubra.core.Colour.BLUE })
stage.give_spin(sign, math.Vec3.new(0.0, 0.5, 0.0))
```

## What only your game knows

The stage does not know what a coin is worth. Keep that in a `Store`, which has a value for each thing that you give one to:

<!-- at hand: mut stage: rubra.scene.Stage, coin: rubra.core.Entity, mut points: u64 -->
```blood
let worth: rubra.core.Store<u64> = rubra.core.Store.new()
worth.insert(coin, 10)

// And in the loop, where a coin is picked up:
if worth.get(coin) is .Some(more) { points += more }
// Behind all of that. `gone` has everybody who was taken away.
for one in stage.gone { worth.remove(one) }
```

What `add` gives back is an `Entity`: a number that stands for one thing, and that no other thing gets afterwards.

## Try this

Let time go half as fast while Shift is held. `stage.advance` takes the seconds that shall go by. You see that it is right when the crates fall as if under water, and the hero runs as slowly.
