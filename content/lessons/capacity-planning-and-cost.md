---
tags: ["unit economics", "headroom", "egress", "storage tier", "spot", "build or buy"]
sources: [["FinOps framework", "https://framework.finops.org/"]]
---

A design that works technically can fail because it is too expensive. Experienced architects therefore put a price on every design.

## Unit cost
The total bill says little. Interesting is the **cost per unit**: per order, per active user, per 1,000 requests. If you grow and it falls, all is well. If it rises, something is growing faster than your business.

## The same design on AWS
Where the money goes in practice, including the traffic between zones that surprises most teams, is calculated in [cost on AWS](/lessons/cost-on-aws-four-lines-that-decide-the-bill).

## A bill, calculated
A photo service, 1 million active users. The prices are examples in the size of large cloud providers.

| Part | Calculation | Per month |
|---|---|---|
| Servers | 20 machines · 0.17 $ · 730 h | 2,480 $ |
| Database, with a copy | 2 · 0.90 $ · 730 h | 1,310 $ |
| Storage | 300 TB · 23 $ | 6,900 $ |
| Traffic to the internet | 200 TB · 80 $ | **16,000 $** |
| Logs | 3 TB · 500 $ | 1,500 $ |
| Sum | | **28,200 $** |

That is 2.8 cents per user. If each user brings in 10 cents, all is well. The largest part is the traffic and not the servers. Who works on the servers first saves at the wrong end.

**The repair:** smaller picture formats and a CDN contract with a lower price per TB. Half of the traffic: 8,000 $ a month.

## Capacity: how much reserve?
Peak 12,000 requests per second. A server manages 1,000 in a test, before it gets slow.

- Never plan with 100 %. At 60 to 70 % use, the waiting time is still short. At 90 % it is about ten times the processing time.
- 12,000 / (1,000 · 0.65) = 19 servers.
- One of three zones fails: the other two must carry everything. 19 / 2 · 3 = **29 servers**.
- Growth of 5 % a month, and ordering takes two months: another 10 %. Together 32.

## A failure: saving that costs more
A team halves the memory of its cache and saves 400 $. The hits fall from 95 to 85 %. So the misses rise from 5 to 15 %, **three times as many** questions to the database. It needs to be doubled: plus 1,300 $. Calculate the whole chain before you save.

## When not to think about it
At 200 $ a month, every hour that an engineer spends on saving is a loss. Begin when the bill is as large as a salary, or when the cost per unit rises.

## Interview questions
**Estimate the monthly bill of your design.** Go through it in four parts. An example with rounded, assumed prices:

- **Servers**: the peak is 12,000 requests per second, one server manages 400. That is 30. Plus reserve for the failure of one of three zones (· 1.5) and some growth: 50 servers at 100 dollars: 5,000.
- **Database**: one large one with two copies: 4,000.
- **Storage**: 100 TB at 20 dollars per TB: 2,000.
- **Data transfer to the outside**: 200 TB at 50 dollars per TB: 10,000.

Together about 21,000 dollars. You see immediately that the data transfer is the largest item, so a CDN is worth considering. The prices can be wrong. What matters is that you see which part dominates.

**The bill rose by 40%, the traffic by 10%. How do you proceed?** 1. Break the bill down by service and by day. When did it begin? 2. Compare this with the changes at that time. 3. Usual suspects: logs that nobody limits, traffic between zones, forgotten test systems, a query that suddenly reads the entire table, storage that is never deleted. 4. After that, set a budget with an alarm for each team.

**In which order do you save?** 1. **Switch off** what nobody uses. 2. **Reduce** to the real need. 3. **Commit** for one to three years for the steady part, for a discount. 4. Use **spot** machines, which are cheap but can be taken away, for work that may be interrupted. 5. Move old data to cheaper storage. 6. Only then rebuild.

**Build or buy: how do you decide?** Ask first: does this set us apart from others? If not, buy it. Compare honestly: the salaries of the people who build it **and operate it for years**, against the price of the service, including possible price rises and the effort of leaving it later. Building is worth it when it is your core, or when the fees at your size exceed the cost of a team.

**Is serverless cheaper?** With little or very uneven traffic, yes. With steady high load, a server that is always busy is cheaper.

**What is a warning sign in a design?** Costs that grow with the square, for example if every service calls every other one.
