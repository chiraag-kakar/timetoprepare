---
tags: ["expand and contract", "lock queue", "backfill", "ghost table", "NOT VALID"]
sources: [["PostgreSQL: ALTER TABLE", "https://www.postgresql.org/docs/current/sql-altertable.html"], ["PostgreSQL: lock modes", "https://www.postgresql.org/docs/current/explicit-locking.html"]]
---

How do you change a table with a billion rows while thousands of people are using it? In small steps, and with respect for **locks**.

## The hidden danger
`ALTER TABLE` needs the strongest lock on the table, even if the work takes only a millisecond. If a long query is running at that moment, your change waits. And now the bad part: **all new queries wait behind your change**. So one harmless change plus one slow report stops the entire website.

The solution is `lock_timeout`: "If I do not get the lock within 2 seconds, I give up and try again later."

## The method: expand and contract
1. **Expand**: add the new thing without removing the old one.
2. The program writes to **both** places.
3. Copy the old data in small portions (**backfill**).
4. The program reads from the new place.
5. **Contract**: remove the old thing, some weeks later.

Between any two steps, both the old and the new version of the program must work, because during a deployment both run at the same time.

## Three seconds that become an outage
```sql
ALTER TABLE orders ADD COLUMN note text;     -- needs only 5 ms
```
It is harmless, and yet the shop stands still for 4 minutes:

1. An analyst has been reading the table for 4 minutes. She holds a weak lock.
2. Your `ALTER` needs the strongest lock and **waits** for her.
3. All new queries, even simple reads, line up **behind you**, because they do not fit together with your lock.
4. After 10 seconds, all connections of the pool are used up. The shop is down, although nothing has been changed yet.

The protection is one line, and it belongs before every change:
```sql
SET lock_timeout = '2s';
ALTER TABLE orders ADD COLUMN note text;     -- if it does not work: wait, try again
```

**Filling a billion rows**: in pieces of 5,000 with a pause. At 5,000 rows in 50 ms and a pause of 50 ms, that is 50,000 per second, so 5.5 hours. A single `UPDATE` over everything would hold one transaction for hours, produce a billion dead rows and hold up all copies.

And create indexes only with `CREATE INDEX CONCURRENTLY`. If it is cancelled, an invalid one remains. Look for it and delete it.

## Interview questions
**Add a NOT NULL column to a table with a billion rows, without an interruption.**

```
SET lock_timeout = '2s';
ALTER TABLE users ADD COLUMN country text;
-- batches, repeated by a script
UPDATE users SET country = 'IN'
WHERE id > $last AND id <= $last + 5000 AND country IS NULL;
ALTER TABLE users ADD CONSTRAINT country_set
  CHECK (country IS NOT NULL) NOT VALID;
ALTER TABLE users VALIDATE CONSTRAINT country_set;
ALTER TABLE users ALTER COLUMN country SET NOT NULL;
```

Step by step: 1. Add the column **without** NOT NULL. This is only an entry in the catalogue and takes milliseconds. 2. New versions of the program fill it. 3. Fill old rows in portions of 5,000, each in its own transaction, with short pauses. 4. Add a condition with `NOT VALID`. It is checked only for new rows. 5. `VALIDATE` checks the old rows without blocking others. 6. Now `SET NOT NULL` is quick, because PostgreSQL already knows that no value is missing.

**A harmless ALTER TABLE stopped the entire website. How can this happen?** Through the queue behind the lock, as described above. Always set `lock_timeout`, and look for long transactions beforehand.

**How do you create an index without blocking?** With `CREATE INDEX CONCURRENTLY`. It takes longer, but people can continue to write. If it fails, an invalid index is left over. Delete it and begin again.

**May you rename a column?** Not in one step, because the old program still asks for the old name. Treat it as a new column with copying.

**Why not change all rows with a single UPDATE?** It would create a billion old versions, hold locks for a long time, and copies of the database would fall far behind.
