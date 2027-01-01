---
sources: [["PostgreSQL: index types", "https://www.postgresql.org/docs/current/indexes-types.html"], ["PostgreSQL: BRIN", "https://www.postgresql.org/docs/current/brin.html"]]
---

An index is a copy of some data in a different **order**. So for each query, ask: which order would make it easy?

## Five queries, five answers

| Query | Index | Why |
|---|---|---|
| `WHERE customer_id = 7 ORDER BY created_at DESC LIMIT 20` | B-tree on `(customer_id, created_at DESC)` | the 20 rows stand next to each other |
| `WHERE tags @> '{red}'` or a JSON field | **GIN** | one entry per **element**, like the index at the end of a book |
| "restaurants within 2 km", overlapping times | **GiST** | boxes inside boxes, for things that can overlap |
| a log with 5 billion rows, `WHERE at BETWEEN ...` | **BRIN** | only the smallest and largest value per block of pages |
| `WHERE status = 'open'`, and 0.1% are open | **partial** B-tree | contains only these rows |

## Order of the columns, worked through
Index on `(country, city, age)`:

| Condition | Is it used? |
|---|---|
| `country = 'DE'` | yes |
| `country = 'DE' AND city = 'Berlin'` | yes, both |
| `country = 'DE' AND age = 30` | country narrows it down, age is only checked afterwards |
| `city = 'Berlin'` | hardly: in the phone book, you cannot search for the first name alone. PostgreSQL 18 can jump from country to country (**skip scan**), which helps if there are few countries |
| `country = 'DE' AND city > 'B' AND age = 30` | up to city. After a **range**, the order is of no more use |

So: equality first, then the range or the sorting.

## Small, targeted indexes
```sql
CREATE INDEX ON jobs (created_at) WHERE status = 'open';           -- 0.1% of the size
CREATE UNIQUE INDEX ON users (lower(email)) WHERE deleted_at IS NULL;
CREATE INDEX ON orders (customer_id) INCLUDE (total);              -- index-only scan
```
The second one is also a **rule**: each address only once among the active users. Deleted ones may repeat it.

## BRIN, calculated
5 billion rows of 100 bytes are about 500 GB, 60 million pages. By default, BRIN notes the smallest and largest value for every 128 pages: about 480,000 entries, a few MB. A B-tree would have over 100 GB.

The condition: the rows lie on the disk roughly in this order. For a log this is true. If you later change old rows or insert them in the wrong order, each block covers "everything", and the index is worthless. Check it: `SELECT correlation FROM pg_stats WHERE tablename = 'log' AND attname = 'at';` should be close to 1.

## What each index costs
A table with 8 indexes: one new row means one write to the table and 8 to indexes. A change to a column that is in **no** index can be much cheaper in PostgreSQL, because no index entry is needed if the page still has space (HOT update). A superfluous index on `updated_at` destroys this for every change.

Find the ones that nobody uses:
```sql
SELECT relname, indexrelname, idx_scan, pg_size_pretty(pg_relation_size(indexrelid))
FROM pg_stat_user_indexes WHERE idx_scan = 0 ORDER BY pg_relation_size(indexrelid) DESC;
```
Before you delete one: does it belong to a UNIQUE rule? Is it perhaps used on the copy for reading, which has its own counters?

## Interview questions
**The index exists, but the database does not use it. Why?** Five frequent reasons: a function on the column, a different type, too many hits (then reading everything is cheaper), old statistics, or a wrong order of the columns.

**An index on a column with two values?** Usually useless as a whole. As a **partial** index on the rare value, excellent.

**How do you search for `%phone%` in the middle of a text?** Not with a B-tree. With `pg_trgm`, a GIN index on pieces of three letters. For real language search (word forms, ranking), a text index or a search engine.

**How do you create one on a table in operation?** `CREATE INDEX CONCURRENTLY`, outside a transaction. See [changing a table that is in use](/lessons/online-schema-changes).
