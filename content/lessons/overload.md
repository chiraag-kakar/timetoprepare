---
tags: ["Little's law", "back-pressure", "admission control", "retry budget", "metastable failure"]
sources: [["Google SRE book: handling overload", "https://sre.google/sre-book/handling-overload/", "2016"]]
---

Every system has a limit. What happens when more work arrives than it can do? If you do not plan for this, it often collapses completely and does not even manage the normal amount any more.

## Little's law
**Work in progress = arrivals per second · duration of each.** 200 requests per second of 50 ms each: 10 at the same time. If the database becomes slow and each takes 500 ms, there are 100 at the same time, although not a single additional user has come. This is how pools and memory fill up.

Waiting time also does not rise evenly. If a server is 50% busy, a request waits on average about as long as its own work takes. At 90%, it waits about nine times as long. So plan for 60 to 70%.

## The numbers behind a collapse
A service manages 1,000 requests per second. Now 1,200 arrive. Clients give up after 1 second and try twice more.

| Second | New | Repeated | Total | Useful answers |
|---|---|---|---|---|
| 1 | 1,200 | 0 | 1,200 | 1,000 |
| 5 | 1,200 | 800 | 2,000 | 500 |
| 10 | 1,200 | 2,200 | 3,400 | **near 0** |

The numbers are a sketch, but this is what the curve looks like. In the end the server works at 100%, and almost every answer comes too late. If it had refused 200 requests per second immediately from the beginning, 1,000 people per second would have been served the entire time.

## What you throw away first
Give each request a class, and decide in calm times:

| Class | Example | From which load on |
|---|---|---|
| can wait | reports, preloading | refuse from 70 % |
| nice to have | recommendations | from 80 %, show an empty place |
| important | search, product page | from 95 % |
| vital | payment, login | never on purpose |

And refuse **early**: an answer “503, try again in 5 seconds” costs a hundredth of a real one. If you refuse only after the database was asked, you save nothing.

## Interview questions
**The traffic doubles within a minute, but new servers need five. What happens?** Without protection: the queues become longer, requests take longer than the time limit of the callers, these try again, and there is even more work. Finally the server works only on requests that nobody is waiting for any more. With protection: refuse the surplus immediately and cheaply (**load shedding**), with the status 429 or 503. The most important things continue: paying yes, recommendations no. After five minutes, the new servers are there. In addition, keep a reserve and scale earlier.

**Your service was overloaded for 30 seconds, and is still down 20 minutes later. Why?** This is called a **metastable failure**: the system keeps itself overloaded. The short peak caused time-outs. The clients try again, up to three times each. Now there is three times as much work, although the peak is long over. Empty caches have the same effect. Way out: reduce the traffic drastically, let the system recover, and let the traffic in again slowly. Prevention: a **budget for retries** (for example at most 10% additional), growing pauses with a random part, and retries at only one level.

**How do you choose the size of a queue or a pool?** Short. A long queue does not create any capacity, it only turns overload into waiting time. Calculate with Little's law: if somebody waits at most 200 ms and you manage 500 per second, the queue should have at most 100 places. Throw away what has already exceeded its time limit.

**What is back-pressure?** The receiver tells the sender to slow down, for example with a queue of limited size that refuses when it is full. If you cannot slow down the sender, for example with users on the web, you have to shed load.

**Three levels, each with three attempts: what happens?** In the worst case, 3 · 3 · 3 = 27 calls at the bottom for one at the top.
