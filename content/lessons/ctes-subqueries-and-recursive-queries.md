---
sources: [["PostgreSQL: WITH queries", "https://www.postgresql.org/docs/current/queries-with.html"]]
---

## Give every step a name
"Customers whose last order was larger than their average."

```sql
WITH ranked AS (
  SELECT customer_id, total,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC) AS place,
         AVG(total)   OVER (PARTITION BY customer_id) AS average
  FROM orders
)
SELECT customer_id, total, average FROM ranked WHERE place = 1 AND total > average;
```
A **CTE** (common table expression) is a named step that exists only for this query. You read it from top to bottom, like a recipe.

## Three kinds of subqueries

| Kind | Example | Runs |
|---|---|---|
| one value | `WHERE total > (SELECT AVG(total) FROM orders)` | once |
| a list | `WHERE id IN (SELECT customer_id FROM orders)` | once |
| **correlated** | `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)` | for each row, at least in theory |

`EXISTS` stops at the first hit, and it does not mind NULL. `NOT IN` with a single NULL in the list returns nothing at all.

## Walking through a tree
`staff(id, name, boss_id)`. Who works below Ann (id 1), at any depth?

```sql
WITH RECURSIVE team AS (
    SELECT id, name, 1 AS depth FROM staff WHERE boss_id = 1        -- the beginning
  UNION ALL
    SELECT s.id, s.name, t.depth + 1
    FROM staff s JOIN team t ON s.boss_id = t.id                     -- one step further
)
SELECT * FROM team;
```

By hand, with Ben and Cem below Ann, and Dan below Ben:

| Round | New rows |
|---|---|
| beginning | Ben, Cem (depth 1) |
| 1 | Dan (depth 2) |
| 2 | none, so it stops |

Each round only looks at the rows that were **new** in the previous round. It is a breadth-first search.

## The query that never ends
Somebody enters Dan as Ann's boss. Now there is a circle: Ann → Ben → Dan → Ann. The query runs until the disk is full.

Two ways to stop it:
```sql
WHERE t.depth < 20                          -- a hard limit
CYCLE id SET is_cycle USING path            -- after the closing bracket of the CTE, PostgreSQL 14 and later
```
Always put in a limit, even if "there cannot be any circles". And set `statement_timeout`.

## Is a CTE slower?
In PostgreSQL before version 12, each CTE was calculated completely and stored first, even if you only needed one row of it. Since 12, a CTE that is used **once** is built into the query. If it is used twice, it is calculated once and stored. You can decide it yourself with `AS MATERIALIZED` or `AS NOT MATERIALIZED`. If a query became slow because of a CTE, look here first.

## Interview questions
**When do you use a CTE and when a temporary table?** A CTE for readability within one query. A temporary table if several queries use the result, or if it is so large that an index on it is worth it.

**How would you store a tree so that reading is fast?** With `boss_id`, changing is trivial and reading is recursive. With a path as text (`1/4/9`), "everything below 4" is a search for a beginning, but moving a branch changes all rows in it. Choose by what happens more often.

**Do you need a graph database for this?** Not for a tree with some thousand nodes. It becomes interesting if most of your questions are "connected over how many corners?", over many kinds of links and with unknown depth.

**What does `UNION` do in place of `UNION ALL`?** It removes duplicates in each round. In simple cases this also stops circles, but only if the rows are completely equal. With the column `depth`, they never are.
