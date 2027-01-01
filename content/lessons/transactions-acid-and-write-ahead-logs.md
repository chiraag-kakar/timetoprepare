---
tags: ["ACID", "WAL", "isolation level", "MVCC"]
sources: [["PostgreSQL: write-ahead logging", "https://www.postgresql.org/docs/current/wal-intro.html"]]
---

Imagine a transfer: 100 euros are taken from account A, and then the power fails. The money must not disappear. **Transactions** and the **write-ahead log** make sure of this.

## Transactions and ACID
A **transaction** combines several steps into one unit. ACID stands for four promises. In the example of the transfer:

- **Atomicity**: all or nothing. Either both accounts are changed, or neither.
- **Consistency**: the rules hold before and after. For example, no account falls below zero.
- **Isolation**: others do not see the state in between, in which the money is on no account.
- **Durability**: once "done" has been confirmed, it stays, even after a power cut.

## The write-ahead log (WAL)
The rule is simple: **first write down what you are going to do, then do it.**

1. The database writes the change as a short line at the end of a log.
2. It makes sure with fsync that this line is on the disk.
3. Only now does it confirm "done".
4. The actual data pages are changed in memory and written to the disk later.

After a crash, it reads the log. What was confirmed is done again. What was not finished is undone. Why not write the pages directly? They lie scattered all over the disk. One line at the end of a file is much faster.

## The isolation levels
Perfect isolation is expensive. So there are levels, and each one prevents more mistakes:

- **Read uncommitted**: you may see unfinished changes of others (**dirty read**). Almost never used.
- **Read committed**: you see only finished changes. But if you read the same row twice, it may have changed in between (**non-repeatable read**).
- **Repeatable read**: a row you have read stays the same for you. According to the standard, new rows may still appear (**phantom**).
- **Serializable**: the result is as if all transactions had run one after the other. Safest, but transactions may be cancelled and have to be repeated.

Databases differ in the details. PostgreSQL uses read committed as the default.

## A power cut, step by step
1. 10:00:00.000 Transaction 7 takes 100 from A. The page changes **in memory**. A line goes into the log buffer.
2. 10:00:00.002 It adds 100 to B. Another line.
3. 10:00:00.003 COMMIT. The log is written with `fsync`. The client reads "done".
4. 10:00:00.004 Transaction 8 begins and changes C, without COMMIT.
5. 10:00:00.005 **Power cut.** On the disk: the old pages, and the log with everything from 7.
6. Restart: the database begins at the last **checkpoint** and repeats every change from the log. A and B are right. 8 never confirmed, so its change does not count.

**What it costs.** An `fsync` on a good SSD takes about 0.1 to 1 ms. One after the other, that would be at most a few thousand confirmations per second. So databases collect: if 50 transactions finish at the same moment, one `fsync` is enough for all (**group commit**).

**The dangerous setting.** `synchronous_commit = off` answers before the disk has confirmed. This is much faster. After a crash, the last fraction of a second is missing, although the client was told "done". Fine for clicks, never for money.

## Interview questions
**Two people buy the last ticket at the same time. How do you prevent this?** Either lock the row (`SELECT ... FOR UPDATE`), so the second one waits. Or change it with a condition: `UPDATE tickets SET left = left - 1 WHERE id = 7 AND left > 0`. If no row was changed, the ticket is gone.

**How does a database survive a power cut?** With the log: everything confirmed is in it and is repeated after the start.

**What needs a transaction, and what does not?** Money, stock and seats do. A counter for likes may be wrong by one for a short time.
