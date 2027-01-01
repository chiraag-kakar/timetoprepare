---
tags: ["state machine", "strategy", "decorator"]
sources: [["Java design patterns: decorator", "https://java-design-patterns.com/patterns/decorator/"], ["Java design patterns: state", "https://java-design-patterns.com/patterns/state/"]]
---

**The question.** Design Uber at class level: drivers, trips, matching and pricing.

## Requirements
- Request a trip. A free driver nearby is assigned.
- Start, end, pay. In the right order only.
- The way of choosing and the price should be exchangeable.
- A driver never has two trips.

## The classes
- **Driver**: name, position, free or not.
- **Trip**: rider, driver, start, state. Can do `go(next)` and refuses wrong steps.
- **Matcher** (interface): chooses a driver. **Nearest** takes the closest.
- **Fare** (interface): calculates the price. **BusyFare** wraps another one and multiplies it.
- **Rides**: connects everything. Can do `ask`, `start` and `finish`.

```classes
R (1,0) Rides
D (0,0) Driver
T (2,0) Trip
M (0,1) Matcher
F (2,1) Fare
N (0,2) Nearest
B (2,2) BusyFare
R has D
R has T
R uses M
R uses F
N is M
B is F
B has F
```

## How we get there
**What will change?** How a driver is chosen (today the nearest, tomorrow the best rated), and how the price is calculated. Both go behind an interface.

**What must never happen?** That a trip ends before it has begun. So there is a small table of permitted steps:

- asked: driving or cancelled
- driving: done
- done and cancelled: nothing more

Everything else is an error. The table is easier to read and check than many `if`s.

## The complete code
[[class-design]]

## Walk through an example
Drivers: D1 at (0,0), D2 at (5,5), both free. Ann asks from (1,1). We measure along the streets, so the steps left or right plus the steps up or down: D1 is 2 away, D2 is 8. So D1. In the same step, D1 is marked as busy. Ben asks from (0,1): D1 is busy, so D2. Ann's trip starts and ends 10 km away. The base is 3.00 and each km costs 1.20: 3 + 10 · 1.20 = 15.00. In the evening, `BusyFare` takes 150 percent of it: 22.50. D1 is free again, now at the new place.

## What typically breaks, and a test for it
Two riders get the same driver, because "is he free?" and "take him" are two steps. Change the state in one step: `if state == FREE then state = OFFERED`. Only one of them succeeds. Then the forgotten way back: the driver does not answer, and nobody sets him to FREE again. After a day, a quarter of all drivers are invisible. Each temporary state needs a time limit. Draw all states with their arrows, and ask at each one: how does somebody get out of here if **nothing** happens?

## Interview questions
**Two riders, one driver. How do you prevent a double assignment?** Choosing and marking as busy must happen within one lock. If they were separate, two threads could both choose D1 before one of them marks it.

**The driver refuses.** A new state **offered**, with a time limit of 15 seconds. If they refuse or do not answer, the trip goes back to "asked", and the matcher chooses again, without this driver.

**Why does BusyFare wrap another fare?** So it can be combined with any other: `BusyFare(NightFare(NormalFare))`. This is the **decorator pattern**. The alternative would be a separate class for each combination.

**Shared trips?** The trip then has several riders and a list of stops. The matcher compares how large the detour would be.

**10,000 drivers: is going through the list still fast enough?** No. Put the drivers into cells of a map, and only look in your own cell and its neighbours. This change is within the `Matcher`.

## The same question at large scale
1 million drivers report every 4 seconds: 250,000 per second.

```diagram
r (0,0) Rider
d (0,2) Driver
w (1,1) Gateways
l (2,2) Places
m (2,1) Matching
t (3,1) Trips
p (3,0) Pricing
r -> w
d -> w
w -> l
w -> m
m -> l
m -> t
m -> p
```

- Positions live only in memory, divided by area. If a server crashes, all positions are there again after 4 seconds.
- Trips are stored in a database and are never lost.
- One driver, one trip: a write with the condition "only if still free".
- The detailed answer is on the page "Design ride matching".
