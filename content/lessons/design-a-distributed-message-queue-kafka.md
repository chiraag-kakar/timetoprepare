---
tags: ["partition", "ISR", "leader epoch", "consumer group", "page cache"]
sources: [["Kafka: replication and committed messages", "https://docs.confluent.io/kafka/design/replication.html"]]
---

**The question.** Design a durable message system like Kafka: 2 GB a second come in, there are many readers for each topic, messages are kept for 7 days, the order is kept for each key, and nothing is lost when a machine dies.

## The numbers
- 2 GB per second · 3 copies = 6 GB per second to write.
- One machine writes about 500 MB per second reliably: at least 12, with reserve about 20.
- 7 days: 2 GB · 600,000 seconds = 1.2 PB, with three copies 3.6 PB.

## The basic idea: a log
Each topic is divided into **partitions**. A partition is a file to which you only append at the end. Each message has a running number, the **offset**.

Reading takes nothing away. Each reader only remembers its position, like a bookmark. So ten groups can read the same messages, each at its own speed, and you can go back and read again.

## The design

```diagram
p (0,1) Producers
l (1,1) Leader
f (1,0) Follower 1
g (1,2) Follower 2
c (2,1) Consumers
m (2,0) Controller
o (3,1) Offsets
p -> l
l -> f
l -> g
l -> c
c -> o
m -> f
m -> l
```

**Writing**
1. The sender calculates `hash(key) mod number of partitions`. Messages with the same key end up in the same partition and therefore stay in order.
2. It collects messages for a few milliseconds and sends them as one batch to the **leader** of this partition.
3. The leader appends them. Two **followers** fetch them and append them as well.
4. When all copies that are up to date have them, the sender gets "saved".

**Reading**
5. Readers form a **group**. Each partition belongs to exactly one member.
6. They ask: "partition 3 from offset 8,120", and get a batch.
7. After processing, they save their position.

A small group of **controllers** with consensus knows which machine leads which partition.


## The interface and the data

### The interface

```wrap
produce(topic, key, batch, acks) → offset
fetch(topic, partition, offset, max_bytes)
commit(group, partition, offset)
joinGroup(group, member)
```

### Data tables

```wrap
record(offset, timestamp, key, value, producer_id, sequence)
segment = log + offset index + time index
group_offset(group, topic, partition) → offset
```

## Going deeper
**Structure on disk.** The file is divided into pieces of 1 GB. Next to each is a small index: "offset 8,000 begins at byte 412,000." Old pieces are simply deleted after 7 days. This costs nothing.

**A new leader.** If the leader fails, the controller chooses one of the up-to-date copies and increases the **epoch**. If the old one wakes up, it is recognised by its lower epoch and deletes messages that were never confirmed.

## A failure, step by step
Three copies, and "saved" is said as soon as the **leader** has written it (`acks=1`).

1. The leader writes message 500 and confirms it.
2. 20 ms later its machine dies. The followers were at 498.
3. A follower becomes the leader and continues with a new 499.
4. The old one comes back, sees the newer epoch, and cuts off its 499 and 500.

Two confirmed messages have gone. With `acks=all` and at least 2 copies in sync, the confirmation would have come only after a follower had them. This costs a few milliseconds. For clicks, `acks=1` is fine, for orders it is not. It is a decision per topic, so write it down there.

## Common wrong answers
- Keeping state for each message in the broker, and then promising millions per second.
- Promising order without naming the key for which it is true.
- Confirming before the copies have the message.

## Interview questions
**When exactly may you say "saved"?** When at least two machines have the message, preferably in different zones. The setting for this: three copies, wait for all that are up to date, and at least two of them. If you answer as soon as the leader has it, a message is lost if it crashes a moment later. We do not wait for the disk each time, but rely on several machines not failing at the same moment.

**How can a disk be that fast?** Because it only writes at the end and never jumps. Even a simple hard disk manages over 100 MB per second this way, but only about 1 MB with random access. In addition: whole batches instead of single messages, new messages come from memory when reading, and the data goes directly from the file to the network without passing through the program.

**A reader joins the group. What stops, and for how long?** The partitions are distributed anew. In the simple method, **everybody** stops for a few seconds. In the better method (**cooperative**), only the partitions that change owner stop. Give members fixed names, so that a short restart does not trigger anything.

**How would you offer exactly once?** In three parts. The sender numbers its messages, and the leader discards duplicates. Several messages and the reading position can be written together in a transaction. Readers only see completed transactions. This applies within the system. Outside it, the receiver must recognise duplicates.

**One key has half of all messages.** Its partition is overloaded. Add a number to the key (`shop7-1` to `shop7-8`). Then the order for this shop only applies within each part. If it needs the complete order, give it a topic of its own.

## What is expected at each level

**Mid.** Knows topics, partitions, groups and offsets.

**Senior.** Explains in-sync replicas, the high-water mark, epochs, page cache and idempotent producers.

**Architect.** Decides between running it and buying it, plans tenants, quotas, tiered storage and copies in another region.
