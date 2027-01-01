---
tags: ["pool", "silo", "bridge", "row-level security", "noisy neighbour"]
sources: [["Amazon Builders' Library: fairness in multi-tenant systems", "https://builder.aws.com/content/3Eupj3d2bo4fEvlzYbICMZNhQ3B/fairness-in-multi-tenant-systems"], ["PostgreSQL: row security policies", "https://www.postgresql.org/docs/current/ddl-rowsecurity.html"]]
---

You sell software to 5,000 companies. Each one is a **tenant**. All use the same system, but nobody may ever see the data of another one.

## Three forms
- **Pool**: all in the same tables, each row has a `tenant_id`. Cheap and easy to update, but the separation depends on software alone.
- **Bridge**: one database, but a separate schema for each tenant. Good for some hundreds. After that, every change becomes laborious.
- **Silo**: each tenant has their own database or even everything of their own. Strong separation, but expensive.

A picture: shared flat, flats in one house, detached houses.

## Rights belong to the tenant as well
Separated tables do not help if the permission check forgets the customer. How the tenant becomes part of every right is shown in detail in [single sign-on and authorization](/lessons/design-single-sign-on-and-authorization).

## The forgotten condition
```sql
SELECT * FROM invoices WHERE id = 991;                       -- shows foreign invoices
SELECT * FROM invoices WHERE id = 991 AND tenant_id = 42;    -- right, if nobody forgets it
```
With 600 queries in the code, somebody forgets it once. So let the database do it:
```sql
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices FORCE ROW LEVEL SECURITY;
CREATE POLICY own ON invoices USING (tenant_id = current_setting('app.tenant')::bigint);
```
Per transaction: `SET LOCAL app.tenant = '42'`.

**Two holes remain.** Without `FORCE`, the owner of the table is not affected, and the application often logs in as the owner. And with `SET` in place of `SET LOCAL`, the value stays in the connection, which the pool then hands to the **next** customer.

**The noisy neighbour, in numbers.** One queue, 20 workers. Customer A uploads 100,000 files, 1 second each. B uploads one. He waits 100,000 / 20 = 83 minutes. With a queue per customer, served in turn, he waits about one second.

**The caches are forgotten**: the key `report:may` shows customer B the report of A. The number of the customer belongs in **every** key, also in file names, search indexes and logs.

## Interview questions
**Design the data storage for a product with 5,000 customers, three of them huge.** A mix. The 4,997 small ones share a pool, divided into several shards by `tenant_id`. The three large ones get their own databases. A **catalogue** says where each tenant is. The program is the same for all: it asks the catalogue and connects to the right database. `tenant_id` comes first in every key and every index.

**How do you guarantee that nobody sees the data of somebody else?** Not by hoping that every developer remembers the filter. In several layers: 1. The tenant comes from the verified login and never from the request. 2. The database enforces it with **row-level security**: even a query without a filter returns only your own rows. 3. The tenant is also part of the keys in the cache, the paths of files, the search filter and the messages. This is exactly where leaks happen most often. 4. An automatic test logs in as tenant A and tries to read everything of B.

**One customer's import slows down everybody. What do you do?** This is called a **noisy neighbour**. Immediately: limit or pause the import. Permanently: limits per tenant for requests and for work at the same time, separate workers for heavy jobs, and a **fair queue** that takes turns between tenants. Then a million jobs of one do not stand in front of the ten of another.

**How do you move a tenant?** Copy the data, transfer the ongoing changes, stop writing for a short time, compare, change the catalogue, and delete the old copy later. Build this tool early. You need it for growth and for data that has to stay in a country.

**What about restoring a backup in the pool?** You can only restore all or nothing. So build an export and import for a single tenant, because sooner or later somebody will delete their own data.

**How do you know what a tenant costs?** Mark every piece of work with the tenant and measure. Without this, your prices are guesses.
