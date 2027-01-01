---
tags: ["tenant isolation", "quota", "quorum"]
sources: [["Amazon Builders' Library: fairness in multi-tenant systems", "https://builder.aws.com/content/3Eupj3d2bo4fEvlzYbICMZNhQ3B/fairness-in-multi-tenant-systems"], ["Azure Architecture Center: sharding pattern", "https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding"], ["etcd: guarantees of the watch API", "https://etcd.io/docs/v3.6/learning/api_guarantees/"]]
---

**The question.** Design an internal key-value store that dozens of teams in a company share. One team must not be able to slow down the others.

## What we need
- `get`, `put`, `delete` with a key and a small value.
- Each team has its own area, with its own rights and limits.
- Reading in a few milliseconds.
- No loss of confirmed data.

## The numbers
Say 50 teams, together 200,000 reads and 20,000 writes per second, and 10 TB of data. With three copies: 30 TB. With 1 TB per server, that is at least 30 servers.

## The design

```diagram
c (0,0) Client
m (1,0) Map
l (1,1) Leader
a (2,0) Copy A
d (2,1) Copy B
c -> m
c -> l
l -> a
l -> d
```

1. All keys are divided by hash into **partitions** of about 10 GB: 1,000 of them.
2. Each partition has three copies on different servers. One is the **leader**.
3. A small, very reliable service (with consensus) keeps the **map**: which partition is where, and who leads it.
4. The client library has a copy of the map and goes directly to the right server.
5. A write goes to the leader. It waits until two of the three copies have it, and confirms.
6. A read can choose: from the leader (**certainly up to date**) or from the nearest copy (**faster, perhaps slightly old**).

The key always contains the team: `team7/cart/42`.


## The interface and the data

### The interface

```wrap
GET /v1/{table}/{key}?consistent=true
PUT /v1/{table}/{key} if version = n
POST /v1/{table}/query {partition, range, limit}
WATCH /v1/{table}?prefix=…&after=version → stream of changes, or "too old"
```

### Data tables

```wrap
partitions(table, key_range, leader, replicas, epoch)
item(partition_key, sort_key, value, version)
usage(tenant, partition, second, units)
```

## Going deeper
**Fairness.** Each operation costs units, by size: 1 per 4 KB read, for example. Each team has booked a number of units per second. A token bucket enforces this, and it does so **on each partition**. Why there? If a team directs its entire permitted load at a single key, one server is overloaded, and all the other teams on it suffer.

Unused capacity may be lent, but it can be taken back at any time.

**Splitting without stopping.** If a partition becomes too large: copy its state to a new group, transfer the changes since then, stop writing for a fraction of a second, transfer the rest, change the map, continue. Clients with an old map get "I am no longer responsible" and load the new one.

**Watching a key.** A service wants to know when `team7/config/limits` changes. Asking every second costs a lot: 5,000 servers · 1 per second = 5,000 reads per second, nearly all for nothing. And a change is still up to a second late. So offer `watch`:

1. The client reads the value and gets its **version**, for example 41.
2. It opens a connection: "Tell me everything about `team7/config/` **after 41**."
3. The leader sends each change in order: 42, 43. The client remembers the last one.
4. The connection breaks. The client comes back with "after 43" and misses nothing.

The leader keeps only a limited history. If the client was away for too long and 43 is already gone, it gets the error "too old". Then it reads everything fresh and watches from the new version. **Whoever forgets this case has a service that silently works with old settings.**

Two protections: a client that reads too slowly is disconnected, so that its waiting messages do not fill the memory. And with thousands of watchers on one key, intermediate servers hold one connection to the leader and pass the change on.

**Leader fails.** The copies elect a new one with a higher number (**epoch**). If the old one wakes up and tries to write, it is refused because of its lower number.

## When something fails
- **A server dies**: its partitions have two more copies. New third copies are created on many other servers at the same time, so it goes quickly.
- **The map service fails**: normal operation continues with the copies of the map. Only moves and new leaders have to wait.

## Interview questions
**One team must not slow down the others. How exactly?** Four layers: a limit for each team at the entrance, a limit for each team **and** partition, fair turns in the server's queue, and very large customers on their own servers. In addition, limits for the size of values and for how many keys one request may scan.

**With 3 copies: why wait for 2?** So that one may fail without data being lost, and without the slowest one determining the speed. If you wait for all three, a single slow server stops all writes.

**What if settings are read from it by every server, millions of times?** Then do not ask over the network each time. Send changes to a small copy on each server and read from there. They may be a few seconds old. A bad setting would reach everyone at once, though, so roll it out in steps.

**How do teams know what they cost?** The units are counted per team and shown on a monthly bill. Without this, everybody orders too much.

**How does a client learn about a change without asking all the time?** It reads once, remembers the version, and watches from there. After a break, it continues from the last version it saw. If this is no longer in the history, it reads everything again.

## What is expected at each level

**Mid.** Partitioning by hash, three copies, and a limit for each customer.

**Senior.** Explains leader change with epochs, strong and weak reads, hot partitions, and online splits, and lets clients watch keys without missing a change.

**Architect.** Designs cells to limit the damage of a failure, prices the units so that they match real cost, and plans upgrades and restore per tenant.
