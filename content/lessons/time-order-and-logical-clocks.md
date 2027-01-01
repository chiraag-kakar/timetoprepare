---
tags: ["clock skew", "Lamport clock", "vector clock"]
sources: [["etcd: guarantees and revisions", "https://etcd.io/docs/v3.5/learning/api_guarantees/"]]
---

In a system with several computers, a simple question becomes surprisingly difficult: **what happened first?**

## Why clocks are not enough
Every computer has its own clock, and no two show exactly the same time. They run a little too fast or too slowly, and are corrected over the network (NTP). A correction can even set them back. Differences of some milliseconds are normal, and sometimes they are much larger.

Example: on server A, somebody saves a text at 12:00:00.500. After that, somebody else changes it on server B. But the clock of B is slow and shows 12:00:00.300. If you apply the rule "the later time wins", the **newer** change is thrown away.

## Logical clocks (Lamport)
Leslie Lamport had a simple idea: do not measure time, **count events**. Each computer has a counter:

1. For each event of your own, raise the counter by 1.
2. With each message, send the counter along.
3. When you receive a message, set your counter to the larger of the two values, plus 1.

So this is always true: if event X was a **cause** of event Y, X has the smaller number. A question always has a smaller number than its answer.

The other direction is not true. From a smaller number you cannot conclude that one was the cause of the other. They may have nothing to do with each other.

## Vector clocks
Here each computer has a list with one counter for **each** computer. If you compare two lists, there are three possibilities:

- All values of X are smaller than or equal to those of Y, and at least one is smaller: X was before Y.
- The other way round: Y was before X.
- Mixed, such as [2, 1] and [1, 2]: neither of them knew about the other. They happened **independently**, so there is a conflict.

## The lost update, with a clock that is 3 seconds wrong
Two servers store the same shopping cart. The rule: the newer time wins. The clock of server B is 3 seconds slow.

| Real time | What happens | Time stamp |
|---|---|---|
| 10:00:00 | Ann adds a book, on A | 10:00:00 |
| 10:00:02 | Ann adds a pen, on B | **09:59:59** |

When they compare, the entry of A wins, because it looks newer. The pen has gone, although it came later, and there is no error message.

**With vector clocks**: A writes `{A:1}`. B has seen this and writes `{A:1, B:1}`. The second one contains the first one, so it is certainly later. If B had **not** seen the first one, it would write `{B:1}`. Neither contains the other: at the same time. Then the program must combine them: book **and** pen.

**What clocks can still do**: durations on **one** machine, with the monotonic clock. Never subtract two times from the normal clock, because it can be set back between them:
```
start = time.monotonic(); work(); print(time.monotonic() - start)
```

## Interview questions
**Why can you not order events across servers by their timestamp?** Because the clocks are different and can jump. The order of two events close to each other may be wrong. Timestamps are good enough for display, but not for deciding which change wins.

**What can a vector clock do that a Lamport clock cannot?** It recognises that two events were independent, so it can discover conflicts. The price: it grows with the number of computers.

**Do two events always have an order?** No. If neither could know of the other, they are concurrent. Then you need a rule, for example "keep both and let the user decide", as Git does with a merge conflict.

**What do you do in practice?** If the order is important, let **one** place decide. In a chat, one leader for each conversation gives each message the next number.
