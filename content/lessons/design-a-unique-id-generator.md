---
tags: ["Snowflake", "clock skew", "ordering", "UUIDv7"]
sources: [["Python: UUID versions 6 to 8", "https://docs.python.org/3/library/uuid.html"]]
---

**The question.** Design a service that gives out unique 64-bit ids for all tables of a large product. The ids should be roughly sorted by time. It must deliver 1 million ids a second, each in under 1 ms, and keep working if a data centre fails.

## What we need
- Unique forever, no matter which machine creates the id.
- 64 bits, so that it fits into a normal whole number.
- Newer ids are larger than older ones, at least roughly.
- No central place that has to be asked for each id.

## The idea: build the number from three parts
Think of a car number plate that consists of the city, the year and a running number. Two cities can never create the same one, even if they never talk to each other.

Our 64 bits (one stays unused):

- **41 bits**: milliseconds since a chosen starting day. Enough for 69 years.
- **10 bits**: number of the machine. Enough for 1,024 machines.
- **12 bits**: a counter within this millisecond. Enough for 4,096.

This scheme is called **Snowflake** and comes from Twitter. Because the time is at the front, the ids are sorted by time.

**The numbers**: 4,096 per millisecond = 4 million per second for each machine. So a single one would be enough for the requirement. The others are for safety.

## The design

```diagram
a (0,0) Services
l (1,0) Library
c (2,0) Clock
g (0,1) Generator
r (1,1) Registry
m (2,1) Monitor
a -> l
l -> c
a -> g
l -> r
g -> r
r -> m
```

1. When starting, a generator gets its machine number from a small, reliable store (etcd), as a **lease** for 30 seconds that it renews regularly.
2. For each id: look at the clock. Same millisecond as before: counter + 1. New millisecond: counter back to 0.
3. Put the three parts together and return them.

This happens in memory in less than a microsecond. Best build it into the services as a library. Then there is not even a network call.


## The interface and the data

### The interface

```wrap
nextId() → int64
nextIds(n) → a block of ids
POST /leases {instance} → machine number and end time
PUT /leases/{number} to renew
```

### Data tables

```wrap
id = 0 + 41 bits ms since our epoch + 10 bits machine + 12 bits counter
lease(machine_no PK, instance, expires_at)
last_seen(machine_no, max_ms)
```

## When something fails
- **More than 4,096 in one millisecond**: wait for the next one.
- **etcd fails**: running generators continue until their lease ends. New ones cannot start. So choose the lease long enough.

## Common wrong answers
- “UUID” without mentioning the size and the random order in the index.
- Trusting the clock. What happens when it goes back?
- One database counter for the whole world, without a plan for its failure.

## Interview questions
**Why not an auto-increment column?** It is right for a single database: simple and reliable. With several databases, each would begin at 1, and there would be duplicates. If one database hands out all numbers, it is a bottleneck, and if it fails, nobody can create anything. You can also have the numbers given out in blocks of 1,000. This is a good and simple alternative, but then they are only roughly sorted.

**The clock of one machine jumps back by two seconds. What happens?** It would create times that already existed, with the same counters, and therefore **duplicate ids**. So the generator remembers the last millisecond used. If the clock is only a few milliseconds behind, it waits. If it is more, it refuses to work and reports an alarm. Also configure the time service so that it slows the clock down gently and does not set it back.

**How do two generators never get the same machine number?** Through the lease: a number belongs to exactly one at a time. If a generator cannot renew it, it must **stop before** it expires. And the number is only given out again after an additional safety period.

**When is a UUID good enough?** Very often. A random UUID (version 4) has 128 bits and needs no coordination at all. Disadvantages: twice as large, and random order slows down inserting into database indexes. **UUIDv7** begins with the time and removes the second disadvantage. If you do not absolutely need 64 bits, take UUIDv7.

**May customers see these ids?** Better not. They reveal the time and roughly how many orders you have. Show a second, random id to the outside.

## What is expected at each level

**Mid.** Explains the bit layout, and why a single counter does not scale.

**Senior.** Handles clock drift, leases for machine numbers, and the effect on index pages.

**Architect.** Asks who needs order at all, sets one standard for the company, and plans for the year the bits run out.
