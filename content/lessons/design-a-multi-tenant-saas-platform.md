---
tags: ["tenant isolation", "noisy neighbour", "cell", "entitlement", "metering"]
sources: [["Azure Architecture Center: deployment stamps", "https://learn.microsoft.com/en-us/azure/architecture/patterns/deployment-stamp"], ["Amazon Builders' Library: fairness in multi-tenant systems", "https://builder.aws.com/content/3Eupj3d2bo4fEvlzYbICMZNhQ3B/fairness-in-multi-tenant-systems"]]
---

**The question.** Design the platform for a business product: 10,000 companies with 3 to 50,000 users each. One of them brings a quarter of the income, some demand their own keys and their own region. Teams should be able to add features without thinking about customers.

## The numbers
- 9,900 small companies · 50 users = about 500,000 users.
- 100 large ones · 5,000 = another 500,000.
- So **1% of the customers make up half of the load**. A single solution for all does not fit.

## The basic idea: cells
A **cell** is a complete copy of the product: servers, database, queue. It holds about 500 companies. With 20 cells, a failure hits 5% and not everybody.

- Small companies share a cell and also the tables.
- Large ones get their own database within a cell.
- The largest gets its own cell, if desired in its own region with its own key.

The program is the same everywhere. A **catalogue** says which company is where.

## The design

```diagram
u (0,1) Users
e (1,1) Router
a (2,0) Cell 1
b (2,1) Cell 2
v (2,2) Own cell
c (1,0) Control
m (1,2) Metering
u -> e
e -> a
e -> b
e -> v
c -> a
c -> e
e -> m
```

1. Ann opens `firma.example.com`. The router looks up the company: cell 7.
2. The cell checks her login. The token contains the company.
3. A common library sets the company for the entire request.
4. Each query to the database is automatically limited to this company.
5. Every use is counted for billing.

**New company**: choose a cell with room, create an entry, done within seconds. **Changes** go out cell by cell: first the test cell, then a small one, then the rest.


## The interface and the data

### The interface

```wrap
POST /tenants {plan, region}
GET /tenants/{id}/entitlements
POST /tenants/{id}/move {cell}
GET /tenants/{id}/usage
POST /tenants/{id}/export
```

### Data tables

```wrap
tenant(id, name, plan, cell, region, key_ref, state)
every table: PK (tenant_id, id)
entitlement(tenant_id, feature, limit)
usage(tenant_id, meter, hour, amount)
```

## Rollout, cost and end
- **Rollout**: build one cell completely, and move your own company into it first. Then new customers, then small existing ones. The largest customer comes last and gets a date of its own.
- **Cost**: each cell has a basic price, even when it is half empty. So look at the cost **per customer**. If a small customer costs more than it pays, the cell is too small or the plan too cheap.
- **Owner**: the platform team owns the cells, the catalogue and the moving. Product teams must not know in which cell they are running.
- **It stops making sense** with fewer than about a hundred customers of similar size. Then one database with a customer number in each row is enough, plus a tested way to move a large one out later.

## A failure, step by step
The largest customer imports 50 million rows on Monday at noon.

1. The import runs through the normal interface, 500 requests at the same time.
2. The database of his cell is at 100%. 300 other customers in the same cell wait 8 seconds for each page.
3. Support sees "slow for some" and searches for an hour, because the average of all cells looks fine.

Three things would have helped: a limit **per customer**, not only in total. Imports through their own queue with their own workers, which give way during the day. And graphs that show the slowest cell and the largest customer in it at the top. As first aid, somebody must be able to slow down or move a single customer with one command, without a release.

## Interview questions
**One database for all, or one for each?** Both, depending on size. *All in one*: cheap, one change to the structure for all, but one mistake can show the wrong rows. *One each*: best separation, individual backup, but with 10,000 databases every change takes hours, and most stand idle. So: common for small ones, their own for large ones. It is important that the program does not notice the difference.

**The largest customer imports 50 million rows at noon.** This must not slow down anybody. Imports go into a separate queue with separate workers, in portions of 1,000, with a limit per company. The queue takes turns, so that a small company's import with 100 rows does not wait behind it. The database limits how many queries a company may run at the same time. And this customer has their own database anyway.

**How do you make sure that A never sees B's data, even with a bug?** Developers forget filters. So never rely on them. 1. The company comes from the checked token and never from the address or the form. 2. The database itself filters with **row-level security**: a query without a filter returns only your own rows. 3. Cache keys, file paths, search and background jobs contain the company. This is where most real leaks happen. 4. In every test run, a test logs in as company A and tries to read objects of B through all interfaces. 5. Particularly sensitive customers have their own database.

**How do you know what each customer costs you?** Every request, every background job and every file carries the company. Computing time, storage and data transfer are summed up per company and month. The common costs are divided by share. You then discover, for example, that a customer pays 500 and costs 2,000. This changes prices and limits.

**Some want their own key.** Each company's data is encrypted with its own key, which is protected by a master key in **the customer's** account. If they withdraw it, we can no longer read anything. This is exactly what they want.

**A customer demands a special function.** As a setting that is available to all, never as a branch "if customer = X" in the code. Otherwise, after a year, you look after fifty different products.

**A cell is full.** Accept no new companies there, and move growing ones before it hurts.

## What is expected at each level

**Mid.** Puts a tenant id in every table and checks it.

**Senior.** Mixes shared and own databases, sets limits, uses row security and moves tenants.

**Architect.** Designs the business into it: cells, plans, cost for each tenant, compliance, and one platform for all teams.
