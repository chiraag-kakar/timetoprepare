---
tags: ["OLAP", "columnar storage", "run-length encoding", "vectorized execution", "star schema"]
sources: [["The Parquet file format", "https://github.com/apache/parquet-format"]]
---

Your shop's database is excellent for "show me order 42", but for "turnover per country over two years" it needs minutes. A **column store** answers the second question in under a second. The reason is the way in which the data lies on the disk.

## Rows or columns
Imagine a table with 100 columns, printed on paper. In a **row store**, each sheet contains one complete order. To add up all the amounts, you have to pick up every sheet. In a **column store**, one sheet contains only amounts, another one only countries. You need only two sheets out of a hundred.

Four things make it fast:

1. **It reads only the columns needed**, for example 2% of the data.
2. **Compression**: values in one column are similar. "Germany" a thousand times becomes "Germany · 1000". Often it is 5 to 10 times smaller.
3. **Skipping**: for each block, the smallest and the largest value are stored. If you ask for May, all blocks without May are skipped. So the **sort order** is the most important decision.
4. **Batches**: it calculates with about a thousand values at a time and not with single rows.

## What an open table format adds
How Iceberg turns files into a table with versions and safe changes is explained in [Iceberg from the inside](/lessons/iceberg-from-the-inside-a-table-made-of-files). How to answer the typical SQL questions is on the page about [window functions](/lessons/sql-in-interviews).

## Interview questions
**Why is PostgreSQL slow for a dashboard over two years of orders, and ClickHouse fast?** PostgreSQL has to read all pages from two years, with all columns, and handles row after row. ClickHouse reads only the columns for day, country and amount, compressed, and skips blocks outside the period.

```
SELECT country, sum(total)
FROM orders
WHERE day BETWEEN '2026-01-01' AND '2026-06-30'
GROUP BY country;
-- row store: every page of six months
-- column store: 3 columns, only matching blocks
```

**How do you get the data from the operational database into the analytical one?** Two ways. **Nightly** as an export: simple, but up to a day old. **Continuously** with **CDC**: a tool reads the log of the database and sends each change, usually through Kafka. In the analytical database, changes are inserted in large batches. Show on the dashboard how old the data is.

**What are column stores bad at?** Changing single rows, because an entire block has to be rewritten. And many small queries by key. So use both: a row store for daily business, a column store for analysis.

**What is a star schema?** In the middle is one long table with events, such as sales. Around it are small tables that describe them: product, customer, day. This is easy to understand and fast to calculate.

**What are Parquet and Iceberg?** Parquet is a file format that stores by columns. Iceberg is an additional layer that turns many such files into one table with versions. Several programs can then read the same data from cheap storage.
