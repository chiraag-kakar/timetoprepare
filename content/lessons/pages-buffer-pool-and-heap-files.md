---
tags: ["page", "slotted page", "buffer pool", "dirty page", "checkpoint", "clustered index"]
sources: [["PostgreSQL: page layout", "https://www.postgresql.org/docs/current/storage-page-layout.html"], ["PostgreSQL: routine vacuuming", "https://www.postgresql.org/docs/current/routine-vacuuming.html"]]
---

A database does not read single rows from the disk. It always reads a whole **page**: 8 KB in PostgreSQL, 16 KB in MySQL. If you understand this, you understand most questions about the speed of databases.

## What a page looks like
Think of a sheet of paper with a table of contents at the top. On the page there is a small list with pointers, and the rows are stored from the back. An index remembers "page 512, entry 3". So the page can move its rows internally without having to change the index.

## The buffer pool
Pages that were read stay in memory, in the **buffer pool**. If the pool is full, pages that have not been used for a long time are removed.

When something is **changed**, this happens:

1. The page is changed in memory. It is now called **dirty**.
2. A short line is written to the log.
3. As soon as the log is safely on the disk, the change is confirmed.
4. The page itself is written later, at a **checkpoint**.

So many scattered writes become one sequential one.

## Dead rows, counted
A table with 10 million orders. A status is changed five times per order. In PostgreSQL, each change writes a **new** version of the row.

- 10 million rows of 200 bytes: 2 GB.
- After five changes without cleaning up: 12 GB, of which 10 are dead.
- A full scan now reads six times as much, and the buffer pool is full of rubbish.

The cleaner (autovacuum) makes the space usable again, but usually does not return it to the disk. It begins when about 20% of the rows are dead. For 10 million rows, this is 2 million. For large tables, set the value lower:
```sql
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables ORDER BY n_dead_tup DESC LIMIT 5;
ALTER TABLE orders SET (autovacuum_vacuum_scale_factor = 0.02);
```
**The cause that is most often overlooked**: a transaction that has been open since yesterday. As long as somebody could still see the old versions, they must not be cleaned up. The cleaner runs and removes **nothing**.

If you leave some space free in each page (`fillfactor = 80`), the new version often fits into the same page. Then the indexes do not have to be changed.

## Interview questions
**What happens when you read a row by its id?** 1. The database looks for the id in the index and goes from page to page down the tree. The upper pages are almost always in memory. 2. It finds "page 512, entry 3". 3. It asks the buffer pool: is page 512 in memory? If not, it is read from the disk. 4. It checks whether this version of the row is visible for you. 5. It returns the columns.

**What is the difference between a heap table and a clustered index?** In PostgreSQL, the rows lie in a **heap**, without order. All indexes point to it. In MySQL (InnoDB), the table itself is sorted by the primary key and is part of its tree: a **clustered index**. Access by the primary key is very fast there. Other indexes contain the primary key, so a search goes through two trees. This is why the primary key should be short.

**Why does a query take only a tenth of the time the second time?** The first time, the pages came from the disk. Now they are in memory. When measuring, always note whether the memory was warm or cold.

**What costs more: 100 rows on one page or on 100 pages?** The latter, up to a hundred times as much. Think in pages and not in rows.

**Why can one large report slow down everybody?** It reads very many pages and can push the frequently used ones out of memory. Databases have protections against this, but it is better to run reports on a copy.
