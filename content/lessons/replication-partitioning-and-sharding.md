---
tags: ["leader-follower", "replication lag", "shard key", "consistent hashing"]
sources: [["Azure Architecture Center: sharding pattern", "https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding"]]
---

One database server has two limits: it can fail, and it can become full. **Replication** helps against failures and with many readers. **Sharding** helps when the data or the writes become too many for one machine.

## Replication: several copies of the same data
In the most common form there is one **leader**. All writes go to it. It passes each change on to its **followers**. Reads can be answered by the followers. If the leader fails, a follower takes over.

The problem: followers are a little behind, often some milliseconds, sometimes seconds. This is called **replication lag**.

There can also be several leaders, for example one on each continent. Then writing is fast everywhere, but two people may change the same thing at the same time, and you need a rule for such conflicts.

## Sharding: each machine has a part of the data
The **shard key** decides where a row goes. For example: hash of the user number modulo the number of shards. All data of user 42 is on one machine.

A good shard key

- spreads data and load **evenly**, and
- keeps together what is **read together**, so that a question goes to only one shard.

**Bad example**: sharding by date. All new entries go to today's shard. It is overloaded, and the others have nothing to do. This is a **hot shard**.

## Example: a chat
As the key, use the number of the **conversation**, not the user. If you open a conversation, all its messages are on one shard and in the right order. With the user as the key, you would have to ask one shard for each participant.

## Worked example: how many shards?
A chat stores 23,000 messages per second, 200 GB a day, and keeps them for two years.

- **Storage**: 200 GB · 730 days = 146 TB, with three copies 438 TB. At 4 TB of usable space per machine: 110 machines.
- **Writes**: 23,000 · 3 copies = 69,000 per second. At 10,000 per machine: 7 machines.
- So **storage** decides, not the writes. Begin with 1,024 logical shards on 128 machines. Doubling then means moving half of the shards, and not calculating every key again.

## A failover that loses data
1. The leader confirms order 501. The followers have everything up to 500.
2. The leader dies. A follower with state 500 takes over.
3. A new customer gets the number **501** again.
4. The old leader comes back with a different 501.

Three ways out: wait for at least one follower before confirming (**semi-synchronous**), prevent the old leader from writing (**fencing**), and never let two machines hand out the same numbers.

## Interview questions
**How do you choose a shard key?** Write down the most frequent queries. Take the key that appears in almost all of them, has many different values, and is used evenly. Check: which question now needs all shards? Is this acceptable?

**A user updates their profile and still sees the old one. Why?** The change went to the leader, but the page was read from a follower that does not have it yet. Solution: for some seconds after a change, read this user's own data from the leader. This is called **read your own writes**.

**What happens when you add a shard?** With a simple `hash % number`, almost all keys move. With **consistent hashing**, only the share of the new machine moves. Another good way: create many logical shards from the beginning, for example 1,000, and distribute them among the machines. Then you only move entire shards. During the move, write to both places, copy the old data, compare, and then switch over.

**A celebrity has 100 million followers and the shard is overloaded. What now?** Treat this key separately: keep it in a cache, or divide it into several parts and combine them when reading.

**In which order do you scale?** First better queries and indexes, then a larger machine, then a cache and followers for reading, and sharding last, because it makes everything more complicated.
