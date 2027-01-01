---
tags: ["geohash", "H3", "dispatch", "state machine"]
sources: [["H3: hexagonal index", "https://h3geo.org/docs/"]]
---

**The question.** Design the matching of Uber: riders ask for a journey, drivers nearby get an offer, and one accepts.

## What we need
- Show and find free drivers nearby.
- Assign a driver to a request within a few seconds.
- A driver never gets two journeys at the same time.
- Good for everybody: short waiting times in total.

## The numbers
1 million active drivers report their position every 4 seconds: **250,000 updates per second**. Journeys: 20 million a day = 230 per second, 1,000 at peak. Positions are therefore frequent and unimportant, journeys rare and important. Treat them differently.

## The design

```diagram
d (0,0) Drivers
g (1,0) Map cells
r (0,1) Ann
m (1,1) Matching
e (2,1) Drive time
t (2,0) Rides
d -> g
r -> m
m -> g
m -> e
m -> t
```

**Positions**
1. The driver's phone sends its position.
2. A server for this area keeps it in **memory**, sorted into cells of the map (hexagons, H3). No database for each update.

**Request**
1. Ann orders. The request is stored with the state "searching".
2. Look for free drivers in her cell and the neighbouring cells.
3. Calculate the **driving time** for the nearest 20 and not the straight distance. A driver on the other side of the river is far away.
4. Collect all requests in the area for about 2 seconds and find the best assignment **for all together**.
5. Reserve the driver and send the offer. They have 15 seconds.
6. Accepted: the journey is created. Refused or no answer: free the driver, next one.


## The interface and the data

### The interface

```wrap
POST /rides {from, to, type} with Idempotency-Key
POST /offers/{id}/accept
driver stream: location every 4 s
```

### Data tables

```wrap
rides(id, rider, driver, state, version)
offers(id, ride, driver, expires_at, state)
in memory: cell → available drivers
driver_state(driver, state, version)
```

## Going deeper
**Why collect and not immediately take the nearest?** An example: driver X is 1 minute from Ann and 2 from Ben. Driver Y is 2 minutes from Ann and 10 from Ben. If Ann orders first and gets X, Ben waits 10 minutes: 11 in total. Better: Ann gets Y and Ben gets X: 2 + 2 = 4 in total. Waiting two seconds pays off.

**One driver, one journey.** The change from "free" to "offered" happens with a condition in one place: `UPDATE driver SET state='offered' WHERE id=7 AND state='free'`. Only one can succeed. The offer has an end time. If the phone does not answer, the driver becomes free again automatically.

**A journey is a chain of states**: searching, offered, accepted, driver has arrived, under way, finished, paid, or cancelled. Only allowed transitions are possible. Each one is stored.

**Dividing by area.** Each city is independent. If one fails, the others continue. Busy cities are divided further. At borders, look into the neighbouring area too.

## When something fails
- **The server for an area crashes**: another one takes over. After about 4 seconds, all positions are there again, because the phones keep sending.
- **The driver loses the network after accepting**: the journey remains stored. After a few minutes without a sign, look for another one.

## Common wrong answers
- The nearest driver as the crow flies.
- First come, first served for each request on its own. Together everybody waits longer.
- Writing every position into a database.

## Interview questions
**Many requests, few drivers. What do you do?** Higher prices bring more drivers and reduce demand. Calculate for each cell the ratio of requests to free drivers, smooth it over a few minutes, and set a maximum. Show the price **before** ordering. Stop it in emergencies.

**How do you test a better algorithm?** Not with half of the riders each, because both groups use the same drivers and influence each other. Change over by city and time: in one hour the old one, in the next the new one, and compare.

**Is "shortest total waiting time" fair?** Not necessarily. People in outer areas could wait for a very long time, and some drivers could get only bad journeys. So give additional weight to requests that have already waited, and look at the worst values and not only at the average.

**How do you stop drivers from being overwhelmed with offers?** One offer at a time, and take into account how likely it is that they will accept.

## What is expected at each level

**Mid.** Driver locations in a geo index, a search of the nearest, and states of a ride.

**Senior.** Prevents double booking, handles offers that end, groups requests, and splits by area.

**Architect.** Treats prices as the balance of supply and demand, keeps a city working alone if others fail, and tests new matching rules by area and time.
