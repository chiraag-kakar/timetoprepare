---
tags: ["URL frontier", "politeness", "deduplication", "robots.txt"]
sources: [["MDN: robots.txt", "https://developer.mozilla.org/en-US/docs/Glossary/Robots.txt"]]
---

**The question.** Design a crawler for a search engine: 10 billion pages, visited again about once a month. It has to respect robots.txt and must never harm a small site. Store the pages for indexing.

## The basic procedure
Begin with a few known pages. Fetch one, find all the links in it, put the new ones on a list, take the next one from the list. This is breadth-first search on the largest graph in the world. The difficulties are size and politeness.

## The numbers
- 10 billion in 30 days = **3,900 pages per second**.
- 100 KB each = 390 MB per second, 1 PB a month (compressed about 200 TB).
- A page takes about 1 second, so about **4,000 connections** are open at the same time. A few dozen machines are enough for this.

## The design

```diagram
s (0,0) Seeds
f (1,0) Frontier
w (2,0) Fetchers
n (3,0) DNS
c (3,1) Content
p (2,1) Parser
u (1,1) Seen
s -> f
f -> w
w -> n
w -> c
w -> p
p -> u
u -> f
p -> c
```

1. The **frontier** is the list of addresses waiting to be visited. It decides which is next.
2. A **fetcher** gets an address, checks the site's robots.txt, and loads the page.
3. The page goes into object storage.
4. A **parser** takes out the text and links.
5. Each link is brought into a standard form (lowercase, without `#section`, without tracking parts).
6. Already known? Throw it away. New: into the frontier.


## The interface and the data

### The interface

```wrap
frontier.next(worker) → batch of URLs
frontier.add(urls)
frontier.done(url, status, changed)
seen.addIfNew(hash) → yes or no
```

### Data tables

```wrap
url(host, path_hash, last_fetch, etag, change_rate, priority)
host(name, robots, delay_ms, next_allowed_at, errors)
page(content_hash, url, fetched_at, blob)
```

## A failure, step by step
A calendar on a website has a link "next month". Each month is a new address, for ever.

1. The crawler finds one page and adds one link. Then the next one.
2. After a day, a third of the queue consists of this one calendar, up to the year 9120.
3. New pages of other sites wait for days.

The protection consists of several limits: at most n pages per site and day, depending on how useful it was so far, a maximum depth, and a stop if the last 100 pages of a pattern were almost the same (compare fingerprints of the text). Note for each site: "useful pages / fetched pages". If it falls below 5%, slow it down.

## Common wrong answers
- One queue for all pages, without a pause per website. You attack small sites.
- No protection against endless calendars and generated pages.
- Comparing addresses only as text: the same page has many.

## Interview questions
**How do you know that you have already seen a URL, among billions?** Storing 10 billion addresses of 100 bytes each would be 1 TB. In memory we use a **Bloom filter**: 10 bits per address = 12.5 GB, spread over several machines. If it says "certainly not seen", the address is new. If it says "probably seen", it is wrong in about 1% of cases, and we miss a few new pages. If that matters, check in a database on disk in this case.

**How do you avoid calling one site a thousand times a second?** Each host has its own queue, and only **one** machine is responsible for it. After each fetch, a time is noted: "example.com again in 2 seconds at the earliest". A heap sorted by these times tells which host may be asked next. If the site answers slowly or with errors, the pause doubles.

**What is a crawler trap?** Pages that create links without end. The classic example: a calendar with "next month", up to the year 9999. Or filters in shops in every combination. Protection: a limit for the number of pages per host, for the depth, and for the length of the address. If many pages of a host have almost the same content, stop there.

**Which page do you visit next?** By importance and freshness. Important: many good links point to it. Fresh: how often did it change in the past? A news page every 10 minutes, an old forum every few months. If it was unchanged at the last visits, wait twice as long. Ask with "only if changed since...", then the server can answer with an empty 304.

**How do you recognise the same content at different addresses?** Exact copies by their hash. Almost identical ones with **SimHash**: similar texts get fingerprints that differ in only a few bits.

**How do you handle pages that only appear through JavaScript?** Run them in a real browser. This is about 100 times more expensive, so only where the simple version is empty.

## What is expected at each level

**Mid.** Has a queue, a visited set and robots.txt.

**Senior.** Designs the two-sided frontier, near-duplicates, and revisits by rate of change.

**Architect.** Puts the budget first: which part of the web is worth it, legal limits, storage cost, and one fetch shared by many users of the data.
