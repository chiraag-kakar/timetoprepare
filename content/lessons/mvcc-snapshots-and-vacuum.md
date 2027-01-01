---
tags: ["MVCC", "xmin", "xmax", "snapshot", "vacuum", "bloat", "undo log"]
sources: [["PostgreSQL: routine vacuuming", "https://www.postgresql.org/docs/current/routine-vacuuming.html"]]
---

Somebody reads a table for a long report. At the same time, others change it. Do they have to wait for each other? Not with **MVCC** (multi-version concurrency control): the database keeps several versions of a row.

## The idea
Think of a document with printed copies. If somebody changes the text, a new version is printed. Whoever has already begun to read, reads their old copy to the end in peace. So **readers never block writers, and writers never block readers**. Only two writers of the same row still have to wait for each other.

In **PostgreSQL** each version carries two numbers: the transaction that created it, and the one that ended it. When your query begins, it gets a **snapshot**, which says which transactions were finished at this moment. It sees only versions that fit.

## Worked example: how one row grows to 4 GB
A counter row of 200 bytes is updated 100 times per second. Each update writes a new version: 20 KB per second, 1.7 GB per day. Normally vacuum removes them every minute, and the table stays at a few hundred KB.

Now a report opens a transaction with a fixed snapshot (`REPEATABLE READ`, as backups do) on Friday evening, and nobody closes it.

1. Its snapshot still needs every version from Friday.
2. Vacuum runs, but may remove nothing that is newer.
3. On Monday morning there are about 22 million dead versions, more than 4 GB. Reading **one** row walks past thousands of them.

You see it here: `SELECT relname, n_dead_tup, last_autovacuum FROM pg_stat_user_tables ORDER BY n_dead_tup DESC;`

You prevent it with `idle_in_transaction_session_timeout = '5min'`.

**The limit nobody expects.** Transaction numbers in PostgreSQL have 32 bits. Vacuum must mark old rows as "always visible" before about 2 billion have passed. If it is blocked for too long, the database refuses new writes to protect the data (**wraparound**). So watch `age(datfrozenxid)`.

## The same idea in other places
Keeping old versions until nobody needs them appears again and again: in Git, in file systems with snapshots, and in [Iceberg](/lessons/iceberg-from-the-inside-a-table-made-of-files). The price is always the same: somebody has to clean up, and one forgotten reader stops the cleaning.

**When MVCC does not help you:** two writers on the same row still wait for each other. And a snapshot can be perfectly consistent and still too old for a decision. See [write skew](/lessons/isolation-levels-and-their-anomalies).

## Interview questions
**How does PostgreSQL let readers and writers work without blocking each other?** An update does not overwrite. It writes a new version and marks the old one as ended. Each reader sees the version that belongs to its snapshot.

**A table has a million rows and needs 40 GB. What happened?** The old versions have to be cleaned up, and **vacuum** does this. It may remove only what nobody can see any more. If a transaction was left open for hours, vacuum may not remove any version that was still visible when this transaction began, or that was replaced since then. The table grows and grows: this is called **bloat**. With this query you find the oldest open transaction:

```
SELECT pid, now() - xact_start AS open_for, state, query
FROM pg_stat_activity
WHERE xact_start < now() - interval '5 minutes'
ORDER BY xact_start;
```

End it, let vacuum run, and set a time limit for idle transactions. The space becomes free **within** the file. To make the file itself smaller, it has to be rewritten, for example with pg_repack.

**How does InnoDB (MySQL) do it?** It changes the row in its place and writes the old version into a separate area, the **undo log**. Readers who need an older version follow a chain back in time. The table stays compact. But a long transaction makes this chain long, and reading becomes slow.

**What is a HOT update?** In PostgreSQL, a new version normally also needs new entries in all indexes. If no indexed column has changed and there is still room on the same page, this is not necessary. This is one more reason against unnecessary indexes.

**Should you switch off autovacuum on busy tables?** No, the opposite. Let it run more often, so that each run is short.
