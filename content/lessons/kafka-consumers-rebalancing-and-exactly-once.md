---
tags: ["consumer group", "rebalance", "idempotent producer", "transaction", "KRaft"]
sources: [["Kafka 4.2.0 release", "https://kafka.apache.org/blog/2026/02/17/apache-kafka-4.2.0-release-announcement", "2026"]]
---

Messages are in Kafka. Now several programs should share the work of reading them, without anything being forgotten or done twice.

## Consumer groups
Several readers form a **group**. Each partition is assigned to exactly **one** member. With 6 partitions and 3 readers, each one gets 2. With 8 readers, 2 have nothing to do. So in a consumer group, the number of partitions is the upper limit for parallel work.

Since version 4.2, Kafka also offers **share groups** for normal use. There, several members read from the **same** partition and confirm each message on its own, as in a classic queue. You are no longer limited by the number of partitions, but you give up the order. Use them for independent jobs, and consumer groups when the order counts.

If a member is added or fails, the partitions are distributed anew. This is called **rebalancing**. Members show that they are alive with two signals: a regular heartbeat, and the next call of `poll`. If processing a batch takes longer than `max.poll.interval.ms`, the member is considered stuck and loses its partitions.

## A slow message brings the group to its knees
A reader fetches 500 messages. Each one normally takes 100 ms, so 50 seconds. The permitted time between two fetches (`max.poll.interval.ms`) is 5 minutes. Everything is fine.

1. The payment service becomes slow: 700 ms per message. 500 · 0.7 = 350 seconds.
2. After 300 seconds, the group considers the reader to be dead and gives its partitions to another one.
3. This one begins at the last **confirmed** position, with the same 500. It also takes 350 seconds.
4. The first one finishes, wants to confirm, and is refused.

Nobody makes progress, and each message is processed again and again. In the graph: the backlog rises, and rebalancing takes place all the time.

**The repair**: fetch fewer at once (`max.poll.records = 50`), confirm after each small group, and set a time limit for the payment service. And because messages came twice, each step must be able to stand that.

**How many partitions?** 6,000 messages per second, 100 ms each: 600 have to run at the same time. With one after the other per partition, you would need 600 partitions. Better: 60 partitions with 10 at the same time in each, in order only **per key**.

## Interview questions
**Your consumers rebalance again and again. Where do you look?** The most common reason: processing takes too long. The member is thrown out, its work goes to another one, which is also too slow, and so on. Solutions: smaller batches, faster processing, a higher limit. Other reasons: long garbage collection, restarts with each deployment (**static membership** helps), or an old method that moves all partitions each time (**cooperative** rebalancing moves only what is necessary). Kafka 4 also has a new protocol in which the server plans the distribution step by step. Clients switch it on with `group.protocol=consumer`.

**Explain exactly-once in Kafka. Where does it end?** There are three parts. The **idempotent producer** numbers its messages, and Kafka throws repeated ones away. A **transaction** writes several messages and the read position together, all or nothing. Readers with `read_committed` see only what is finished. So for "read from Kafka, calculate, write to Kafka" each message counts exactly once.

It ends at the border of Kafka. An email, a payment or another database does not take part in the transaction. There you need an idempotent receiver: store the id of the message together with the result, and skip ids you already know.

**How many partitions should a topic have?** Calculate: desired throughput divided by what one partition can take, and desired throughput divided by what one reader can process. Take the larger number and add some reserve. Example: 60 MB per second, one reader manages 5 MB per second: at least 12, so perhaps 18. Later changes are awkward: a key may then go into a different partition, and the order for it is broken.

**A message always causes an error. What now?** Try a few times, then put it with the reason into a separate topic, the **dead letter queue**, and go on. Otherwise it blocks everything behind it.
