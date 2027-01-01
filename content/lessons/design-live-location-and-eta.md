---
tags: ["geospatial index", "map matching", "stream"]
sources: [["Redis: geospatial index", "https://redis.io/docs/latest/develop/data-types/geospatial/"]]
---

**The question.** Show a driver moving on a map in real time, with an arrival time that you can trust.

## What we need
- Position of the driver on the rider's map, delayed by at most a few seconds.
- An arrival time (**ETA**) that is usually right.
- Save the battery and data volume of the phones.
- Protect the drivers' movement data.

## The numbers
1 million drivers, every 4 seconds: 250,000 positions per second. 100 bytes each: 25 MB per second = 2 TB a day for the history. But only the **newest** position is needed immediately: 1 million · 100 bytes = 100 MB.

## The design

```diagram
p (0,0) Phone
n (1,0) Newest
l (1,1) Log
m (2,0) Road
e (3,0) Arrival
a (2,1) Ann
p -> n
p -> l
n -> m
m -> e
e -> a
```

1. The phone collects points and sends them. When moving, every 4 seconds. When stationary, only every 30.
2. The newest position goes into fast memory. It replaces the previous one.
3. In parallel, all points go into a log, for history and for learning about traffic.
4. The point is assigned to a road (**map matching**).
5. Ann's app has an open connection and receives the new position.
6. Every 15 to 30 seconds, the arrival time is recalculated.


## The interface and the data

### The interface

```wrap
driver: UDP or MQTT position {lat, lng, time, speed}
GET /trips/{id}/eta
stream /trips/{id}/position
```

### Data tables

```wrap
last_position(driver, lat, lng, time) in memory
track(trip_id, time, lat, lng) appended in batches
segment_speed(segment, five_minutes, speed, samples)
```

## Going deeper
**From points to roads.** GPS is wrong by 5 to 20 metres. That can be the parallel street. So do not look at one point alone, but at the whole path: which sequence of connected roads fits best to the last points? The method behind it is usually a hidden Markov model: each point has a few candidate roads, and it chooses the most likely **chain**.

**Calculating the time.** The road network is a graph with driving times. Dijkstra over an entire country takes seconds. With **contraction hierarchies**, shortcuts between important crossings are calculated beforehand, and a query then takes about a millisecond.

The driving time of a road segment comes from three sources: vehicles that are driving there right now, the usual value for this hour and weekday, and the speed limit if there is nothing else.

Then a model learns the typical errors: "At this airport it always takes 4 minutes longer." It corrects the calculated value.

**Smooth movement.** A point every 4 seconds would jump. The app moves the car evenly between the last two points along the road. So it is always slightly behind, but it looks calm.

## When something fails
- **Tunnel**: continue at the last speed along the route, and show that it is an estimate. After a minute without a signal: "position unknown".
- **Points arrive in the wrong order**: each has a time, and older ones do not replace newer ones.
- **The route service fails**: straight distance · 1.4, divided by the usual speed.

## Interview questions
**How do you measure whether an ETA is good?** Not only the average error, because +10 and −10 would cancel each other out. Look at how often the real arrival is within 2 minutes of the prediction, and how bad the worst 10% are. Being too late is worse than being too early. And: how often did the display change? "5 minutes" for ten minutes destroys trust.

**The time jumps from 5 to 9 and back to 6. What do you do?** Smooth it. Small changes are shown gradually, large ones only if they are confirmed twice. If it really gets worse, show it honestly, with a reason if possible.

**How do you save battery?** Send several points together, use less precise methods when stationary, and send more often only near the destination.

**Who may see the position?** Ann only during her journey, and it ends with it. Employees only with a reason, and this is logged. After a few weeks, make the history coarser or delete it.

## What is expected at each level

**Mid.** Location updates into fast memory, a push to the rider, and distance divided by speed.

**Senior.** Adds map matching, live road speeds, late and wrong points, and a lower rate to save battery and cost.

**Architect.** Measures error by percentiles and not averages, knows that a changing ETA hurts trust, and limits who may see and keep movement data.
