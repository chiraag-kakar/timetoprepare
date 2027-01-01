---
tags: ["anycast", "cache key", "tiered cache", "purge", "request coalescing"]
sources: [["Cloudflare: tiered cache", "https://developers.cloudflare.com/cache/how-to/tiered-cache/"], ["Cloudflare: revalidation", "https://developers.cloudflare.com/cache/concepts/revalidation/"]]
---

**The question.** Design a CDN with 200 locations around the world. It serves files and video at 100 terabits a second, can clear a file everywhere within seconds, and protects its customers' servers.

## Why
A user in Mumbai, a server in New York: 200 ms for each round trip. With a copy in Mumbai it is 5 ms. In addition, the server in New York no longer has to answer every single request.

## The numbers
- 100 Tbit/s over 200 locations = 500 Gbit/s each: about 10 machines with 100 Gbit/s at half load.
- With a **hit rate** of 95%, 5% go to the original server: 5 Tbit/s. At 99% it is only 1. So one percentage point sounds small but changes a lot.

## The design

```diagram
u (0,1) User
e (1,1) Edge
s (2,1) Shield
o (3,1) Origin
c (1,0) Control
l (1,2) Logs
n (0,0) Routing
n -> u
u -> e
e -> s
s -> o
c -> e
e -> l
n -> e
```

1. Ann's browser asks for `cdn.example/cat.jpg` and is led to the nearest location.
2. A machine there ends the encryption and applies the customer's rules.
3. It calculates the **cache key**, and from this which of the ten machines in the location is responsible. So each file is stored only once per location.
4. Found: deliver it directly.
5. Not found: ask a larger, central location, the **shield**. Only if it does not have it either does it ask the original server (**origin**).
6. The answer is stored on the way back.


## The interface and the data

### The interface

```wrap
PUT /zones/{id}/rules
POST /purge {urls | tags | all}
GET /stats?zone
headers: Cache-Control, ETag, Vary, stale-while-revalidate
```

### Data tables

```wrap
object: key hash → headers, body blocks, expires_at, tags
rule(zone, match, ttl, key_parts)
purge(id, zone, tag, at)
```

## A failure, step by step
The original server sends an error page by mistake with status **200** and `max-age=3600`.

1. Each of the 200 places fetches the front page once and gets "Database unavailable".
2. Because of the 200, it counts as correct and is stored for an hour.
3. After 2 minutes, the original server is healthy again. For an hour, the whole world still sees the error.

So: errors get a 5xx status and at most 5 seconds in the cache. Deleting everywhere must work within seconds and be **practised**. With `stale-if-error`, the old good copy is shown for a 5xx. And check from outside not only the status, but whether a certain word stands on the page.

## Interview questions
**How does a user reach the nearest location?** Two ways. **Anycast**: all 200 locations announce the **same** address to the internet. The routers choose the shortest way by themselves. If a location fails, it stops announcing, and users end up at the next one after a few seconds. **DNS**: the name is answered differently, depending on where the question comes from. You can control this more precisely, but changes take longer, because answers are cached. Many use both.

**A new video is out and nobody has it cached. What hits the origin?** Without protection: 200 locations · 10 machines = 2,000 requests for the same file, or far more. With protection, one. Within a machine, only the first request fetches the file, and everybody else waits for it (**request collapsing**). All 200 locations ask the shield, which also combines them. For big premieres, the video is distributed beforehand.

**How do you delete one file from 200 places at once?** The command goes to a central place, and from there through an open connection to all locations. Each notes "cat.jpg from before 12:00:05 is invalid". It does not have to delete the bytes immediately, but only stops using them. After a few seconds, all have confirmed. If one was offline, it catches up on the missed commands before it serves again. Often better: a new name for each version (`cat.v2.jpg`). Then you never have to delete anything.

**What is in the cache key?** Host, path, and exactly those things that change the content, for example the language or image format. If you leave **too much** in (such as `?utm_source=...`), the same file is stored a thousand times, and the hit rate falls. If you leave **out** too much, somebody gets the wrong content. In the worst case, that is somebody else's personal page. So never store answers that depend on the login, unless this is explicitly permitted.

**The original server is down. What do users see?** The old copy, even if it has expired (`stale-if-error`). An hour-old page is almost always better than an error.

**How do you serve large videos?** In pieces of, for example, 1 MB, each stored separately. If somebody jumps to the middle, only the necessary pieces are fetched.

**A location is overloaded.** It announces itself to fewer networks, and part of the users flows to the neighbours.

## What is expected at each level

**Mid.** Explains edge caches, time to live and purge.

**Senior.** Explains anycast, shields, coalescing, keys and tag purges.

**Architect.** Decides build or buy, several providers, price for each region, and code at the edge.
