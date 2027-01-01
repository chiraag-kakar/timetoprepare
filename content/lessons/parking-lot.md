---
tags: ["strategy", "encapsulation", "mutex"]
sources: [["Java design patterns: strategy", "https://java-design-patterns.com/patterns/strategy/"]]
---

**The question.** Design a parking lot with several vehicle sizes, tickets and pricing. A motorbike, car or truck gets a suitable free spot when it arrives. When it leaves, the price is calculated.

## Requirements
- Three sizes of vehicles and spots. A small vehicle may use a larger spot if necessary.
- On arrival: a ticket with the spot and the time.
- On leaving: calculate the price, free the spot.
- If it is full, refuse.

## The classes
- **Spot**: knows its number and size.
- **Ticket**: knows the number plate, the vehicle size, the spot and the start. It never changes.
- **Pricing** (interface): `price(hours, size)`. Two versions: **Hourly** and **DayPass**.
- **ParkingLot**: knows the free spots, the open tickets and the price rule. Can do `park` and `leave`.

```classes
L (1,0) ParkingLot
S (0,0) Spot
T (2,0) Ticket
P (1,1) Pricing
H (0,2) Hourly
D (2,2) DayPass
L has S
L has T
L uses P
H is P
D is P
```

## How we get there
The simplest version is a list of all spots, which you go through until one is free. With 1,000 spots, that is up to 1,000 steps for each car, and it ignores the size.

Better: a pile of **free** spots for each size. Taking one is a single step. If the pile for cars is empty, look into the one for trucks.

A **map** from number plate to ticket makes leaving just as fast.

## The complete code
[[class-design]]

## Walk through an example
There are 1 bike spot, 1 car spot and 1 truck spot. Car A arrives: the pile for cars is not empty, so it gets this one. Car B arrives: the car pile is empty, look further at trucks: free, so it gets this spot. Car C: everything from "car" upwards is empty, the answer is "full", although the bike spot is still free. A leaves after 2.5 hours: 3 hours started, at 2 each, so 6. Its spot returns to the pile for cars.

## What typically breaks, and a test for it
Two gates sell the **last** place. Both ask `free.size > 0`, both get yes, both take one. The second car stands in front of a full car park. Searching and taking must be one step under one lock. Test it: 10 places, 100 threads that all park at the same time. Exactly 10 may succeed, and the set of free places must be empty and not negative. The second error only shows in winter: a ticket from 1:30 to 2:15 in the night when the clock is set back. Always calculate with UTC and never with local time.

## Interview questions
**Now there are two gates.** Two cars can arrive at the same moment. Without protection, both threads see the same last spot and both take it. So "look and take" must happen within one **lock**. The same applies to leaving. The lock is held only for microseconds, so it does not slow anybody down.

**Now prices change at weekends.** This is why the price is behind an interface. Write a new class `WeekendPricing` that contains the normal rule and multiplies on Saturdays and Sundays. It needs the start and end time and not only the number of hours, so extend the interface accordingly. `ParkingLot` remains unchanged.

**The nearest spot to the lift?** Replace each pile by a heap sorted by distance. Taking then costs O(log n).

**Why not a class for each vehicle?** Because a bike, a car and a truck differ here only in one number. If they later behave differently, you can still do it.

## The same question at large scale
If the question is about 5,000 car parks with an app and booking, you design services.

```diagram
a (0,0) App
g (3,1) Gate
s (1,0) Search
b (1,1) Booking
e (2,1) Events
c (2,0) Counts
d (2,2) Database
p (1,2) Payments
a -> s
a -> b
s -> c
b -> d
b -> p
g -> e
e -> c
e -> d
```

- **Searching** reads the number of free spots from memory. It may be a few seconds old.
- **Booking** must be exact: `UPDATE lots SET free = free - 1 WHERE id = 7 AND free > 0`. If no row was changed, it is full.
- **Barriers** have to open even without internet. So each car park has a small computer with its own copy. It sends its events later, each with a unique id, so that duplicates do no harm.
- The data is divided by car park, because one never needs data from another.
