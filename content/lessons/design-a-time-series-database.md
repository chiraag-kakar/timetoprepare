---
tags: ["delta-of-delta", "inverted index", "cardinality", "compaction", "downsampling"]
sources: [["Prometheus: naming and labels", "https://prometheus.io/docs/practices/naming/"], ["Prometheus: storage", "https://prometheus.io/docs/prometheus/latest/storage/"]]
---

**The question.** Design the storage behind a monitoring system: 10 million values a second, 100 million active series, queries for the last hour in under a second, and a year of history.

## What is stored
A **time series** is a name with labels and then pairs of time and value: `requests{service="shop", status="200"}`: (10:00:00, 5231), (10:00:10, 5298)...

What is special: writing never stops, almost nobody ever changes anything, and people nearly always ask about the most recent time.

## The numbers
- 10 million per second · 16 bytes = 160 MB per second = 14 TB a day.
- With compression to 1.5 bytes: **1.3 TB a day**, 470 TB a year.
- If one value per 5 minutes is enough for old data (instead of every 10 seconds), it becomes 30 times less.

## The design

```diagram
a (0,1) Agents
d (1,1) Router
i (2,1) Ingesters
s (3,1) Blocks
q (2,0) Query
u (1,0) Dashboards
c (3,2) Compactor
a -> d
d -> i
i -> s
u -> q
q -> i
q -> s
c -> s
```

1. A distributor sends each series to three **ingesters**, chosen by hash of its labels.
2. An ingester first writes to its log and then into memory, compressed for each series.
3. Every two hours, it makes a finished **block** from it and puts it into cheap object storage. A block contains the values and an index from labels to series.
4. A **query** asks the ingesters for the last two hours and the blocks for everything older.
5. A **compactor** combines small blocks into larger ones and calculates coarser versions.


## The interface and the data

### The interface

```wrap
POST /write (batch of labels and samples)
GET /query?expr&time
GET /query_range?expr&from&to&step
GET /labels/{name}/values
```

### Data tables

```wrap
series(id, labels)
index: label=value → sorted list of series ids
chunk(series_id, min_t, max_t, count, bytes)
block(min_t, max_t, chunks, index, tombstones)
```

## A failure, step by step
Somebody adds the label `request_id`.

1. Before: 2 million series. Now a new one is created for every request: 20,000 per second.
2. Each new one costs about 3 KB of memory for its entry. 60 MB per second, 3.6 GB per minute.
3. After 8 minutes, the first ingester runs out of memory. Its series move to the others, which then fail faster.
4. After the restart, each one reads its log, sees the same series, and fails again.

The protection must be **in front**: a limit for new series per customer and minute. Above this, refuse and say which label is to blame. In the emergency: remove this label at the entrance, restart with a cut log. And watch the number of series as closely as the memory.

## Interview questions
**How do you store a sample in about 1.5 bytes?** *Time*: values come every 10 seconds. The distances are 10, 10, 10, 11, 9. Store only the change in the distance: 0, 0, +1, −2. A 0 needs a single bit. *Value*: compare the bits with the previous value (XOR). If it is the same, the result is 0: again one bit. If it is similar, only a few bits in the middle are different, and only these are stored. This method is called **Gorilla**.

**Someone adds the user id as a label. What breaks, and where?** Each combination of labels is a separate series. With a million users, one series becomes a million. Each needs a few kilobytes in memory: several gigabytes, on **three** ingesters. They run out of memory and crash, and with them the monitoring for **everybody**. The index also becomes huge, and queries slow. Protection: a limit per team at the entrance. Whatever is above it is refused, and the team gets a clear message.

**How do you delete old data cheaply?** Data is divided into blocks by time. After a year, delete the entire block: one file operation. In a normal database you would have to delete billions of single rows, which is slower than writing them.

**A machine restarts. What about the last two hours?** They were only in its memory, but each value was written to the **log** first. When starting, it reads the log again, which takes a few minutes. During this time, the two other copies answer. So nothing is missing.

**How does a query find the right series?** With `service="shop"` and `status="500"`: for each label value there is a sorted list of series numbers, exactly as in a search engine. Intersect the two lists. For 100 million series, this takes milliseconds.

**A dashboard asks for a year over all machines.** This would be billions of values. So use the coarse version (one per hour), limit how many series a query may touch, and store finished parts in a cache.

**What happens to values that arrive late?** Accept a small window of a few minutes. Older ones go into a separate block, which is merged later.

## What is expected at each level

**Mid.** Knows append-only writes, retention and downsampling.

**Senior.** Explains compression, the label index, cardinality and blocks.

**Architect.** Sets budgets for each team, decides on own store or service, and asks which numbers anyone looks at.
