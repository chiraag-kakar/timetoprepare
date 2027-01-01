---
tags: ["append-only log", "consumer group", "offset"]
sources: [["Azure Architecture Center: publisher and subscriber", "https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber"]]
---

**The question.** Design an in-memory message queue with topics and consumer groups. Each group receives every message. If a group stops, it can continue later at the same place.

## Requirements
- `publish(topic, message)`.
- `poll(topic, group, max)` gets the next messages.
- `commit(topic, group, number)` confirms: "we are done with everything up to this number".
- Several groups do not influence each other.

## The classes
- **Topic**: a list of messages and one position for each group.
- **Broker**: knows all topics by name.

```classes
B (1,0) Broker
T (1,1) Topic
P (0,0) Publisher
C (2,0) Consumer
P uses B
C uses B
B has T
```

## How we get there
**Call all listeners directly**: one slow one stops everybody, and whoever joins later has missed everything.

**A separate queue for each group**: independent, but each message is stored several times and is gone after reading.

**One list, several bookmarks**: a message is only appended and never removed by reading. Each group only has **one number**: how far it has read. Like a book in a library in which every reader has their own bookmark. This is the basic idea of Kafka.

## The complete code
[[class-design]]

## Walk through an example
Topic "orders": m0, m1, m2. Groups "invoice" and "shipping", both at 0.

1. invoice: `poll` with max 2 gets m0 and m1. The bookmark stays at 0.
2. It works, then `commit(1)`: done up to m1. The bookmark moves to 2, the next one to read.
3. shipping: `poll` gets m0 and m1 and **crashes** before the commit.
4. After the restart, its `poll` gives m0 and m1 **again**. Nothing is lost, but m0 may be processed twice.

## What typically breaks, and a test for it
A reader confirms position 10 after it has **fetched** messages 5 to 10, but before processing them. It crashes at 7. 7 to 10 are never processed. So confirm after the work. Then 5 to 7 come twice, and the work must be able to stand that. The second error: a reader that is slow for a long time while old messages are deleted. Its position points to nothing. Decide: start at the oldest one still there and report how many are missing. Not in silence.

## Interview questions
**Why do reading and confirming have to be separate?** If `poll` moved the bookmark immediately, the messages would be lost in the event of a crash. So we confirm only after the work. This gives **at least once**. The work therefore has to be safe to repeat, for example by remembering the ids of the messages.

**The list grows forever.** Remove the beginning when all groups have read it, or after a certain time. Remember how many were removed, so that the numbers remain the same: message 5,000 is then at place 5,000 − removed.

**How does a reader wait for new messages without constantly asking?** With a **condition variable**: `poll` goes to sleep if there is nothing, and `publish` wakes it up. With a maximum waiting time, so that it does not hang forever.

**A message always causes an error.** After three attempts, put it in a separate list (**dead letter queue**) and continue. Otherwise it blocks everything behind it.

**Several readers in the same group?** Divide the topic into partitions by key. Each reader gets some. The order then only applies within a partition.

## The same question at large scale
1 million messages per second, stored for a week, on many machines.

```diagram
p (0,1) Writers
a (1,0) Part 1
b (1,1) Part 2
c (1,2) Part 3
x (2,1) Copies
g (3,1) Readers
k (2,2) Leader
p -> a
p -> b
p -> c
b -> x
x -> g
k -> x
```

Each partition has a leader and two copies. A message counts as stored when at least two have it. The detailed answer is on the page "Design a distributed message queue".
