---
sources: [["PostgreSQL: window functions", "https://www.postgresql.org/docs/current/tutorial-window.html"]]
---

`GROUP BY` turns many rows into one. A **window function** calculates over many rows but **keeps each one**. It is like a class list: next to every pupil stands their own mark **and** their place in the class.

```sql
function(...) OVER (PARTITION BY group ORDER BY order_of_rows)
```

The table for all examples: `sales(day, shop, product, amount)`.

## 1. The best three per group
```sql
SELECT * FROM (
  SELECT shop, product, SUM(amount) AS total,
         ROW_NUMBER() OVER (PARTITION BY shop ORDER BY SUM(amount) DESC) AS place
  FROM sales GROUP BY shop, product
) x WHERE place <= 3;
```

With equal values, the three functions differ:

| Total | ROW_NUMBER | RANK | DENSE_RANK |
|---|---|---|---|
| 90 | 1 | 1 | 1 |
| 80 | 2 | 2 | 2 |
| 80 | 3 | 2 | 2 |
| 70 | 4 | **4** | **3** |

Always ask: "What should happen if two are equal?" This question alone makes a good impression.

## 2. Running total and moving average
```sql
SUM(amount) OVER (PARTITION BY shop ORDER BY day)                                   -- so far
AVG(amount) OVER (PARTITION BY shop ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)  -- 7 rows
```
**The trap**: without `ROWS`, the standard is `RANGE`. Then all rows with the **same day** are counted together, and the running total jumps. Also: 7 **rows** are only 7 **days** if no day is missing.

## 3. Compared with the previous row
```sql
amount - LAG(amount) OVER (PARTITION BY shop ORDER BY day) AS change
```

## 4. Remove duplicates, keep the newest
```sql
ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC, id DESC) = 1
```
The `id` at the end decides if two have the same time. Otherwise the result changes from run to run.

## 5. Days in a row (gaps and islands)
"For how many days in a row was Ann active?"

```sql
SELECT person, MIN(day) AS first_day, COUNT(*) AS length
FROM (SELECT person, day,
        day - (ROW_NUMBER() OVER (PARTITION BY person ORDER BY day))::int AS island
      FROM (SELECT DISTINCT person, day FROM visits) v) x
GROUP BY person, island;
```

Why does this work?

| Day | Number | Day minus number |
|---|---|---|
| 3 May | 1 | 2 May |
| 4 May | 2 | 2 May |
| 5 May | 3 | 2 May |
| 9 May | 4 | **5 May** |

As long as the days follow each other, both rise by 1, and the difference stays the same. A gap changes it. So each island has its own number.

## Three errors that cost points
- `NOT IN (SELECT ...)` with a single NULL in the list returns **nothing at all**. Use `NOT EXISTS`.
- A condition on the right table in `WHERE` turns a `LEFT JOIN` into a normal join. It belongs in the `ON`.
- Joining orders with items **and** payments multiplies the rows. The sum is too large. First sum up each one on its own, then join.

## Interview questions
**May a window function stand in WHERE?** No. WHERE is calculated before. Put the query inside another one, or use `QUALIFY` where it exists (Snowflake, BigQuery, DuckDB).

**In which order does SQL work?** FROM and JOIN, WHERE, GROUP BY, HAVING, window functions, SELECT, DISTINCT, ORDER BY, LIMIT. This explains most error messages.

**The query with a window is slow. What do you do?** An index on (partition, order) saves the sorting. Filter as early as possible. For "the best 3 of a few groups", a LATERAL join with an index is often much faster.

**How do you calculate retention?** For each person the week of the first visit, for each visit the difference to it, then count the different people per week and difference, and divide by the size of week 0.
