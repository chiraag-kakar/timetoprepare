---
tags: ["consistent hashing", "eviction", "replication", "hot key"]
sources: [["Azure Architecture Center: cache-aside", "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"], ["Redis: key eviction", "https://redis.io/docs/latest/develop/reference/eviction/"]]
---

**The question.** Design something like Redis Cluster or Memcached: get and put in about a millisecond, with 1 million requests a second.

## What we need
**Functions**
- `get(key)`, `put(key, value, lifetime)`, `delete(key)`.

**Qualities**
- Answer in about 1 ms.
- Grow by adding machines.
- If a machine fails, only a small part is affected.
- Data may be lost, because it is a copy. The truth is in the database.

## The numbers
- 1 million per second · 1 KB = **1 GB per second**. A network card with 10 gigabits manages 1.25 GB per second. One machine is therefore not enough.
- 500 GB of data at 64 GB per machine, of which 50 can be used: **10 machines**, 20 with a copy of each.
- So each machine gets about 100,000 requests per second. This is feasible.

## The design

```diagram
a (0,1) App
x (1,0) Map
p (2,0) Node 1
q (2,1) Node 2
r (3,0) Copy 1
s (3,1) Copy 2
d (2,2) Database
a -> x
a -> p
a -> q
p -> r
q -> s
a -> d
```

All keys are divided into 16,384 **slots**: slot = hash(key) mod 16,384. A small table says which machine has which slot.

**Reading**
1. The client library in the application knows the table. It calculates the slot and asks the right machine **directly**, without a detour.
2. Found: done, in under a millisecond.
3. Not found: the application asks the database, and stores the result in the cache with a lifetime.

**Writing**: change the database, then **delete** the key in the cache.

**Within one machine** there is a hash table for finding, and an order for throwing away.


## The interface and the data

### The interface

```wrap
get(key)
set(key, value, ttl)
delete(key)
get_many(keys)
```

### Data tables

```wrap
in memory: hash table key → entry(value, expiry, links for eviction)
cluster map: slot → primary, replica, with a version number
```

## Going deeper
**What is thrown away when it is full?** Usually whatever was not used for the longest time (**LRU**). An exact order would have to be changed with every read. Redis therefore only takes a few random keys and removes the oldest of them. This is almost as good. **LFU** (least often used) is better if a large report reads many things exactly once.

**Expiry.** Two methods together: when reading, check whether the entry is too old. In addition, take samples in the background and delete expired ones.

**A machine is added.** It gets some slots. During the move, the old machine says "this one is already over there", and the client updates its table. Without copying, these keys would simply be missing for a moment and put load on the database.

## When something fails
- **Many keys expire in the same second**: add a random part to each lifetime.
- **The entire cache is empty after a restart**: let in only part of the traffic at first, and fill it slowly. Otherwise the database is overrun. Ask yourself honestly whether your system can survive without a cache.

## Common wrong answers
- `hash(key) % servers`. One more server moves almost all keys.
- No plan for the moment when a popular key expires and 10,000 requests go to the database.
- Treating the cache as the truth.

## Interview questions
**One key gets 10 percent of all traffic.** That is 100,000 requests per second for one key on one machine. More machines do not help, because a key lies in only one place. Solutions: 1. Keep it in the **memory of the application** for one second. With 200 servers, 100,000 requests become 200. This is usually the best solution. 2. Store several copies, `key#1` to `key#10`, and read a random one. When changing it, delete all ten.

**A node dies. How much of the cache do you lose?** With 10 machines: a tenth. If there is a copy, it takes over after a few seconds, and only the last changes that had not yet been copied are missing. Without a copy, the hit rate falls from, for example, 95% to 85%. That sounds harmless, but the database suddenly gets 15% instead of 5%, so **three times** as many requests. Plan for this.

**5,000 requests ask for the same missing key. What happens?** All of them would go to the database. So only one gets the permission to load it, and the others wait a moment or get the old value.

**Redis or Memcached?** Memcached is simple and uses several processor cores. Redis offers more: lists, sorted sets, copies, storage on disk. If in doubt, Redis.

## What is expected at each level

**Mid.** Look-aside caching with TTL, sharding by hash, and a sensible rule for eviction.

**Senior.** Covers stampedes, hot keys, races between fill and delete, and what the database sees when a cache node dies.

**Architect.** Asks if the system survives a cold cache at all, sets hit rate as a capacity number, and gives rules for teams that share the cluster.
