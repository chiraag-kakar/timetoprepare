---
tags: ["segment", "page cache", "zero copy", "ISR", "high watermark", "leader epoch"]
sources: [["Kafka: replication and committed messages", "https://docs.confluent.io/kafka/design/replication.html"]]
---

**Kafka** is a system for passing on messages. Its basic idea is surprisingly simple: a **log**, which is a file to which you only append at the end.

## How it is built
A topic is divided into **partitions**. Each partition is a log. Each message gets a number, the **offset**. Readers do not take messages out. They only remember up to which offset they have read. So many readers can read the same messages independently of each other, and you can also go back.

Each partition has a **leader** and copies on other servers. Copies that are up to date are called **in-sync replicas (ISR)**.

## Worked example: how large must the cluster be?
200 MB per second come in, three copies, kept for 7 days, four groups of readers.

- **Writing to disk**: 200 · 3 = 600 MB/s.
- **Network out**: 200 · 2 for the copies + 200 · 4 for the readers = 1,200 MB/s.
- **Storage**: 200 MB/s · 604,800 s · 3 = **363 TB**.

So the readers and the storage decide. With **tiered storage**, older parts go to object storage, and only the last hours stay on the machines.

**The number to watch** is the **lag**: how far is a group behind? `kafka-consumer-groups --describe --group billing`. Measure it as time and not only as a number of messages. If the lag approaches 7 days, data is deleted before it was read.

## When Kafka is the wrong tool

| You need | Better |
|---|---|
| a few hundred jobs a minute, each retried on its own | a table, or SQS |
| an answer to this request | an ordinary call |
| priorities | several queues |
| one message that must not block the others | a queue with confirmation for each message |

In a partition, a message that cannot be processed stops everything behind it. Decide before the launch: try three times, then move it to a separate topic and go on.

## Interview questions
**Why is Kafka fast although it writes everything to the disk?** For four reasons: 1. It only appends at the end, and this is what disks do best. 2. It writes first into the memory of the operating system (page cache). Readers who are up to date get their data directly from there. 3. With **zero-copy**, data goes from there directly to the network, without the detour through the program. 4. Messages are combined and compressed in batches.

**What do acks=all and min.insync.replicas guarantee together?** `acks=all` means: the sender gets a confirmation only when all copies that are in sync have the message. But if only the leader is left, "all" is just one. `min.insync.replicas=2` adds: at least two must have it, otherwise the write is refused. The usual setting with three copies: one server may fail without loss. If two fail, writing stops. What was confirmed is safe only as long as **at least one copy that was in sync survives**. If the group had already shrunk to two and exactly these two are destroyed, confirmed messages are gone. Also note: "has it" means in the memory of the operating system, not on the disk. So put the copies into different zones, so that one power cut does not hit all of them.

**A leader fails. Which messages can be lost?** Those that only the leader had. With `acks=1`, these can be messages that were already confirmed. With `acks=all` and `min.insync.replicas=2`, there is a second copy, which becomes the new leader. If you allow a copy that is **not** up to date to become the leader (unclean election), messages are lost.

**What is the high watermark?** The last offset that all in-sync copies have. Readers see only messages up to there. So nobody can read something that later disappears.

**How long are messages stored?** Either for a time or up to a size, or with **compaction**: then the latest message for each key is kept. From this you can rebuild a complete table.

**Is the order guaranteed?** Only within a partition. So give all messages that belong together the same key, for example the order number.
