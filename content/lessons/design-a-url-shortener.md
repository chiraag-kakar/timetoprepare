---
tags: ["hashing", "base62", "cache", "redirect"]
sources: [["MDN: redirections in HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections"]]
---

**The question.** Design a service like Bitly. A user submits a long web address and gets a short one, for example `sho.rt/aB3xK9p`. Whoever opens the short address is redirected to the long one. Links may expire. Assume 100 million new links a month and 100 reads for each write.

## What we need
**Functions**
- Create a short link from a long address, with an optional wish name and expiry date.
- Redirect the short link to the long one.
- Show the owner how often it was clicked.

**Qualities**
- The redirect must be very fast (under 50 ms on our side) and practically always work. If it fails, links in millions of emails are dead.
- Two different addresses must never get the same short code.
- Click numbers may be a minute late.

## The numbers
- Writes: 100 million a month divided by about 2.6 million seconds = **40 per second**.
- Reads: 100 times as many = **4,000 per second**, perhaps 12,000 at peak.
- Storage: 500 bytes per link · 100 million = 50 GB a month, so **3 TB in five years**.
- Length of the code: with 62 characters (a–z, A–Z, 0–9) and 7 places there are 62⁷ = 3.5 trillion codes. This is enough for thousands of years.

The most important result: reading dominates. So we make reading cheap.

## The design

```diagram
c (0,1) Browser
s (1,1) Service
k (2,0) Cache
d (2,1) Links
i (2,2) Numbers
q (1,2) Clicks
c -> s
s -> k
s -> d
s -> i
s -> q
```

**Creating a link**
1. The service checks the long address (valid, not on a list of harmful sites).
2. It takes the next free number, for example 125.
3. It converts the number into base 62: 125 = 2 · 62 + 1, so "21" in digits, written with our characters. Fill it up to seven places.
4. It stores code and long address, and returns the short link.

**Opening a link**
1. The browser asks for `sho.rt/aB3xK9p`.
2. The service looks into the cache. For popular links, it finds the address there in under a millisecond.
3. If not, it reads the row from the database by its primary key, and puts it into the cache.
4. It answers with status 302 and the long address. The browser goes there.
5. Meanwhile, a small event "clicked" goes into a queue. Nobody waits for it.


## The interface and the data

### The interface

```wrap
POST /links {url, alias?, expires?} → {code}
GET /{code} → 302 with Location
DELETE /links/{code}
```

### Data tables

```wrap
links(code PK, url, owner_id, created_at, expires_at)
clicks(code, minute, count) filled from a stream
```

## Going deeper
**How do servers get unique numbers?** If each one asked a central counter for each link, this counter would be a bottleneck. So each server fetches a **block** of, for example, 10,000 numbers, and uses them up by itself. If it crashes, a few numbers are lost. This does not matter.

**Codes must not be guessable.** With rising numbers, somebody could simply try the next link. So mix the number with a secret, reversible calculation before converting it. Or use random codes and let the unique key in the database refuse duplicates.

**Wish names.** They are in the same table. Simply try to insert the name. If it exists, the database reports an error, and we say "taken". Do not check first and insert afterwards, because two people could do this at the same moment.

## When something fails
- **A link goes viral**: the cache and a CDN answer it. The database hardly notices.
- **The cache fails**: 4,000 simple reads per second by primary key can be spread over a few copies of the database.
- **Someone asks for codes that do not exist**: also store "does not exist" in the cache for a short time.

## Common wrong answers
- “Use a random code and hope.” Say what happens when two codes are equal.
- Counting each click with an UPDATE on the link row. A popular link makes this row a queue.
- A 301 redirect without thinking: browsers remember it, and you never see the click again.

## Interview questions
**301 or 302, and what does it change?** 301 means "moved permanently". The browser remembers it and goes directly to the target next time. This is fast, but you no longer see the clicks and cannot change the target. 302 means "temporary": it comes back to you each time. If you want to count clicks, take 302.

**How do you count clicks without slowing the redirect?** The service puts an event into a buffer in memory and answers immediately. Every second, the events go to a queue in a batch. A worker adds them up per code and minute and writes only the sums. If a server crashes, you may lose one second of clicks. Say this openly: it is acceptable for statistics.

**Two people shorten the same URL. One short link or two?** Two. Each one has their own owner, their own statistics and their own expiry date. One common link would save some storage, but would mix all of this. For the same user and the same address, you can return the existing link.

**How do links expire?** Store the date and check it when redirecting. A slow job deletes old rows in the background.

## What is expected at each level

**Mid.** A working create and redirect, a sensible code length with the arithmetic, a cache, and an index that fits the lookup.

**Senior.** Adds id ranges per server, negative caching, click counts through a stream, and what happens when the cache or one region is down.

**Architect.** Talks about abuse, link lifetime and privacy as product rules, cost per billion redirects, and why the edge can answer without the origin.
