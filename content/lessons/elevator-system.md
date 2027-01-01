---
tags: ["SCAN algorithm", "strategy", "scheduling"]
sources: [["Java design patterns: state", "https://java-design-patterns.com/patterns/state/"]]
---

**The question.** Design an elevator system for a building with several cars. People call from a floor (up or down), or press a floor inside.

## Requirements
- Several cars.
- A car collects people on its way and does not turn back halfway.
- Choosing which car comes should be exchangeable.

## The classes
- **Elevator**: knows its floor, its direction and its stops. Can do `add(floor)` and `step()`.
- **Controller**: knows all cars. Can do `call(floor, direction)`.
- **Picker** (interface): chooses a car. **Nearest** is one version.

```classes
C (1,0) Controller
E (1,1) Elevator
P (2,0) Picker
N (2,1) Nearest
C has E
C uses P
N is P
P uses E
```

## How we get there
"First called, first served" sounds fair, but the car would go from 1 to 9, to 2, to 8, and would drive past waiting people.

Better: continue in one direction as long as there are stops ahead. Then turn round. This is how a bus drives its route. The method is called **SCAN**, and hard disks used it as well.

The stops are a **set**. If somebody presses the same button five times, it is still one stop.

## The complete code
[[class-design]]

`step()` moves everything by one unit of time. This makes testing very easy: you call it ten times and do not have to wait ten seconds.

## Walk through an example
The car is at floor 2, going up, with stops 5 and 9. Somebody presses 4, and somebody on floor 1 calls. The stops are now {1, 4, 5, 9}. It continues upwards: 3, 4 (door opens), 5 (door opens), 6, 7, 8, 9 (door opens). There is nothing above, so it turns: down to 1.

## What typically breaks, and a test for it
Only one direction of thinking: "always send the nearest car". Somebody waits on floor 20, and new calls keep coming from floors 1 to 5. The car never gets to the top. With SCAN, it goes on in one direction until nobody is left there, so everybody waits at most one round trip. With 20 floors at 2 seconds plus 6 stops at 8 seconds: 2 · 40 + 48 = about 130 seconds in the worst case. Test exactly this: a stream of calls at the bottom and one at the top.

## Interview questions
**How do you choose which car answers a call?** For each car, estimate how long it takes to get there. If it stands still: the distance. If it is moving towards you in the desired direction: also the distance. If it is moving away: the way to its last stop and back. Choose the smallest value. This is the `Picker`. The code above uses a simpler version: the distance, plus a penalty of 100 if the car is moving away. Another version could take into account how full the cars are, or let some sleep at night.

**Somebody wants to go down, but the car is going up.** The call contains the direction. A car going up does not stop for them, otherwise they would travel in the wrong direction first. It collects them on the way back.

**Can anybody wait forever?** Not with SCAN, because the car reaches both ends again and again. With "always the nearest stop", somebody on floor 20 could wait forever while everybody is moving between 1 and 3.

**What about doors, overload and fire alarm?** Give the car a **state**: moving, door open, out of order, fire. Each state allows only certain actions. In the event of a fire, all go to the ground floor and stay there.

## The same question at large scale
Here it is about monitoring lifts in 10,000 buildings. The most important decision: **the lift always drives on its own**. No command from the internet may move it.

```diagram
l (0,1) Lift
g (1,1) Gateway
q (2,1) Stream
t (3,0) History
a (3,1) Alerts
m (3,2) Mechanics
w (2,0) Live view
l -> g
g -> q
q -> t
q -> a
a -> m
q -> w
```

40,000 lifts report every second: floor, doors, temperature of the motor. A box in the building collects this and stores it if the internet fails. A stream distributes the messages to a live display, to a history and to a program that looks for signs of wear. If a door closes more slowly every day, it sends a mechanic **before** it gets stuck.
