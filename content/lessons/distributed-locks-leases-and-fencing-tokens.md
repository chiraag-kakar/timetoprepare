---
tags: ["lease", "TTL", "fencing token", "Redlock", "split brain"]
sources: [["How to do distributed locking", "https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html", "2016"]]
---

A **distributed lock** should make sure that only one of several servers does something at a time. It sounds easy, but has a hidden trap: a computer can **fall asleep** while it holds the lock.

## Lock with an end time
If a server crashes while holding a lock, nobody would ever release it. So the lock gets an end time, for example 30 seconds. This is called a **lease**. In Redis: `SET lock my-id NX PX 30000`. NX means "only if it does not exist yet".

When releasing it, check whether it is still **yours**, in one single step (with a small script). Otherwise you delete the lock of somebody else.

## The trap
1. A gets the lock for 30 seconds.
2. A is paused for 40 seconds, by garbage collection or because the virtual machine was moved.
3. The lock ends. B gets it and writes.
4. A wakes up, does not know anything about it, and also writes. Now the data is broken.

Checking the time directly before writing does not help. A can be paused exactly after this check.

## Fencing: the number that protects
Each time the lock is given out, the lock service also gives a **number that only grows**.

1. A gets the lock with the number 33 and falls asleep.
2. The lock ends. B gets it with the number 34, and writes. The storage remembers 34.
3. A wakes up and writes with 33.
4. The storage sees 33 < 34 and **refuses**.

The storage must check, not A. In a database this is one condition:

```sql
UPDATE reports SET body = $1, fence = 33
WHERE id = 7 AND fence <= 33;
```

No row changed: you were too late. Redis with `SET NX` has no such number. ZooKeeper and etcd have one (the version of the entry).

## How long should the lease be?
Assume that the work usually takes 2 seconds, and at worst 10. The holder extends the lease every third of its time.

- **Lease of 5 s**: a pause of 6 s already leads to two holders.
- **Lease of 30 s**: extended every 10 s. After a crash, everybody waits up to 30 s.
- **Lease of 10 min**: almost never two holders, but a crash stops the work for ten minutes.

So the question is: how long may the work stand still after a crash? That is your lease. Safety comes from the number, and not from the length.

## Do you need the lock for correctness or for saving work?
- **To save work**, for example so that only one server calculates the report. If two do it once a month, nothing bad happens. Then Redis is enough.
- **For correctness**, for example so that money is paid only once. Then a lock with a time limit alone is **never** enough. You need the number, or better, something that makes the second attempt harmless.

## Usually there is something simpler
- A unique key in the database: “one payout per order and day”.
- `SELECT … FOR UPDATE` inside one transaction, if everything is in one database.
- Divide the work: server 3 is responsible for all customers whose number ends in 3.
- A queue that gives each message to one worker, and workers that may repeat.

## Interview questions
**Build a distributed lock with Redis. What can go wrong?** The implementation is above. Problems: the pause described. Deleting the lock of somebody else. And if Redis itself fails over to a copy that does not know the lock yet, two servers can hold it.

**What is a fencing token, and who has to check it?** With each lock you get a number that is always **larger** than the one before. A gets 33, B gets 34. Each write carries its number. The **storage** remembers the highest number so far and refuses lower ones. When A wakes up with 33, it is refused. It is important that the storage checks this and not the client. In a normal database, a condition is enough: `UPDATE ... WHERE token <= 33`.

**When do you avoid a distributed lock altogether?** Almost always when there is something simpler: a unique constraint, an `UPDATE` with a condition, a queue in which each key has only one worker, or an action that may be repeated without harm.

**What is the lock for?** Ask this first. If it only **saves work** (not calculating the same report twice), a simple lock in Redis is fine. An accident costs only time. If **correctness** depends on it (money), you need fencing, or a system such as etcd or ZooKeeper that provides rising numbers.

**How long should a lease last?** Clearly longer than normal pauses. Renew it after about a third of the time, and stop working immediately if this fails.
