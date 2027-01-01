---
tags: ["sloppy quorum", "hinted handoff", "read repair", "anti-entropy", "gossip"]
sources: [["Cassandra: Dynamo", "https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html"]]
---

In most databases, all writes go through a leader. In **leaderless** systems, such as Cassandra (following the example of Amazon's Dynamo), every server may accept every request. So writing almost always works. But the copies can become different, and the system has to repair itself.

## How it works
Each key belongs to N servers, usually 3. The server that receives the request is the **coordinator**. It sends a write to all 3 and confirms when W have answered. When reading, it asks until R have answered, and takes the newest version.

If R + W > N, the two groups overlap, and normally you see the newest value.

## Three ways of repair
- **Hinted handoff**: if server C is down, another one keeps the change with a note: "This is for C." When C comes back, it is delivered.
- **Read repair**: if a reader notices that a copy is old, it writes the new version to it.
- **Anti-entropy**: in the background, servers compare their data. So that they do not have to compare every row, they use **Merkle trees**: hash values of ranges, combined to hash values of larger ranges. If the top value is the same, everything is the same. Otherwise they go down only into the part that differs.

## A deleted entry comes back to life
Three copies, W = 2, R = 2. Key `cart:7`.

1. The entry stands on A, B and C.
2. C fails. The entry is deleted, A and B confirm.
3. If A and B had **really** removed it, they would know nothing about it any more.
4. C comes back and still has it. When comparing, it looks as though A and B had missed something. The entry is copied back.

So deleting writes a **tombstone**: "deleted at 10:05". It wins against the older value. After a time (Cassandra: 10 days by default), it is cleaned up. The rule that follows from this: a server that was away for **longer** must not simply return. Empty it and fill it again. And carry out the comparison (repair) at least once within these 10 days.

**The second consequence**: somebody uses such a table as a queue: write, read, delete. After a day, each query reads through 100,000 tombstones to find 10 entries, and is stopped. Queues do not belong here.

**What does Merkle comparison save?** A million keys. Without the tree, you compare a million hashes. With it: the root is different, then two children, and so on. For **one** difference, about 20 steps with 2 hashes each.

## Interview questions
**With N = 3, W = 2 and R = 2, can you still read an old value?** Yes, in several cases. If a write reached another server as a replacement (sloppy quorum), the groups may not overlap. If a write is just in progress, one reader may see it and the next one not. And if two people write at the same time and the clocks differ, the wrong one can win.

**A server was down for an hour. How does it catch up?** First through the stored notes (hinted handoff). They are kept only for a limited time. The rest is done by anti-entropy with Merkle trees, and by read repair for keys that are read often.

**How does a cluster notice without a master that a server is dead?** With **gossip**: each second, each server exchanges its knowledge with a few others, like rumours in a village. After a short time, everybody knows. A server is not simply considered dead after a fixed time. The system calculates how unusual the silence is compared with before.

**What happens with two simultaneous writes?** The simple rule is **last write wins**: the later timestamp counts, and the other write is silently lost. This is fine for a sensor's last value, but not for a shopping cart. **Version vectors** recognise the conflict and keep both versions, so that the application can merge them.

**Can deleted data come back?** Yes. Deleting writes a mark. If a server misses the mark and the mark is removed before the repair, the old value spreads again. So repair more often than marks expire.
