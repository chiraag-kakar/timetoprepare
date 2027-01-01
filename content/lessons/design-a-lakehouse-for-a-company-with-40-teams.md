---
sources: [["Apache Iceberg: table specification", "https://iceberg.apache.org/spec/"]]
---

**The question.** A company has 40 teams, 200 sources and 5 TB of new data a day. Reports must be right by 7:00. Data scientists want raw data, finance wants numbers that stand up to an audit. Design it.

## What we need
- All data in one place, once, readable by several tools.
- Reports by 7:00, some numbers within minutes.
- For each number: one definition, one owner, one way back to the source.
- Personal data only for those who need it.
- A bill per team.

## The numbers
5 TB a day raw = about 1 TB as compressed Parquet = 365 TB a year. At 23 dollars per TB and month, after one year about 8,400 dollars **per month**. The computing costs more: if 300 reports each read 200 GB once a day, that is 60 TB a day. At 5 dollars per TB, 9,000 dollars a month. So prepared tables are not a luxury but the main lever.

## The design

```diagram
s (0,0) 200 sources
r (1,0) Raw
c (2,0) Clean
g (3,0) Ready
o (1,1) Orchestrator
t (2,1) Tests
m (3,1) Definitions
s -> r
r -> c
c -> g
o -> c
t -> g
g -> m
```

Three layers, each with a clear promise:

| Layer | Content | Who may use it | Promise |
|---|---|---|---|
| **Raw** (bronze) | exactly as it came, only added | platform | nothing is lost |
| **Clean** (silver) | typed, no duplicates, personal data separated | teams | keys are unique, contract kept |
| **Ready** (gold) | facts and dimensions per topic | everybody | tested, with owner and date |

1. Databases come in through [CDC](/lessons/design-a-change-data-capture-analytics-platform), events through [Kafka](/lessons/design-an-event-ingestion-pipeline), files from partners through a checked entrance.
2. Everything lies as [Iceberg](/lessons/iceberg-from-the-inside-a-table-made-of-files) tables in object storage.
3. An orchestrator runs the transformations, all of them written as code with [tests](/lessons/data-quality-contracts-and-safe-backfills).
4. A **semantic layer** defines numbers once: "active customer = at least one purchase in 90 days". Every tool asks there.
5. A catalogue shows for each table: owner, meaning, freshness, origin.

## Going deeper
**Who owns what?** A central team for 40 teams becomes a bottleneck: a ticket, three weeks. If everybody does what they like, there are five definitions of "customer". The middle way: the **teams** own their data products (the shop team owns "orders"). The **platform** supplies storage, templates, tests and rights as self-service. A small **circle** decides on the 30 numbers of the company. This is what is meant by "data mesh", without the big word.

**Ready at 7:00.** The chain takes 3 hours, begins at 2:00, and has two hours of reserve. Look at the **critical path**: which chain is the longest? Making anything else faster brings nothing. An alarm at 4:30, if a table on this path is missing, and not at 7:05.

**Personal data.** Name, email and address lie in one protected table with a random number. Everywhere else, only this number appears. Rights by column and row. Access is recorded.

**Fast and slow together.** Do not build two systems for the same number. If "revenue today" is needed within minutes: one stream that writes into the same table, and a nightly run that corrects late data.

## When something fails
- **A source sends nonsense at 3:00**: the check stops before the ready layer. The report shows yesterday's numbers **with the date**. Old and honest is better than new and wrong.
- **A query of a data scientist costs 900 dollars**: separate computing pools per team, a limit per query, and the price displayed **before** the start.
- **Two reports contradict each other**: both must refer to the semantic layer. Whoever does not is no longer called "official".

## Interview questions
**Warehouse or lakehouse?** With under 10 TB and mainly SQL: a warehouse, and finished. With several tools, large raw data and machine learning: open tables in object storage, with a warehouse as one of the readers.

**How do you begin?** Not with 200 sources. With **one** question that the management asks every week. Build the complete way for it, from the source to the number, in six weeks. Then the next one.

**How do you measure the success of the platform?** Time from the question to a trusted number, share of tables with an owner and tests, reports finished by 7:00, cost per query. Not: number of tables.

**What would you do differently for 5 teams?** PostgreSQL as the source, a nightly copy into one warehouse, a tool for transformations, 30 tables. No lake, no mesh.

## What is expected at each level

**Mid.** Explains the layers from raw to ready and why files are in a column format.

**Senior.** Chooses partitions with numbers, handles late and wrong data, and can repeat every step.

**Architect.** Decides what belongs in the lakehouse and what does not, who owns each table, and what a question costs.
