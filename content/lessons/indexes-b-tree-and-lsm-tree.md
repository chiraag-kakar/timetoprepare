---
tags: ["B-tree", "LSM tree", "composite index", "covering index"]
sources: [["Use The Index, Luke", "https://use-the-index-luke.com/"]]
---

Without an index, a database has to read an entire table to find one row. An **index** is a sorted list with pointers to the rows, like the index at the end of a book. It turns millions of steps into a few.

## How a B-tree works
A **B-tree** is a very wide, sorted tree. Each page contains hundreds of keys and pointers. So three or four levels are enough for a billion rows: at each level you read one page and go on to the right child. Since everything is sorted, it also helps with ranges ("all orders from May") and with sorting.

## What an index costs
Each index has to be updated with every insert and every change. With ten indexes, one new row means eleven places to write to. An index also needs space on the disk and in memory.

## B-tree and LSM tree
**B-tree** (PostgreSQL, MySQL): changes the pages of the index in their place. Reading is fast and even. The rows themselves are a different matter: MySQL changes them in place, but PostgreSQL writes a **new version** of the row and cleans up the old one later (see [MVCC](/lessons/mvcc-snapshots-and-vacuum)).

**LSM tree** (Cassandra, RocksDB): collects new data in memory, and writes it to the disk from time to time as a sorted file. Files are never changed, but merged later (**compaction**). Writing is very fast, because it happens in order. Reading may have to look into several files. A **Bloom filter** for each file avoids most of the unnecessary searches.

## An index over several columns
An index on (country, city) is sorted first by country and, within a country, by city. This is like a phone book, sorted by last name and then by first name. It helps with a question about the country, or about country and city. It does not help with a question about the city alone.

## Worked example: from 900 ms to 0.4 ms
An `orders` table has 20 million rows. The page "my open orders" runs:

```sql
SELECT id, total FROM orders
WHERE customer_id = 42 AND status = 'open'
ORDER BY created_at DESC LIMIT 20;
```

| Index | What the database does | Rows read |
|---|---|---|
| none | reads the whole table, then sorts | 20,000,000 |
| (customer_id) | finds 3,000 orders of the customer, filters, sorts | 3,000 |
| (customer_id, status, created_at DESC) | goes to one place and reads 20 rows, already sorted | **20** |

If only 1% of all orders are open, a **partial index** is smaller still: `CREATE INDEX ... ON orders (customer_id, created_at DESC) WHERE status = 'open'`.

**How it goes wrong.** Somebody writes `WHERE lower(email) = 'ann@x.com'`. The index on `email` is sorted by the original spelling, so it cannot be used. Either store it in lower case, or create the index on `lower(email)`.

## Interview questions
**This query is slow. How do you proceed?** 1. Look at the plan with `EXPLAIN ANALYZE`. 2. Does it read the entire table ("Seq Scan"), although only a few rows are wanted? Then an index on the columns in WHERE is probably missing. 3. Is there an index that is not used? Perhaps a function stands around the column, or the types differ. 4. Is there the N+1 problem, so hundreds of small queries in place of one? 5. Change one thing and measure again.

**Why not put an index on every column?** Because each write becomes slower, and memory is wasted. A column with only a few different values, such as yes or no, gets little benefit from an index anyway.

**When do you choose an LSM tree?** When there is far more writing than reading, for example with events, logs or measurements. For normal applications with a lot of reading, choose a B-tree.

**What are read and write amplification?** How much is really read or written for one request. A B-tree writes a whole page for a small change. An LSM tree writes the same data several times when merging, and reads several files.
