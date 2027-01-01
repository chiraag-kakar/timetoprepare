---
tags: ["event schema", "columnar store", "funnel"]
sources: [["Azure Architecture Center: materialized view", "https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view"]]
---

**The question.** Design Mixpanel or Amplitude: track events, build funnels ("how many of the visitors registered, and how many of those bought?"), and answer in seconds.

## What we need
- Record events: who, what, when, with properties.
- Questions with free choice: by country, device, version.
- Funnels and returning users.
- Answers in 1 to 3 seconds over billions of events.
- Data at most a few minutes old.

## The numbers
1 billion events a day · 300 bytes = 300 GB a day, compressed about 40 GB. In a year: 365 billion events, 15 TB. A question about one customer and one month perhaps touches 1 billion rows. With 100 million rows per second and core on 32 cores, this takes well under a second.

## The design

```diagram
a (0,0) Apps
l (1,0) Log
w (2,0) Workers
d (3,0) Columns
r (2,1) Raw data
q (3,1) Questions
a -> l
l -> w
w -> d
w -> r
q -> d
```

1. The app collects events and sends them in batches.
2. They go into a log (Kafka).
3. Workers check, remove duplicates and add things.
4. They are written in large batches into a **column database**, such as ClickHouse.
5. The raw data also goes to cheap storage.
6. A query service translates clicks on the page into SQL and shows the result.

The table is **sorted** by (customer, event, time). A question almost always contains the customer and the event, so everything else is skipped.


## The interface and the data

### The interface

```wrap
POST /track (batch)
POST /funnels {steps, window, group_by}
GET /retention?event=…&period=week
```

### Data tables

```wrap
events(project, day, user_hash, name, time, properties) sorted by project, name, user, time
aliases(anonymous_id, user_id)
bitmaps(project, event, day, users)
```

## Going deeper
**Why columns?** An event has 80 properties, and a question uses 3. Only these 3 are read. Similar values lie next to each other and can be compressed very well.

**Funnels.** You want to know whether **one person** did step A, then B, then C, within a week. If all events of a person are on the same server, each server calculates its people alone, and at the end you only add up. So divide by **user number**. Otherwise you would have to send huge amounts of data back and forth.

**Counting different people.** You cannot add the numbers for Monday and Tuesday, because many came on both days. Exact counting needs a lot of memory. **HyperLogLog** estimates it with about 1% error, and the sketches for the days can be combined. Tell the user that it is an estimate.

**Before and after login.** An anonymous visitor becomes Ann. Store the connection "anonymous-81 is Ann" in a separate table and apply it when querying. Do not rewrite billions of old rows.

## When something fails
- **One customer asks a gigantic question**: limits for time and rows per customer, and a separate queue for large ones.
- **Events arrive late**: the last few days are calculated again every night. Mark the current day as "not complete yet".

## Interview questions
**Two dashboards show different numbers. Why, and what do you do?** Usually because of different definitions: does "active" mean opened or bought? Which time zone? With or without employees and bots? Solution: define each number **once** in one place, as code with a name and an owner. All dashboards use this. In addition, show the definition next to the number.

**How do you make frequently used dashboards faster?** With sums prepared for each day. Reading 30 rows is quicker than a billion. But they answer only questions you knew beforehand, so keep the detailed data as well.

**Why not use the main database?** Large questions would slow down the shop, and row storage is 10 to 100 times slower for this.

**What about privacy?** Only collect what is needed, no names in events, consent, an expiry date, and a way to delete one person.

## What is expected at each level

**Mid.** A pipeline to a columnar store, daily totals, and separation from the main database.

**Senior.** Explains sort order, sharding by user, merging of identities, and estimates with a known error.

**Architect.** Balances fresh against cheap, limits what one customer can query, and builds deletion and consent into the model.
