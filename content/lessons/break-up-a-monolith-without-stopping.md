---
tags: ["strangler fig", "bounded context", "dual write", "CDC", "expand and contract"]
sources: [["Azure Architecture Center: strangler fig", "https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig"], ["Deconstructing the monolith", "https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity"]]
---

**The question.** You inherit a ten-year-old monolith: 3 million lines, one database with 900 tables, 200 engineers, a release every two weeks. The board wants faster delivery. Lead the change without stopping and without a big rewrite.

## First: where does it really hurt?
"Break up the monolith" is a solution and not a goal. The goal is faster delivery. So measure first: how long does a change take from the idea to the user, and where does it wait?

Often the result is: tests take 3 hours, somebody approves releases by hand, and everybody waits for the same date. This can be improved **without** any division. Three months of work on tests and automatic deployment can turn "every two weeks" into "every day".

## The numbers
200 people in teams of 8 = 25 teams. So at most about 25 large parts, and certainly not 300 small services.

## The plan

```diagram
u (0,0) Users
f (1,0) Front door
m (1,1) Monolith
s (2,0) New side
o (1,2) Old tables
c (2,2) Changes
d (2,1) New store
u -> f
f -> m
f -> s
m -> o
o -> c
c -> d
s -> d
m -> s
```

1. **Safety net**: faster tests, automatic deployment, flags. Benefits everybody immediately.
2. **Borders inside**: divide the code into modules by business area (orders, warehouse, billing). A tool refuses forbidden calls.
3. **Clarify ownership of data**: each table belongs to exactly one module.
4. **Take out individual parts**, where there is a reason.
5. **Stop** when the goal has been reached. A smaller, tidy monolith is a good result.


## The interface and the data

### The interface

```wrap
The same paths as before, at the front door
inside: a small, stable interface for each area
events: order.placed, price.changed
```

### Data tables

```wrap
route(path, target, percent)
outbox(id, aggregate, kind, payload, at)
compare(id, old_value, new_value, at)
ownership(table, team, readers)
```

## Rollout, cost and end
- **Rollout**: one part at a time, with the old code still there behind a switch. A part is only finished when the old code has been **deleted**.
- **Cost**: for a year or two, you operate both worlds. Expect that a noticeable part of the teams builds no new functions during this time, and say so to the board beforehand.
- **Owner**: each part gets exactly one team, with code, data and on-call duty. A part without an owner is not separated.
- **It stops making sense** if the measurements improve without it. If tests and releases become fast, a tidy monolith with clear borders inside may be the end of the journey, and not a stopover.

## A failure, step by step
The new service for prices is finished. For safety, the old and the new one run next to each other for a week.

1. In 99.2% of cases, both calculate the same. "Good enough", somebody says.
2. The 0.8% are 12,000 orders a day. All of them have a coupon **and** delivery to an island.
3. In the old code, there was a line without a comment for this, from 2014.

This comparison is the most valuable part of the whole project, because the old system is the only complete description of the rules. Look at every kind of difference: an error in the new one? An old error that you keep on purpose? Only change over when each remaining difference has a name. And keep the way back open until the first month-end has passed.

## Interview questions
**Do you need microservices at all?** Perhaps for a few parts. Good reasons: a part needs different scaling, different security, or its team is constantly blocked. For the rest, modules in one program are enough. Services cost a lot: network errors, monitoring, versions, no common transactions.

**What do you take out first?** Something with a clear border, little risk and visible benefit. Notifications or the creation of PDF files are typical. **Not** the heart of the business, although it hurts most. The first part is for learning: deployment, monitoring, responsibilities. Only the third or fourth is something important.

The method is called **strangler fig**: a layer in front sends one path to the new service. At first both calculate, and the results are compared. Then 1%, 10%, 100%. Then delete the old code. The last step is often forgotten, and then you have two systems.

**The new service needs a table that forty places still write to.** First tidy up **inside** the monolith. 1. Find all 40 places. 2. Create one function for this table, and change the places one by one to use it. 3. Database rights ensure that nobody else can write to it any more. 4. Now there is exactly one door. Behind it you can move the table: copy it, keep it the same with the log of the database, compare, switch reading, then writing. The most work is in steps 1 to 3, and it is worthwhile even if you never move the table.

**After a year, how do you show that it was worth it?** With numbers measured **before** beginning: how often do we deliver? How long from the finished code to the user? How many changes lead to errors? How long does repair take? Example: from 26 releases a year to 5 a day, from 14 days to 4 hours. In addition, ask the engineers: "How often do you wait for another team?" Do not count how many services there are, because that is effort and not benefit.

**What is the most dangerous result?** A **distributed monolith**: services that can only be released together and share a database. If two always change at the same time, bring them back together.

**The board wants new features meanwhile.** Agree on a fixed share, for example 20 to 30% of the time. Every step has to have a benefit of its own, so that you can stop at any time.

## What is expected at each level

**Mid.** Knows services with their own databases and a gateway.

**Senior.** Knows the strangler pattern, CDC, comparison and moving ownership.

**Architect.** Questions the goal, shapes teams and borders together, measures lead time and failures, and has the courage to stop early.
