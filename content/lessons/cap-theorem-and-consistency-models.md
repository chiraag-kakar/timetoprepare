---
tags: ["CAP", "PACELC", "linearizable", "eventual consistency"]
sources: [["Jepsen: consistency models", "https://jepsen.io/consistency"]]
---

If the connection between two parts of your system fails, you have to decide: do you **refuse** requests so that nobody sees anything wrong, or do you **answer** with data that may be old? This is what the **CAP theorem** is about.

## The three letters
- **Consistency**: every read returns the latest write. Everybody sees the same.
- **Availability**: every request to a working server gets an answer that is not an error.
- **Partition tolerance**: the system continues when the network splits into parts.

## An example
A shop has servers in Mumbai and Frankfurt with the same data. The connection between them breaks. Now somebody in Mumbai changes a price. After that, somebody in Frankfurt asks for this price. Frankfurt does not know about the change. It has only two possibilities:

- **CP**: "I cannot answer at the moment." No wrong price, but no answer either.
- **AP**: give the old price. The shop keeps running, but the answer may be out of date.

Networks do break, so you cannot give up P. The real choice is between C and A, and only **during** such a failure. In normal times, there is another choice: waiting for all copies makes answers slower but fresher. This extension is called **PACELC**.

## Steps between strict and loose
- **Strong**: always the latest value.
- **Causal**: an answer never appears before its question.
- **Read your own writes**: you always see your own changes.
- **Eventual**: if nobody writes any more, all copies agree after some time.

## The same failure in two systems
The line between Mumbai and Frankfurt is broken for 90 seconds. Five copies: three in Mumbai, two in Frankfurt.

| Second | CP system (for example etcd) | AP system (for example Cassandra with ONE) |
|---|---|---|
| 0 | Mumbai has 3 of 5, so it continues | both sides continue |
| 10 | A write in Frankfurt gets an error | A write in Frankfurt succeeds: price 20 |
| 20 | A write in Mumbai succeeds: price 25 | A write in Mumbai succeeds: price 25 |
| 90 | Frankfurt catches up: 25 | Conflict: 20 or 25? The later clock wins, and **one write is silently lost** |

Neither is "better". The question for the business is: is an error for 90 seconds worse, or a lost change?

The C in CAP means exactly one thing: **linearizability**. What this is, and how it differs from the C in ACID, is on the page about [consistency models](/lessons/consistency-models-with-histories-you-can-check).

## How many copies must answer?
With N copies, W that confirm a write, and R that are asked when reading: if **R + W > N**, the two groups share at least one copy, so the newest confirmed value is among the answers.

| N = 3 | Read survives | Write survives | Fresh? |
|---|---|---|---|
| W = 2, R = 2 | 1 failure | 1 failure | yes |
| W = 3, R = 1 | 2 failures | none | yes |
| W = 1, R = 1 | 2 failures | 2 failures | no |

Even then, two writes at the same moment need a rule about which one wins. So “quorum” alone is not yet strong consistency.

## Interview questions
**Explain CAP without saying "pick two".** "If the network between servers breaks, each server must decide for each request: wait and possibly refuse, or answer with data that may be old. When the network is healthy, you can have both."

**Name a feature that needs strong consistency, and one that does not.** The last seat on a flight or the balance of an account needs it, because a wrong answer costs money. The number of likes or the list of friends' posts does not. Nobody notices if it is two seconds old.

**Is eventual consistency just careless work?** No. It is a deliberate decision for speed and availability. But you must decide what users see in the meantime, and how conflicts are resolved.

**Do you have to decide once for the entire system?** No, decide for each kind of data. The same shop can be strict for payments and loose for ratings.
