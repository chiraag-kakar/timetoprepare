---
tags: ["active-active", "home region", "conflict", "failover", "data residency"]
sources: [["Azure Architecture Center: geodes", "https://learn.microsoft.com/en-us/azure/architecture/patterns/geodes"], ["Living without atomic clocks", "https://www.cockroachlabs.com/blog/living-without-atomic-clocks/"]]
---

**The question.** Our product runs in one region in the USA. 30% of our users are in Europe and 25% in India, and last month a failure of the region cost us six hours. Make it active in three regions within a year.

## First understand: three goals
1. **Fast** for everybody. From India, each call takes 200 ms. A page with five calls one after the other: one second.
2. **Survive** the failure of a region.
3. **Laws**: European data should stay in Europe.

Each goal could be achieved more cheaply on its own. For speed alone, a CDN and fewer calls already help a lot. Do this first, because it takes weeks and not a year.

## The numbers
Each region must be able to take over the load of a failed one. With three regions, each normally carries a third and must be able to manage half. So you need **1.5 times** the capacity.

## The basic decision: every customer has a home

```diagram
u (0,1) Users
r (1,1) Router
a (2,0) Region US
b (2,1) Region EU
i (2,2) Region IN
g (1,0) Global
s (3,1) Copies
u -> r
r -> a
r -> b
r -> i
r -> g
b -> s
a -> s
i -> s
```

"Everybody writes everywhere" sounds good, but creates conflicts forever. Almost all data belongs to exactly one customer. So each customer gets a **home region**. All their writes happen there. Another region has a copy for emergencies.

## The plan for the year
1. **Months 1 to 3**: everything is described as code, so that a region can be created at the push of a button. Shorten call chains. CDN.
2. **Months 4 to 6**: Europe is built as a **copy** for reading. Practise switching over. Goal 2 is thus already half achieved.
3. **Months 7 to 9**: the program learns "which region is this customer at home in?". Move test customers, then small ones, then all from Europe.
4. **Months 10 to 12**: the same for India, now with practice. Regular exercises.

After each step, there is a benefit, even if the project were stopped.


## The interface and the data

### The interface

```wrap
GET /whereis/{account} → region
POST /accounts/{id}/move {to}
POST /regions/{id}/drain
header: X-Home-Region
```

### Data tables

```wrap
directory(account_id, home, state, epoch)
every table: account_id first in the key
replication(region, source, lag_ms)
move(account_id, from, to, step)
```

## The decision, written down
In an interview and at work, a page like this shows more than a drawing. It is an example of the [decision record](/lessons/the-architects-craft) from the page about decisions.

**Title.** Each customer gets a home region. Status: accepted. Owner: head of the platform team.

**Situation.** 6 hours of failure last month cost about 400,000 euros. 55% of the users are outside the USA and wait 200 ms per call. Two large customers from Europe demand by contract that their data stays in Europe. Budget: 1.5 times today's infrastructure. Time: one year.

| Option | For it | Against it |
|---|---|---|
| Only a second region for emergencies | ready in 3 months, cheapest | not faster for anybody, data stays in the USA |
| **A home region per customer** | fast, lawful, no conflicts when writing | every program has to know the region, moving a customer takes work |
| Write everywhere | fastest for travelling teams | conflicts forever, and nobody here has experience with it |
| One database across all regions | little change to the programs | each write waits 80 to 150 ms, new costs and dependence |

**Decision.** Home region per customer. The deciding reason: the contracts demand it anyway, and 95% of the data belongs to exactly one customer.

**What we accept.** Up to 5 seconds of data can be lost if a region fails. Teams across continents wait longer. Reports across all customers are one day old.

**We look at it again if** more than 10% of the writes come from another region, if a law demands a region that we cannot offer, or if the second region costs more than 1.7 times. Otherwise in 18 months.

## A failure, minute by minute
The promise: back within 15 minutes, with at most 5 seconds of lost data.

| Time | What happens | Who |
|---|---|---|
| 14:00 | The database in the USA answers slowly. All its own checks say "fine". | |
| 14:03 | The measurement **from outside** raises an alarm: 40% errors. | system |
| 14:05 | On-call opens the checklist. Is it us or the provider? | on-call |
| 14:08 | Decision: move customers from the USA to Europe. The last copied change is 3 seconds old. | incident lead |
| 14:09 | **Block writing** in the USA. Its key for the database is withdrawn, so that it cannot write even if it recovers. | on-call |
| 14:10 | The copy in Europe becomes the main version. The time and the last position are noted. | on-call |
| 14:12 | The routing sends 5% of the customers to Europe. Errors? No. Then everybody. | on-call |
| 14:14 | Reading and writing work. Message to the customers, with the note about the 3 seconds. | support |

**Afterwards, without hurry**
1. The USA are back at 16:30. They do **not** take over again. First they become a copy of Europe.
2. The 3 seconds: take the changes from the log of the old main version that Europe does not have. For each one, decide whether to add it or to ask the customer. Never copy them over blindly.
3. Going back needs four conditions: the copy is less than 1 second behind for 24 hours, the sums per table agree, the cause is known, and it is a quiet hour on a working day.

**When may the old region write again?** Only when it has been set up as a copy from scratch or has been compared completely. Two main versions at the same time are worse than another hour of waiting.

## Rollout, cost and end
- **Rollout**: test customers first, then 1%, 10%, all, each with a week in between. For each customer there is a way back for 7 days, because the old region keeps receiving a copy.
- **Cost**: about 1.5 times the machines, in addition data traffic between the regions, and two people who work on nothing else for a year.
- **Owner**: the platform team owns the assignment and the switching. Each product team proves every three months that its service runs in every region.
- **It stops making sense** if almost all users and all legal requirements are in one place. Then a second region for emergencies is enough, and it is much cheaper.

## Interview questions
**What must be global, and what can stay at home?** *At home*: orders, documents, settings, so more than 95%. *Global but rarely changed*: price lists, translations, flags. One place writes, all have copies. *Truly global*: unique user names, the assignment customer to home region. For this, a small, strictly correct store across all regions. It costs 100 ms, but only when registering.

**Two people change the same record in two regions.** With home regions, this does not happen: both writes go to the record's home. One of them waits 150 ms longer. If a team works across continents, their common document has **one** home. Only for things that can be added together, such as counters, do we write locally and merge.

**How do you send a whole region away in five minutes?** 1. Somebody decides, by a prepared checklist. 2. Stop writes in the sick region, if it can still be reached. 3. The copies elsewhere become the main version. Because copying runs about a second behind, the last second may be missing. 4. The routing points to the new region. Not through DNS alone, because that takes too long. 5. Watch. It only works in five minutes if you practise it every month.

**Europe wants its data to stay in Europe.** Then the emergency copy must also be in Europe, for example Frankfurt and Dublin, and not in the USA. Also think of logs, backups, analysis and the access of support staff from other countries. These are usually forgotten.

**What is the most difficult failure?** A region that is not dead but only slow. All its own checks say "fine". So measure from the outside, as a user would.

**How do you deploy with three regions?** One after the other, with a pause of a few hours. Never all three on the same day, otherwise one bad version hits everybody, and the whole effort was in vain.

## What is expected at each level

**Mid.** Adds read copies and a CDN in other regions.

**Senior.** Chooses home regions, handles failover, lag and shared data.

**Architect.** Begins with the reason and the price, plans a year in steps that each pay off, and names what will not be done.
