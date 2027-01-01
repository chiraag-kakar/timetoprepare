---
tags: ["event loop", "skip list", "listpack", "RDB", "AOF", "hash slot", "approximate LRU"]
sources: [["Redis: persistence", "https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/"]]
---

**Redis** stores data in memory and is known for its speed: more than 100,000 requests per second on a single thread. This page explains why, and where the dangers are.

## Why it is so fast
- All data is in the **main memory**. An access takes less than a microsecond. The network is the slow part.
- One thread does all commands **one after the other**. So it needs no locks, and each command is atomic.
- It uses an event loop (epoll) and can look after thousands of connections. Newer versions use additional threads for reading and writing on the network, but still run the commands in one.

A picture: one very quick cashier who never has to coordinate with anybody.

## Worked example: does it fit?
10 million sessions of 300 bytes each. Not 3 GB, but about 4 to 5 GB: each key also needs a name, a pointer, an expiry time and management data, together about 100 bytes.

During a background copy (RDB), Redis creates a second process that shares the memory. Each page that is changed **during** this time is copied. With many writes, it can briefly need almost twice as much. So give it at most 60 to 70% of the machine.

**Find what is slow**: `SLOWLOG GET 10`, `redis-cli --bigkeys`, `INFO commandstats`.

**A failure, step by step.** A developer runs `KEYS user:*` on 50 million keys. It takes 20 seconds, and for this time **nobody** gets an answer. The monitoring sees no sign of life and starts a failover. Now the copy takes over, the old one wakes up, and for a moment there are two. A command for debugging has become an outage. So forbid it with access rules (ACL).

## Interview questions
**What can block Redis?** Any command that takes long, because everybody waits behind it: `KEYS *` (goes through all keys), sorting a million elements, a long script, or deleting a huge key. Use `SCAN` in small steps and `UNLINK`, which deletes in the background.

**How does Redis survive a restart, and how much can be lost?** There are two methods. **RDB** is a complete copy at certain times. It is compact, but you lose everything after the last copy. **AOF** is a log of all changes. With the usual setting it is written to the disk every second, so you lose about one second at most. Many use both.

**One key is 500 MB. Why is this a problem?** Deleting or copying it blocks all others. It lies completely on **one** server and cannot be divided. Reading it fills the network. Divide it into many small keys, for example by the hash of the user number.

**What happens when the memory is full?** That depends on the setting: refuse writes, or remove keys. With LRU, Redis takes a few random keys and removes the one that was not used for the longest time. This is not exact, but almost as good and much cheaper.

**How does it work with several servers?** With **replication** there is one leader with copies. The copies are slightly behind, so a confirmed write can be lost if the leader fails at that moment. With **Cluster**, the keys are divided into 16,384 slots. Commands with several keys work only if all are in the same slot. With `{user42}:cart` and `{user42}:name` you can force this.

**Is it suitable for locks and money?** For a lock that only avoids double work, yes. If something must be absolutely correct, use a database.

**What is pipelining?** You send many commands without waiting for each answer. This saves waiting time on the network and is often ten times faster.
