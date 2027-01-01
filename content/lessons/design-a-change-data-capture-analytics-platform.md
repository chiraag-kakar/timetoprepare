---
tags: ["snapshot", "log position", "tombstone", "reconciliation", "freshness"]
sources: [["DBLog: a watermark based CDC framework (Netflix)", "https://arxiv.org/abs/2010.12597", "2020"], ["Debezium for PostgreSQL", "https://docs.redhat.com/en/documentation/red_hat_build_of_debezium/2.3.4/html/debezium_user_guide/debezium-connector-for-postgresql", "version 2.3"]]
---

**The question.** The orders are in a PostgreSQL database with 2 TB and 5,000 changes per second. The analysts want to ask questions about them, at most one minute behind. The shop must not notice anything, and the finance department wants proof that the numbers are right.

## What we need
- Every change arrives: inserts, updates **and deletes**.
- At most one minute behind, and visible if it takes longer.
- The load on the main database has a fixed upper limit.
- Everything can be loaded again.
- Regular proof that both sides agree.

## The numbers
5,000 changes per second · 1 KB = 5 MB per second = **430 GB a day**. For the first copy of 2 TB at a gentle 50 MB per second: about **11 hours**. So during the first copy, 200 million changes happen. This is the core of the problem.

## The basic idea: read the diary, not the tables
You could ask every minute: "What has changed?" But this disturbs the database, misses rows that changed twice, and never sees deleted ones.

The database already writes each change into its [write-ahead log](/lessons/transactions-acid-and-write-ahead-logs), in the right order. **Change data capture** (CDC) reads this diary. It costs little, and nothing is missing.

## The design

```diagram
d (0,0) Main DB
c (1,0) Log reader
l (2,0) Event log
w (3,0) Loader
s (0,1) Snapshot
a (3,1) Analytics
r (1,1) Compare
m (2,1) Schemas
d -> c
c -> l
l -> w
w -> a
s -> c
m -> w
a -> r
```

1. The **log reader** connects like a replica and reads each change: old values, new values, position in the log.
2. It writes them into the **event log** (Kafka), with the primary key as the key. So all changes to one order stay in order.
3. The **loader** collects them for 30 seconds and writes them in one batch, because an [analytics store](/lessons/column-stores-and-analytics) does not like single rows.
4. First into a **raw table** to which rows are only added. From this, the **current table** with one row per key is built.
5. Every hour, **compare** checks both sides.

## The interface and the data

### The interface

```wrap
POST /tables/{name}/capture → 202
POST /tables/{name}/resnapshot {from_key, to_key}
GET /tables/{name}/status → {lag_seconds, last_position, last_check}
POST /replays {table, from_position}
```

### Data tables

```wrap
change(table, key, op: insert|update|delete, before, after, position, committed_at, schema_version)
raw_orders(all changes, only added, by day)
orders(key, columns…, position, deleted) one row per key
checkpoint(table, partition, position) saved together with the data
check(table, bucket, rows_source, rows_target, sum_source, sum_target, at)
```

## The first copy, without a gap
The dangerous moment is the change from the copy to the stream. If you begin the stream after the copy, you miss everything that happened during these 11 hours. If you do it the other way round, old values may overwrite new ones.

The solution for a short copy:
1. Note the position in the log: 1000.
2. Copy all tables as they were at this moment.
3. Read the log from **1000**, and not from the end of the copy.

Some changes now arrive twice: in the copy and in the stream. This is no problem if each row carries its position, and this rule applies: **a smaller position never overwrites a larger one.**

For 2 TB, however, keeping the database at one moment for 11 hours is harmful, because it cannot clean up during this time. So copy in **pieces** of, for example, 10,000 rows, while the stream is running. Before and after each piece, a mark is written into the log. If a row appears in the stream between the two marks, the version from the stream is newer, and the one from the piece is thrown away. This idea comes from Netflix (DBLog). You can pause it and continue it at any time.

## Going deeper
**Deletes.** A deleted order arrives as an event with the key and "deleted". The current table keeps the row with `deleted = true`, so that a late, old change does not bring it back to life. Such a mark is called a **tombstone**. It is only removed after a few days. If somebody has the right to be forgotten, the values in the raw table also have to be deleted.

**Schema changes.** A new, optional column: the loader adds it, and old rows have an empty value. A renamed column looks like "one gone, one new": agree on it beforehand, and serve both for a while. A changed type: write into a new column. Each event carries the number of its schema, so that old events remain readable. The [schema check](/lessons/design-an-event-ingestion-pipeline) runs **before** the change in the main database, and not after it.

**Loading again.** The loader made a mistake for three days. Correct it, set it back to the old position, and build a **second** current table from the raw data. Compare both and then swap them. The analysts notice nothing.

**The load on the source.** Three limits: the reading speed of the copy, a maximum of one log reader, and an alarm for the size of the stored log. This last one is important: if the reader stands still, PostgreSQL keeps the log for it until the **disk of the shop** is full. So set a maximum size. If in doubt, give up the copy and not the shop.

## How do you prove that it is right?
- **Freshness**: the main database writes a small row with the time every 10 seconds. If it arrives on the other side, the difference is the real delay, through all stations. Display it above each report.
- **Completeness**: divide the keys into 1,000 groups. For each one, compare the number of rows and a sum on both sides, at the same log position. If a group differs, compare only this one row by row, and load it again.
- **Meaning**: the finance department has its own number, for example the daily sales. If it differs, it is usually a rule and not a missing row: with or without tax, which time zone?

## When something fails
- **The log reader fails for an hour.** It continues at its last position. The log in the main database grows meanwhile, so this is the alarm to react to.
- **The loader crashes after writing, but before saving its position.** It writes the batch again. Because the position is stored in the row, nothing changes.
- **The main database switches to its replica.** The position must also be valid there. Test exactly this. If it is lost, only a new copy helps.

## Interview questions
**Why not simply let the analysts use a replica?** For small amounts, do exactly that. It is the cheapest solution. The limit is reached when their questions take minutes, when they need data from several systems, or when they want to see the past and not only the present state.

**The application could send the events itself. Why the log?** Then it writes to two places, and one of them can fail. In addition, a manual correction in the database would be missing. If you want to publish events with a business meaning, such as "order cancelled", use the [outbox](/lessons/transactional-outbox-and-change-data-capture) and read it with the same log reader.

**An update changes the amount from 100 to 120. How does the daily total become right?** Not by adding. Either calculate it again from the current table, or take off the old value and add the new one. This is why the event contains **both** values.

**When is this design too much?** If "yesterday evening" is fresh enough. Then a nightly copy is simpler, cheaper and easier to repair. Ask what somebody would decide differently with fresher data.

## What is expected at each level

**Mid.** Reads the change log and not the tables, loads in batches, and handles deletes.

**Senior.** Closes the gap between snapshot and stream, makes loading repeatable, handles schema changes, and compares both sides.

**Architect.** Agrees on contracts with the owners of the tables, promises freshness per table, limits the load on the source, and decides which data must not be copied at all.
