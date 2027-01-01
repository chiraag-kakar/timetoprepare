---
sources: [["AWS: partition key design", "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html"], ["Amazon Aurora paper", "https://dl.acm.org/doi/10.1145/3035918.3056101", "2017"]]
---

Do not begin with the product. Begin with a list: which **questions** will be asked, how often, and how fresh must the answer be?

| You need | Take | Not suitable for |
|---|---|---|
| normal application, joins, transactions | **Aurora** or **RDS** PostgreSQL | more writes than one machine manages |
| known access by key, any size, milliseconds | **DynamoDB** | free questions, reports, joins |
| the same answers again and again | **ElastiCache** (Valkey, Redis) | the only copy of the truth |
| sums over billions of rows | **Redshift**, or **Athena** on S3 | single rows in milliseconds |
| full text search | **OpenSearch** | the only copy of the truth |

If in doubt: PostgreSQL. You can ask it anything, and you do not know your questions yet.

## Aurora: what is different
In a normal PostgreSQL, the machine writes pages and logs. In **Aurora**, it sends only the **log** to a storage layer that keeps six copies in three zones. The storage builds the pages itself. A write counts when four of six have it, so a complete zone may fail. All readers use **the same** storage. So a new reader needs no copy of the data, and its delay is usually well below 100 ms.

What remains the same: there is one writer. If a single machine is not enough for your writes, Aurora does not solve the problem by itself.

## DynamoDB: design by questions
Each entry has a **partition key** (which machine?) and, if desired, a **sort key** (in which order there?).

**Worked example**: a shop.

| Question | Partition key | Sort key |
|---|---|---|
| profile of customer 42 | `C#42` | `PROFILE` |
| the last 20 orders of 42 | `C#42` | `O#2026-05-31#991` |
| items of order 991 | `O#991` | `ITEM#1`, `ITEM#2` |
| all open orders | second index: `OPEN#7` | date |

The first two lie next to each other. A single query brings the profile and the newest orders. This is called **single-table design**. It is fast, but every new question can mean a new index or a conversion of the data.

## The limit that everybody meets
One partition manages at most **3,000 read units and 1,000 write units per second**. If all open orders had the key `OPEN`, 1,000 writes per second would be the end, however much you pay. So `OPEN#0` to `OPEN#9`: ten times as much, and reading asks all ten and merges the result (**write sharding**).

## When something fails
**"ProvisionedThroughputExceeded", although the table is only 20% busy.** One key is hot. Contributor Insights shows which one. Then distribute it, or put a cache in front.

**Two people buy the last item.** `ConditionExpression: stock > :zero` in the same write. If it is not fulfilled, nothing is written.

**The failover of Aurora takes 30 seconds.** The programs still use the old address from their DNS cache. A driver that knows the cluster, or RDS Proxy, shortens it to a few seconds.

## Interview questions
**When does DynamoDB hurt?** When the business says: "Now show me all customers from Berlin who bought twice in May." This question was not in the plan. So send the changes to S3 with DynamoDB Streams or an export, and ask Athena there.

**How strict are reads?** By default they may be slightly old and cost half. `ConsistentRead=true` returns the newest state, but not from a global secondary index: there it is always delayed.

**How do you come from Oracle or SQL Server to Aurora?** Convert the structure, copy the data and keep it in step with DMS (CDC), compare, then switch over. The steps are the same as in the [migration without interruption](/lessons/design-a-zero-downtime-data-migration).

**Several regions?** Aurora Global Database: one region writes, the others read with usually less than a second of delay. DynamoDB global tables: all regions write. Then the later write wins, unless you choose the strongly consistent mode, which is slower.
