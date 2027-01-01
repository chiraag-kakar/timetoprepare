---
tags: ["read replica", "vertical partitioning", "horizontal sharding", "query router"]
sources: [["Figma on its Postgres stack", "https://www.figma.com/blog/pgkeeper-building-the-bouncer-we-needed-for-postgres/"], ["Notes on the original post", "https://simonwillison.net/2024/Mar/14/how-figmas-databases-team-lived-to-tell-the-scale", "2024"]]
checked: "2026-12-31"
---

**Figma** is a design tool in the browser. Its entire data was in a single PostgreSQL database, on the largest machine that was available. In the following years, the database grew almost a hundred times. This is how they proceeded, one step at a time.

## The order
1. **A larger machine.** Quick, but there is a largest one.
2. **Cache and copies for reading.** This relieves the main database, but does not help with writing.
3. **Divide by tables** (vertical): groups of tables that belong together get their own database. By the end of 2022 there were about a dozen.
4. **Divide single tables** (horizontal, sharding): only when some tables had billions of rows.

## How they sharded
Tables that are often used together are divided by the same key and stay together. So joins and transactions within one group continue to work. A service in between, **DBProxy**, reads each query and sends it to the right database.

The cleverest idea: they separated **logical** and **physical** sharding. First the program behaved **as if** the data were already divided, although it was still in one place. This could be tried out for 1% and taken back within seconds. Only after that did they really move data. The first table took nine months.

## Why not simply a different database?
Since 2020, the data had grown almost a hundredfold, and the largest tables were about to exceed what one machine can hold. There was only some months of time.

Changing to a database that shards by itself would have meant: moving everything, learning new failures, and losing years of experience with PostgreSQL, all under time pressure. Building their own layer was more work, but **each step could be taken back**.

The trick with the views, as a sketch:
```sql
CREATE VIEW files_shard1 AS SELECT * FROM files WHERE hash(file_id) BETWEEN 0 AND 99;
```
The program already asks "shard 1", but the data is still in one place. If something is wrong, you switch back within seconds.

**What you can copy**: separate the risk of the **logic** from the risk of **moving**. This applies to any large change.

**What not**: building your own query router. Below some terabytes, one larger machine, archiving old rows and [dividing by tables](/lessons/replication-partitioning-and-sharding) are enough. A router is a product that somebody has to look after for ever.

## Interview questions
**Your Postgres is at 80 percent CPU. What do you try, and in which order?** 1. Look for the most expensive queries. Often a missing index is the reason. 2. Remove unnecessary queries, for example one per list entry. 3. Check the number of connections, and use a pooler. 4. Put frequently read things in a cache. 5. Reading from copies. 6. A larger machine. 7. Move groups of tables. 8. Only then shard. Every step before that is cheaper and can be undone.

**How do you shard without rewriting the application?** Choose a key that is part of almost every query, for example the organisation. Put a proxy in between that finds the key in the query and forwards it. Queries without the key go to all shards, so make them rare. Try it out logically first, as Figma did. Then copy one shard after another and switch over.

**What do you lose by sharding?** Joins and transactions across shards, unique values over all data, and simple reports. So stay on one database as long as possible.
