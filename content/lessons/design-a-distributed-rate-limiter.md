---
tags: ["token bucket", "sliding window", "Redis", "Lua script"]
sources: [["Azure Architecture Center: rate limiting pattern", "https://learn.microsoft.com/en-us/azure/architecture/patterns/rate-limiting-pattern"], ["RFC 6585: status 429", "https://www.rfc-editor.org/rfc/rfc6585"]]
---

**The question.** Design a rate limiter for a public API. Limit each customer to N requests a minute across 100 servers, and add less than 2 ms to each request.

## What we need
**Functions**
- Count requests per customer, and refuse when the limit is reached.
- Different limits for different customers and routes.
- Tell the caller when they may try again.

**Qualities**
- Very fast, because the check happens on **every** request.
- The limit applies in total and not for each server.
- If the limiter fails, the API should not fail completely.

## The numbers
Say 1 million customers and 100,000 requests per second. For each customer we store two small numbers: about 100 bytes with overhead, so **100 MB**. This fits into the memory of a single machine. A single Redis can manage about 100,000 operations per second, so we divide the customers among several.

## The algorithm: a bucket of tokens
Imagine a bucket for each customer. It has room for 100 tokens. Each second, 10 new ones fall in. Each request takes one out. If the bucket is empty, the request is refused.

So short peaks are possible (100 at once), but on average only 10 per second.

You do not need a clock that fills the buckets. Store the number of tokens and the time of the last request. When the next request comes, calculate how many have been added since then.

**Worked example**: 20 tokens left, last request 3 seconds ago. Now: 20 + 3 · 10 = 50. Take one: 49.

## The design

```diagram
c (0,1) Caller
g (1,1) Gateway
r (2,0) Counters
u (2,2) Rules
s (3,1) Service
c -> g
g -> r
g -> u
g -> s
```

1. The request reaches the gateway, which knows the customer from their API key.
2. It looks up the customer's limit in its own memory. New limits arrive every few seconds.
3. It calls a small script in Redis: fill up, check, take one.
4. Allowed: the request goes on to the service.
5. Refused: it answers immediately with 429.


## The interface and the data

### The interface

```wrap
check(key, cost) → {allowed, remaining, reset_at}
response headers RateLimit-Remaining and Retry-After
PUT /rules/{plan}
```

### Data tables

```wrap
rules(plan, route, capacity, refill_per_second)
in memory: bucket:{customer}:{route} → tokens, last_time, with an expiry
```

## Going deeper
**Why a script?** With "read, calculate, write" as separate steps, two gateways could both see the last token and both take it. Redis runs a script as one step, during which nothing else happens. The decision is **atomic**.

**Other algorithms.** A **fixed window** counts per minute: simple, but at the border between two minutes, twice the amount can get through (100 at 10:00:59 and 100 at 10:01:00). A **sliding window log** stores the time of every request: exact, but needs a lot of memory. The usual middle way estimates from the last and the current window.

**Saving the trip to Redis.** For very large amounts, each gateway fetches 50 tokens at once and hands them out itself. This is much faster, but slightly less exact.

## When something fails
- **One customer is extremely busy**: their counter is on one Redis server. The gateway can remember for a second that this customer is blocked, without asking.
- **An attack from a million addresses**: limits per customer do not help. This must be stopped earlier, at the CDN or the provider.

## Common wrong answers
- One counter per minute, without mentioning that twice the limit fits around the change of the minute.
- “Read, add one, write” in three steps. Two servers then both allow the last request.
- No answer to: what if the counter store is down?

## Interview questions
**Redis goes down. Fail open or fail closed?** "Open" means letting everybody through, "closed" means refusing everybody. For a normal API: open, with a rough limit in each gateway's own memory, and an alarm. Otherwise a helper takes down the whole product. For logins, password resets and payments: closed or a very strict local limit, because an attacker could be waiting for exactly this.

**Which headers and status code do you return?** 429 "Too Many Requests", with `Retry-After: 6` (seconds). Also useful in every answer: the limit, how many are left, and when it will be full again. So a good client can slow down by itself.

**Where do you place the limiter?** In the gateway, before expensive work happens. In addition, single services may protect themselves.

**What is the difference between rate limiting and load shedding?** A rate limit is about **fairness**: nobody gets more than their share. Load shedding is about **survival**: when the server is overloaded, it refuses something, no matter who is asking. You need both.

## What is expected at each level

**Mid.** Names a fair algorithm, keeps the counter in a shared store, returns 429 with Retry-After.

**Senior.** Explains atomic updates, clock source, hot customers, and decides fail open or fail closed for each kind of route.

**Architect.** Separates fairness between customers from protection of the servers, adds load shedding by priority, and plans who may change the rules and how fast.
