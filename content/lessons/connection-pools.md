---
tags: ["connection pool", "pgbouncer", "Little's law", "transaction pooling"]
sources: [["HikariCP: about pool sizing", "https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing"]]
---

Opening a connection to a database is expensive. So programs keep some connections open and lend them out: this is a **connection pool**. The surprising part: **more connections often make everything slower**.

## Why more is not better
The database has, for example, 8 cores. It can really work on only about 8 queries at the same time. If 500 arrive at the same time, they share the cores, the system switches back and forth, and they wait for each other's locks.

Think of a kitchen with 8 cooks. If you send in 500 orders at the same time, no meal is ready sooner. It is better if the orders wait outside in an orderly queue.

## More connections, fewer answers
A database with 8 cores. Each query needs 5 ms of computing time. So the maximum is 8 / 0.005 = 1,600 per second.

| Connections | Per second | Average time |
|---|---|---|
| 8 | 1,600 | 5 ms |
| 20 | 1,600 | 12 ms |
| 200 | 1,300 (switching, locks) | 150 ms |

From 8 on, more connections only bring more **waiting**. If queries also wait for the disk, a few more help. This is where the rule of thumb comes from.

**The calculation that is often forgotten**: 40 copies of your program with 20 connections each are 800. PostgreSQL permits 100 by default. When scaling up on Black Friday, copy 6 gets "too many clients", exactly at the wrong moment. So calculate: copies · size ≤ limit, or put PgBouncer in between.

**The deadlock with yourself.** A pool with 10. Each request takes one connection and, in the middle, calls a function that takes a **second** one. With 10 requests at the same time, each holds one and waits for another. Nobody ever continues. Pass on the first connection. And set a time limit for waiting (for example 2 seconds), so that it becomes an error that you can see.

## Interview questions
**How do you choose the size of a pool?** A known starting point: **number of cores · 2, plus a few** for the disk. For 8 cores, that is about 20. Then measure. With **Little's law** you can check: connections in use = queries per second · duration of each. 2,000 queries per second of 5 ms each need 10 connections. If a query suddenly takes 50 ms, it is 100. So an empty pool is often a sign of **slow queries** and not of a pool that is too small.

Do not forget to count all copies of your service: 40 copies with 20 connections each are 800.

**All requests hang, but the database is almost idle. What is happening?** The connections are lent out, but nothing is being done with them. The classic reason: the program opens a transaction, then calls another service over the network and waits. The connection is occupied during this time. Never make a network call within a transaction. Other reasons: connections that are never given back, or a request that holds one connection and waits for a second one.

**What breaks when you switch to transaction pooling?** With many services, you put a program such as **PgBouncer** in between. In transaction mode, you get a connection only for the duration of one transaction. So thousands of clients can share a few dozen connections. But nothing may last between two transactions: no settings with `SET`, no temporary tables, no `LISTEN`, no locks for the entire session. Prepared statements work only if the pooler supports them.

**One pool for everything?** No. Give reports and background work their own small pool. Then they cannot take the connections away from the users.

**What do you measure?** Waiting time for a connection, connections in use, and transactions that are open and idle. The last number should be almost zero.
