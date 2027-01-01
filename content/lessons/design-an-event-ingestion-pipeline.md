---
tags: ["Kafka", "partition", "back-pressure", "late events"]
sources: [["EDPB: pseudonymised data", "https://edpb.europa.eu/news/news/2025/edpb-adopts-pseudonymisation-guidelines-and-paves-way-improve-cooperation_en", "2025"]]
---

**The question.** Design a pipeline that takes in 1 million events a second (clicks, views, errors) from many programs and makes them queryable within a minute.

## What we need
- Take in events and never slow down the sender.
- Lose nothing after confirming it.
- Count every event once.
- Reports are at most one minute behind.

## The numbers
1 million per second · 500 bytes = 500 MB per second = **43 TB a day**. Compressed, about 6 TB. If one partition of the log takes 5 MB per second: at least 100 partitions, so plan 200.

## The design

```diagram
a (0,0) Apps
c (1,0) Collector
l (2,0) Log
w (2,1) Workers
d (1,1) Columns
r (3,0) Raw data
a -> c
c -> l
l -> w
w -> d
l -> r
```

1. **The app** collects events for a few seconds and sends them as a compressed batch. If the network is gone, it keeps them.
2. **The collector** checks who is sending and whether the form is right, writes the batch into the log, and only then says "received".
3. **The log** (Kafka) is the heart. It keeps everything for seven days. Whoever needs the events reads them at their own speed.
4. **Workers** clean up, add things (country from the IP address), and remove duplicates.
5. They write files or batches into a **column database**. Reports query there.
6. In addition, the unchanged raw data goes to cheap storage. If a mistake is found, you can calculate everything again.

Why the log in the middle? If the database fails for an hour, the log simply continues to collect. Without it, all senders would have to wait.


## The interface and the data

### The interface

```wrap
POST /events (batch, each with event_id and schema version) → 202
GET /schemas/{name}
POST /replays {from, to, target}
```

### Data tables

```wrap
log partitioned by user or device
events(day, name, event_id, user_id, event_time, received_at, payload) columnar files
schemas(name, version, fields)
```

## Going deeper
**Exactly once.** Networks repeat things, so each event arrives **at least** once. Each event gets a unique id at the sender. Workers save their result **together with** the position in the log. After a crash, they continue exactly there. Or they write files whose name contains the position. Writing them twice then simply overwrites them.

**Late events.** A phone without a network sends yesterday's events today. Count by the time at which it **happened**. Correct the last few days again every night.

**Changing forms.** Twenty teams depend on the events. A **schema registry** knows each form and allows only compatible changes: new optional fields yes, changed meaning no. Faulty events go into a separate queue, with a message to the owner.

**Uneven keys.** If you divide by customer, the largest one fills one partition. For large customers, add a random part to the key.

## When something fails
- **Ten times the traffic at noon**: the log absorbs it, and the workers catch up. The most important measured value is their backlog in minutes.
- **A faulty worker wrote nonsense**: repair it, set the position back, calculate again.
- **Too much for the log**: the collector answers 429, and the apps wait and send later, or leave out unimportant events.

## If the source is a database
Here, programs send events. If the data is already in a transactional database, read its change log instead. The page about the [change-data-capture platform](/lessons/design-a-change-data-capture-analytics-platform) shows the first copy, deletes, and the proof that nothing is missing.

## Interview questions
**Why not write directly into the database?** With 1 million individual inserts per second, it would collapse. It wants large batches. And if it fails, the events would be lost.

**How do you delete the data of one person?** Difficult, because it is in many copies. Store only a pseudonym in the events. The connection to the person is in one table. If you delete it there, the events can no longer be connected directly. But careful: this does **not** automatically make them anonymous. As long as somebody can be recognised from the rest, for example from an IP address, a device number or an unusual pattern of places, it is still personal data. So also remove or coarsen such fields, and let your data protection officer decide. In addition, let raw data expire after a fixed time.

**How do you notice that events are missing?** Each sender numbers its batches, and gaps are visible. In addition, compare the number of orders in the main database with the number of order events.

**A minute is too slow for one team. What now?** They read directly from the log with their own stream program. The others notice nothing.

## What is expected at each level

**Mid.** Collector, durable log, consumers that write to a warehouse, and removal of duplicates by id.

**Senior.** Handles offsets with output, late data, skewed keys, replay, and back pressure to the clients.

**Architect.** Puts owners and contracts on the data, controls cost per event, and plans deletion of one person's data across all copies.
