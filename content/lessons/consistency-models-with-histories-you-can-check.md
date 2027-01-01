---
sources: [["Jepsen: consistency models", "https://jepsen.io/consistency"], ["CockroachDB: living without atomic clocks", "https://www.cockroachlabs.com/blog/living-without-atomic-clocks/", "2022"], ["Apache Cassandra: read repair", "https://cassandra.apache.org/doc/latest/cassandra/managing/operating/read_repair.html"]]
---

Two words are mixed up all the time:

- **Linearizable** is about **one** object and **real time**: once a write is finished, every later read sees it. As if there were only one copy.
- **Serializable** is about **transactions** over many objects: the result is as if they had run one after the other, in **some** order. It says nothing about real time.
- **Both together**: *strict serializable*. This is what most people mean by "strong".

The C in CAP means linearizable. The C in ACID means "the rules of the application hold". They have nothing to do with each other.

## Four histories
Time runs from left to right. `w(1)` writes 1, `r→0` reads 0. At the beginning, x = 0.

**A**
```
Ann:  |--w(x=1)--|
Ben:                 |--r(x)→0--|
```
Ann's write was finished **before** Ben began. Ben still reads 0. **Not linearizable.** This is what a read from a lagging copy looks like.

**B**
```
Ann:  |--------w(x=1)--------|
Ben:     |-r→1-|
Cem:              |-r→0-|
```
During the write, both answers would be permitted. But Ben has already seen 1, and Cem, who began **after** Ben finished, sees 0 again. Time ran backwards. **Not linearizable.**

**C** Two transactions, at the beginning x = y = 0:
```
T1: reads x→0, writes y=1
T2: reads y→0, writes x=1
```
In the order T1, T2, T2 would have to read y = 1. In the order T2, T1, T1 would have to read x = 1. No order fits. **Not serializable.** This is write skew, as with the two doctors on call.

**D**
```
T1: writes x=1, finished.
T2 begins afterwards: writes y=1, finished.
T3: reads y→1, x→0
```
There is an order: T2, T3, T1. So it is **serializable**. But in real time, T1 was finished before T2 began. So it is **not strictly serializable**. Ann posts a question, Ben answers, and Cem sees the answer without the question.

## What do databases give you?

| System, setting | Gives |
|---|---|
| PostgreSQL, one machine, `SERIALIZABLE` | strict serializable |
| PostgreSQL, default (`READ COMMITTED`) | neither: C is possible |
| PostgreSQL, reading from a copy | A is possible |
| Spanner | strict serializable |
| CockroachDB, default | serializable. D is possible in rare cases |
| etcd, ZooKeeper (with `sync`) | linearizable per key |
| Cassandra with QUORUM | not guaranteed: the later **clock** wins. B is prevented for a single row only because readers repair the copies before they answer (the default, blocking read repair) |
| DynamoDB, strongly consistent read | linearizable per item, within a region |

## In between: promises for one person
Often it is enough if **one** user sees sensible things:

- **Read your own writes**: after saving, you see your change.
- **Monotonic reads**: you never go back in time.
- **Causal**: whoever sees the answer also sees the question.

**How to build it**: when writing, the client gets the position in the log (for example 8841). With the next read, it sends it along. A copy that has not got that far waits a moment or passes the request on to the leader. This is cheap, and solves most complaints of the type "my change is gone".

## Interview questions
**Does R + W > N make a system linearizable?** No. If a write has reached only one of three copies, one reader sees the new value and the next one the old one (history B). The reader would have to write the new value back **before** answering.

**Which does a lock service need?** Linearizable. If two clients see different states of the same lock, it is worthless.

**Which does a shop need?** Stock and payment: strict, but only for **one** article or order. Product texts: eventual. Your own cart: read your own writes. Naming this per kind of data is the answer that they want to hear.

**How would you test it?** Many clients at the same time, record each beginning and end, disturb the network, and have a program check whether a permitted order exists. This is how Jepsen works.
