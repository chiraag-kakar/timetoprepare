---
tags: ["token bucket", "sliding window log", "factory"]
sources: [["Azure Architecture Center: rate limiting pattern", "https://learn.microsoft.com/en-us/azure/architecture/patterns/rate-limiting-pattern"]]
---

**The question.** Write a rate limiter class: `allow(key)` returns true or false. Make it testable without waiting.

## Requirements
- A separate limit for each caller.
- Short peaks are allowed.
- Correct with several threads.
- A test must not have to sleep.

## The classes
- **Rule** (interface): `allow(now)`.
- **TokenBucket**: a bucket with tokens.
- **Window**: remembers the times of the last calls.
- **Limiter**: one rule for each key, plus a function that creates new ones.

```classes
L (1,0) Limiter
R (1,1) Rule
B (0,2) TokenBucket
W (2,2) Window
K (2,0) Clock
L has R
L uses K
B is R
W is R
```

## How we get there
**Counter per minute**: simple, but 100 calls at 0:59 and 100 at 1:00 are 200 in two seconds.

**Store all times (sliding window)**: exact, but with a limit of 10,000 you store 10,000 times per caller.

**Token bucket**: tokens fall into a bucket at a steady speed. Each call takes one. Only **two numbers** per caller, and peaks are possible up to the size of the bucket.

Nobody has to fill the bucket with a timer. At each call, calculate how many have been added since the last time.

## The complete code
[[class-design]]

## Walk through an example
Size 3, 1 token per second, full at the beginning.

- Second 0: three calls: allowed, 3 → 0.
- Second 0: fourth call: refused.
- Second 1.5: 1.5 tokens added. Allowed, 0.5 left.
- Second 1.6: 0.6. Refused.
- Second 100: calculated 99 tokens, but the bucket holds only 3. So 3.

The upper limit in the last line is important. Without it, somebody could save up for a night and then send thousands.

## What typically breaks, and a test for it
A counter per minute, limit 100. Somebody sends 100 at 10:00:59 and 100 at 10:01:00. That is 200 within a second, and both minutes are within the limit. The token bucket prevents this. Its own trap: `tokens += seconds * rate` with whole numbers. If somebody calls every 100 ms and you round down to 0 seconds each time, but still set "last time" to now, there is never a new token. Only move the time on by what you have really credited. And test with a clock that you set yourself.

## Interview questions
**Make it testable without waiting.** Do not ask for the time **inside** the class, but pass it in from outside: `allow(key, now)`, or give the class a clock object. In a test you say `now = 0`, `now = 100` and check immediately. The general rule: whatever makes a test slow or random (time, chance, network) is passed in.

**Is it safe with several threads?** "Calculate, check, subtract" must be one step. A lock for each bucket is better than one for all, because different callers then do not wait for each other. For creating a new bucket you briefly need a common lock.

**Millions of callers. Does the memory overflow?** Remove those who have not been here for a long time. A bucket that has had time to fill up completely is the same as a new one, so nothing is lost.

**Different limits for different customers?** The limiter gets a function that creates the right rule for a key. This is a **factory**.

**How does the caller know when to come back?** Return more than true or false: also how long it takes until the next token. For 0.6 tokens and 1 per second: 0.4 seconds.

## The same question at large scale
One limit that applies over 100 servers.

```diagram
u (0,1) Callers
g (1,1) Gateways
c (2,0) Counters
r (1,0) Rules
s (2,1) Services
m (2,2) Watching
u -> g
r -> g
g -> c
g -> s
g -> m
```

The two numbers are then in Redis, and a small script does the calculation in one step. If Redis fails, a rough local limit applies. The details are on the page "Design a distributed rate limiter".
