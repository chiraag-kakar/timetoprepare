---
tags: ["clock skew", "happens-before", "hybrid logical clock", "commit wait"]
sources: [["Living without atomic clocks", "https://www.cockroachlabs.com/blog/living-without-atomic-clocks/"]]
---

If you want to know which of two events on different computers came first, you cannot simply compare their clocks. This page goes deeper than the page about time and order, and shows how large databases solve the problem.

## How wrong clocks are
A computer's clock drifts by some seconds per week. The protocol **NTP** corrects it over the network, usually to within a few milliseconds, sometimes only to a hundred. It can also be set **back**. So a later write can have an earlier timestamp. For measuring durations, always use the **monotonic** clock, which only runs forwards.

## Hybrid logical clocks (HLC)
A Lamport clock is only a counter. It knows the order of cause and effect, but not what time it is. An **HLC** combines both: (time, counter).

- If the clock on the wall has moved on: take it and set the counter to 0.
- If not, or if a message with a higher time arrives: keep the higher time and raise the counter.

Example: A sends at 10:00:05. The clock of B still shows 10:00:03. B takes 10:00:05 with the counter 1. So the answer is certainly after the question, and the time is still almost right. You can therefore ask: "How did the data look at 10:00?"

## Interview questions
**Why is it dangerous to order writes by the clock?** Because clocks differ. With "the later timestamp wins", a newer change can silently be lost, if the clock of its server is slow.

**What does an HLC add to a Lamport clock?** Closeness to real time. The numbers respect cause and effect **and** are close to the clock, so queries for a certain point in time are possible.

**How does Spanner (Google) make timestamps safe to compare?** With **TrueTime**. GPS receivers and atomic clocks in each data centre make the clocks very accurate. In addition, the system does not return a moment, but an **interval**: "It is certainly between 10:00:00.001 and 10:00:00.005." A write takes the upper end as its timestamp, and waits until this time has certainly passed. This **commit wait** costs a few milliseconds. In return, the order of the timestamps is the real order.

**What do others do without atomic clocks?** CockroachDB uses HLC and assumes a maximum difference between the clocks. If a reader meets a value within this uncertain range, it starts again with a later time.

**Vector clock or HLC?** A vector clock recognises that two events happened independently, but it grows with the number of servers. An HLC always has the same size, but cannot show independence.

**When is the normal clock good enough?** For logs, displays and expiry times with some reserve.
