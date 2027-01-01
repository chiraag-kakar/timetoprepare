---
tags: ["Raft", "leader election", "quorum", "split brain"]
sources: [["The Raft paper", "https://raft.github.io/raft.pdf", "2014"]]
---

Several computers should agree on one thing, for example: "Who is the leader?" or "Is this change valid?" And they should do so even if some of them fail. This is called **consensus**. It is hard because you cannot distinguish a dead computer from a slow one.

## The idea of the majority
With 5 computers, 3 are a majority. Two majorities of 5 always have **at least one common member**. So two groups can never decide different things at the same time. If the network splits into 3 and 2, the group of 3 continues and the group of 2 waits. This prevents **split brain**, a state with two leaders that both accept changes.

## Raft
Raft was designed to be easy to understand. There is one **leader** and several **followers**.

**Electing a leader:**
1. The leader sends a sign of life regularly.
2. If a follower hears nothing for some time, it becomes a **candidate**. It raises the number of the election (the **term**) and asks the others for their vote.
3. Each one gives only one vote per term, and only to a candidate whose log is at least as complete as its own.
4. Whoever gets the majority is the new leader. The waiting times are random, so that two rarely become candidates at the same time.

**Making a change:** the leader writes it into its log and sends it to all. As soon as a majority has stored it, it is valid (**committed**) and can never be lost.

**Paxos** solves the same problem. It is older and harder to understand.

## Quorums for copies
You have N copies. Each write must reach W of them, and each read asks R of them. If **R + W > N**, the two groups overlap, so a read always meets at least one copy with the newest value. With N = 3, W = 2, R = 2 this is true, and one computer may fail.

## Why 4 servers are not better than 3

| Servers | Majority | May fail |
|---|---|---|
| 2 | 2 | 0 |
| 3 | 2 | **1** |
| 4 | 3 | **1** |
| 5 | 3 | 2 |
| 7 | 4 | 3 |

The fourth server costs money, and each change has to wait for one more, but you gain nothing. So take odd numbers.

**Two data centres are a trap.** 3 servers in A, 2 in B. If B fails, everything continues. If A fails, 2 of 5 are left: no majority, everything stops. However you divide it, one of the two sides is decisive. You need a **third** place, even if only a small server without data stands there and votes.

**The network divides, step by step**: 5 servers, the leader is on the side with 2.

1. The leader still accepts a change, but only reaches one other. 2 of 5: it is never confirmed.
2. The side with 3 hears nothing, waits a random time (150 to 300 ms), and elects a new leader with a higher term.
3. The network is back. The old leader sees the higher term, steps down and throws away its unconfirmed changes.

Nobody was ever told something that was later not true. That is the promise.

## Interview questions
**How does Raft elect a leader?** As above: no sign of life, a new term, asking for votes, a majority wins.

**Why 3 or 5 computers and not 4?** With 3, the majority is 2, so one may fail. With 4, the majority is 3, so also only one may fail. The fourth brings costs but no additional safety. With 5, two may fail.

**What does R + W > N guarantee?** That reads and writes overlap in at least one copy. The reader still has to recognise which value is the newest, with a version number.

**Do you build this yourself?** No. Use etcd, ZooKeeper or Consul, for example to elect a leader or for settings. Mistakes in this area are rare, hard to find and very expensive.

**Synchronous or asynchronous copies?** Synchronous: wait for the copy before confirming. Nothing is lost, but it is slower. Asynchronous: confirm at once. A crash can lose the last changes. Many systems wait for one other copy as a compromise.
