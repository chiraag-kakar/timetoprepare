---
tags: ["hot partition", "request coalescing", "dual write", "backfill"]
sources: [["How Discord stores trillions of messages", "https://discord.com/blog/how-discord-stores-trillions-of-messages", "2023"]]
checked: "2026-12-31"
---

**Discord** is a chat service. By 2022 it had stored trillions of messages and had to move them to a different database while people continued to chat. This is a model example of a large migration.

## The problem
The messages were in Cassandra, in the end on 177 servers. All messages of a channel within a period were in the same partition. If somebody wrote to everyone in a huge channel, thousands opened it at the same time, and three servers got the entire load. This is called a **hot partition**. In addition, garbage collection stopped servers for seconds at a time.

## First a shield
Between the application and the database, they put a small service written in Rust. If a thousand people ask for the same message at the same moment, it sends **one** query and gives the answer to all of them. This is **request coalescing**. So that it works, all requests for a channel go to the same copy of the service.

## Then the move
They chose ScyllaDB, which speaks the same language as Cassandra but is written in C++ and has no garbage collection. New messages were written to both databases. A program they had written themselves copied the old ones. Part of the reads was carried out on both sides and compared. Afterwards 72 servers were enough, with shorter and steadier response times.

## The detail that is worth more than the diagram
The first plan was to use a finished migration tool. The estimate: **three months**. The team extended its own library instead, and the new estimate was **nine days**, with up to 3.2 million messages per second.

Then it stopped at **99.9999%**. The last pieces contained huge numbers of tombstones, marks of deleted messages that had never been cleaned up. Reading them ran into time-outs. After cleaning up this one range, it was finished within seconds.

| | Before | After |
|---|---|---|
| Servers | 177 | 72 |
| Reading old messages, p99 | 40 to 125 ms | 15 ms |
| Writing, p99 | 5 to 70 ms | 5 ms |

**What you can copy**: protect the database first (request coalescing), and move afterwards. And expect the last 0.0001% to be the ugliest data.

**What not**: a new database because of hot partitions. The team says itself that ScyllaDB can have them as well. The shield in front was the actual repair.

## Interview questions
**Move a very large database without downtime. Walk me through it.** 1. **Write to both**: the old one remains the truth, mistakes in the new one are only logged. 2. **Copy the old data** in portions that can be repeated. A copied row must never overwrite a newer one. 3. **Compare**: count, take samples, and carry out real reads on both sides. 4. **Switch reading** step by step: 1%, 10%, 100%. 5. **The new one becomes the truth**, but continue to write to the old one, so that you can go back. 6. After some weeks, switch off the old one.

**Everyone opens the same channel at once. What happens to your database?** Without protection, thousands of identical queries hit the same few servers. Solutions in this order: combine identical queries, keep the newest messages in a cache for a few seconds, and divide very large channels into smaller time periods.

**Why did they not simply add more servers?** Because one hot channel lies on only three servers, however many there are in total. More servers help with a lot of data, but not with an uneven distribution.
