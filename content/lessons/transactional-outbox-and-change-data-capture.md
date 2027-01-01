---
tags: ["dual write", "outbox", "CDC", "idempotent consumer", "inbox"]
sources: [["Debezium: outbox event router", "https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html"], ["Azure Architecture Center: idempotent consumer", "https://learn.microsoft.com/en-us/azure/architecture/patterns/idempotent-consumer"]]
---

You store an order in the database and want to inform other services: "Order placed." These are two systems, and the program can crash between the two steps. The **outbox pattern** solves this.

## The dual write problem
- Store first, then send: if the program crashes in between, the order exists, but nobody hears about it.
- Send first, then store: if storing fails, the others hear about an order that does not exist.

No retry in the program helps, because after the crash nobody is there to retry.

## The solution
Use the one transaction that you have:

1. In the **same transaction**, write the order **and** a row into the table `outbox`: "event 91: order 77 placed."
2. A separate small program, the **relay**, reads the table, sends the events, and marks them as sent.

Either both exist or neither. If the relay crashes, it continues later.

The relay can ask regularly (simple). Or a tool such as **Debezium** reads the log of the database (**change data capture**, CDC). This is faster and puts hardly any load on the database. But if it stops, the database has to keep its log, and the disk can become full.

## From the outbox to the analysts
The same log reader that empties the outbox can also copy entire tables into an analytics store. What has to be added, such as the first copy without a gap and tombstones, is shown in the [change-data-capture platform](/lessons/design-a-change-data-capture-analytics-platform).

## The numbers of a relay
2,000 orders per second. The relay asks every 100 ms: "What is new?"
```sql
SELECT id, payload FROM outbox WHERE sent_at IS NULL
ORDER BY id LIMIT 500 FOR UPDATE SKIP LOCKED;
```
Ten rounds of 500 are 5,000 per second, enough with reserve. On average, an event waits 50 ms.

**Three traps**

**1. The gap in the numbers.** Transaction 1 gets id 100, transaction 2 gets 101 and is finished **first**. If the relay remembers "everything up to 101 has been sent", 100 is lost when it appears a moment later. So do not remember a position, but mark each row, as above.

**2. The order.** With `SKIP LOCKED` and two relays, one can send "cancelled" before the other sends "ordered". If the order counts, one relay per group of keys: `WHERE hash(key) % 4 = 0`.

**3. The table grows.** 2,000 per second are 170 million per day. Deleting individually burdens the database a second time. Divide the table by day and drop the old part at once.

And because the relay can crash between "sent" and "marked", each event arrives **at least** once. The receiver must recognise the number.

## Interview questions
**You write to the database and send to Kafka. What can go wrong?** The two cases above.

**How do you build reliable events without a distributed transaction?** Outbox on the side of the sender, idempotence on the side of the receiver.

**A receiver gets the same event twice. How is this harmless?** The relay can crash after sending but before marking. Then it sends again. So the receiver stores the number of each processed event in a table, in the **same transaction** as its effect. If the number is already there, it skips the event.

**How do you keep the right order?** Use the order number as the key, so that all events of an order go into the same partition. Give each event a version, so that receivers can ignore older ones. Attention when reading by rising numbers: a transaction with a smaller number may be finished later and be overlooked.

**Why not send the changes of the tables directly with CDC?** It is quick to set up, but then all others depend on the structure of your tables. With an outbox, you send an event that you have designed on purpose, and you can change your tables freely.

**What about calling a payment provider?** It cannot take part in your transaction either. Create a unique key **before** the first attempt, send it with each attempt, and compare your data with the provider's afterwards.
