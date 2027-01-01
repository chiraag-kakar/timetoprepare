---
tags: ["Paxos group", "range split", "two-phase commit", "TrueTime", "MVCC"]
sources: [["Living without atomic clocks", "https://www.cockroachlabs.com/blog/living-without-atomic-clocks/", "2022"]]
---

**The question.** Design a database with SQL and real transactions across continents, like Spanner or CockroachDB. It grows by adding machines, survives the loss of a region, and a read in one city never sees something older than what was already confirmed in another.

## The numbers that physics gives us
A round trip between continents takes 80 to 150 ms. Between nearby regions, about 20 ms. Nothing can make this faster. 100 TB in pieces of 512 MB are **200,000 pieces**.

## The basic idea
1. All rows are sorted by their key and cut into **ranges**, like the volumes of an encyclopaedia.
2. Each range has 3 or 5 copies in different places, and the copies agree by **Raft**: a write counts as soon as a majority has it.
3. Above this is a layer that translates SQL into reading and writing keys.

So the system can split, move and repair each range independently.

## How a query runs

```diagram
c (0,1) Client
g (1,1) SQL layer
l (2,1) Leader
r (2,0) Replica 1
s (2,2) Replica 2
m (1,0) Placement
t (3,1) Time
c -> g
g -> l
l -> r
l -> s
m -> l
l -> t
g -> m
```

1. The client connects to any node.
2. It translates the SQL and finds out which ranges are affected.
3. It sends parts of the work to the **leaders** of these ranges.
4. A write is copied to a majority and then confirmed.

Old versions of a row are kept for a while with their time. So a reader sees a consistent picture without blocking anybody.


## The interface and the data

### The interface

```wrap
SQL over the Postgres protocol
BEGIN … COMMIT
SELECT … AS OF SYSTEM TIME
ALTER TABLE … SET LOCALITY
admin: split, move, drain
```

### Data tables

```wrap
key = /table/primary_key/@time → row
range(start, end, replicas, leader, epoch)
txn(id, state, commit_ts, participants)
lock(key, txn_id)
```

## Rollout, cost and end
- **Rollout**: move one service that can live with slower writes. Compare results and times for a month. Never begin with the most important table.
- **Cost**: three to five copies of all data, traffic between regions, and people who understand it. Often it costs several times as much as one large PostgreSQL.
- **Owner**: the platform team operates it. But the team that owns a table decides where its rows live, because that decides how fast they are.
- **It stops making sense** as long as one strong server with replicas is enough, and that is the case for longer than most people think. Also if almost every transaction touches several continents: physics then makes every write slow.

## A failure, step by step
A bank creates account numbers in rising order and uses them as the key.

1. The keys are sorted and divided into ranges. All new rows go into the **last** one.
2. Its leader is one machine out of 500. It is at 100%, the others at 3%.
3. More machines do not help. When the range is divided, everything goes into the new last one.

This is the most frequent mistake of teams that come from PostgreSQL. Keys must be spread: a hash in front, or the customer number first and then the time. The price: reading in the order of creation now asks all ranges. Check it before the launch: draw which range each of the ten most frequent queries touches. If one name appears everywhere, you have found your bottleneck.

## Interview questions
**How is a transaction over five ranges committed?** With a **two-phase commit**. First all five prepare: write the new values provisionally, lock, answer "ready". Then the coordinator writes its decision, and everything becomes valid. The well-known weakness is that if the coordinator dies, everybody waits. Here, however, the coordinator and each participant are not single machines, but groups with several copies. If one machine dies, another one from the group knows the decision and continues.

**Clocks are never equal. How do you still order transactions?** The rule: if A was finished before B begins, A must have the smaller time. *Spanner* has very accurate clocks and knows how far they can be wrong at most, for example 4 ms. When committing, it takes the latest possible time and then **waits** until this has certainly passed everywhere. *CockroachDB* uses normal clocks with a larger possible error. If a reader finds a value that might have been written "in the future", it repeats the read with a later time. This gives a **slightly weaker promise**: for the same rows, the order is right. But if A and B touch completely different rows, B can receive the smaller time although it began later. A third reader could then see B without A. The result is still serializable, but not always in the order of real time (see [consistency models](/lessons/consistency-models-with-histories-you-can-check)).

**Which part is slow because of physics?** Every write has to reach a majority. If the copies are on three continents, this takes at least 80 ms. If they are in three nearby regions, 20 ms. Transactions with many steps back and forth multiply this. So: choose the location of the copies for each table. Customer data from Europe have their majority and leader in Europe. Tables that everybody reads and that hardly change (countries, prices) are copied everywhere, so that reading is local, and writing is slow.

**When would you advise against it?** If one normal database is enough, and this is the case for most: up to a few TB and tens of thousands of requests per second. It costs more, single queries are slower, transactions can be cancelled and have to be repeated by the program, and you have to choose the keys more carefully. It is worthwhile if you really need more writes than one machine can manage **and** transactions, or if the loss of a region must not be noticed.

**What is a bad key here?** One that rises steadily, such as the time. All new rows then go into the last range, and one machine does all the work. Put a hash or the customer at the front.

**A region fails.** With 5 copies over 3 regions, a majority remains. After a few seconds, new leaders are elected, and it continues. Nothing that was confirmed is lost.

## What is expected at each level

**Mid.** Knows sharding and copies with a leader.

**Senior.** Explains consensus for each range, two-phase commit over groups, versions and hot ranges.

**Architect.** Places data by law and by delay, knows when one Postgres is better, and calculates cost and way out.
