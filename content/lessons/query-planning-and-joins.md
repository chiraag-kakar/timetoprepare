---
tags: ["planner", "statistics", "selectivity", "nested loop", "hash join", "EXPLAIN"]
sources: [["PostgreSQL: using EXPLAIN", "https://www.postgresql.org/docs/current/using-explain.html"]]
---

In SQL you say **what** you want and not **how** to get it. The way is chosen by the **query planner**. If a query is slow, you have to understand what it chose, and why.

## How the planner decides
It thinks of several ways, estimates the cost of each, and takes the cheapest. For this it has to guess how many rows each step will return. The basis is **statistics**, which the database collects from samples: how many different values, which ones are frequent.

If the guess is wrong, the plan is bad. This is the reason for most slow queries.

## Ways to read a table
- **Index scan**: jumps for each match. Good for few rows.
- **Bitmap scan**: first collects all the pages and then reads them in order. For a medium number.
- **Sequential scan**: reads everything. Best if you need a large part of the table.

## Read a bad plan, line by line
```
Nested Loop  (rows=14400) (actual rows=144000 loops=1)  time=9120 ms
  -> Seq Scan on orders  (rows=4800) (actual rows=48000)  Filter: country='DE' AND city='Berlin'
  -> Index Scan on items  (actual rows=3 loops=48000)
```
1. Look for the place where **estimated** and **actual** differ a lot: 4,800 against 48,000.
2. Why? The table has 24 million rows. The planner calculates: 10% are in DE, 0.2% in Berlin, so together 0.02% = 4,800. But everybody in Berlin is also in DE. The two are not independent.
3. The consequence: for 4,800 rows, a nested loop looked cheapest. But the lookup is carried out 48,000 times, ten times as often as planned.

The repair is not "force a hash join", but correct the estimate:
```sql
CREATE STATISTICS s (dependencies) ON country, city FROM orders;
ANALYZE orders;
```
Now it estimates about 50,000, chooses a hash join, and takes 300 ms.

**A query that is fast 5 times and then slow**: with prepared statements, PostgreSQL may change to a general plan after five executions, which does not look at the values. For very uneven data (one customer with half of all rows), this is wrong for somebody. `plan_cache_mode = force_custom_plan` helps.

Always read with `EXPLAIN (ANALYZE, BUFFERS)`. `BUFFERS` shows whether something came from memory or from the disk.

## Interview questions
**Compare nested loop, hash join and merge join.** Take customers and orders.

- **Nested loop**: for each customer, look up the orders. Perfect for 10 customers with an index, terrible for a million.
- **Hash join**: build a hash table from the smaller side, then go through the larger one once. Good for large amounts without order.
- **Merge join**: both sides are sorted, and you walk along them together, as with a zip.

**The query took 20 ms yesterday and takes 40 seconds today. How do you find the reason?** 1. Run `EXPLAIN (ANALYZE, BUFFERS)`. 2. Compare the **estimated and the actual rows** at each step, from the inside to the outside. The first large difference is the cause. In the example, 12 rows were expected and 480,000 came, so the nested loop was a bad choice:

```
EXPLAIN (ANALYZE, BUFFERS)
SELECT ... ;
-- Nested Loop  (rows=12) (actual rows=480000 loops=1)
--   -> Seq Scan on orders (rows=12) (actual rows=480000)
--   -> Index Scan on items (actual rows=3 loops=480000)
CREATE STATISTICS place (dependencies)
  ON city, postcode FROM orders;
ANALYZE orders;
```

3. Ask what has changed: many new rows, old statistics, another parameter? 4. Repair: `ANALYZE` for fresh statistics, extended statistics for columns that depend on each other (city and postcode), a suitable index, or a different query.

**Why does the planner read the entire table although there is an index?** Because it is often cheaper. If a query matches 40% of the rows, the index would jump to almost every page, in random order. Reading everything once in order is faster. It may also be that the statistics are wrong or a function around the column prevents the use of the index.

**May you force a plan?** As first aid, yes. In the long run, repair the cause, because the data continues to change.
