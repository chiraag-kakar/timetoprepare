---
sources: [["AWS: Lambda quotas", "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html"]]
---

Four ways of running a program in AWS. From top to bottom you get more control and more work.

| | You take care of | Good for | Limit |
|---|---|---|---|
| **Lambda** | only the code | events, uneven load, glue between services | 15 minutes per call in the standard form |
| **Fargate** (with ECS) | the container | normal web services with a small team | no access to the machine, usually no graphics cards |
| **EKS** (Kubernetes) | containers, rules, upgrades | many teams, portable tools | needs people who understand it |
| **EC2** | everything | special hardware, very steady load, databases of your own | you patch it yourself |

## Where it tips: a calculation
A service answers in 100 ms and needs 512 MB. Lambda costs about 0.0000167 dollars per GB and second, plus 0.20 dollars per million calls (US East, check the current price).

- One call: 0.1 s · 0.5 GB · 0.0000167 = 0.00000083, plus 0.0000002 = about **1 dollar per million calls**.
- 1 million calls a month: 1 dollar. No server is that cheap.
- 1,000 per second **all day**: 2.6 billion a month = about **2,700 dollars**. A few containers that do the same cost a few hundred.

So: uneven or little → Lambda. Steady and much → containers. Many teams have both.

## How Lambda works inside
Each running copy handles **one** request at a time (in the standard form). 1,000 requests of 100 ms per second need 100 copies: Little's law again. If there is no free copy, a new one starts. This is the **cold start**: load the code, start the runtime, run your initialisation. From about 100 ms for a small program to several seconds for a large Java application.

What helps: a small package, creating connections **outside** the function so that they are reused, more memory (this also gives more processor), SnapStart, or copies kept ready for a price.

## A classic failure
1. A sale begins. Lambda grows from 50 to 900 copies.
2. Each one opens its own connection to PostgreSQL, which permits 500.
3. From copy 501: "too many connections". The other programs that use the same database fail as well.

Solutions: **RDS Proxy** shares connections, a limit for the number of copies of this function (**reserved concurrency**), or a queue in front, so that only as many work as the database can take.

## Interview questions
**When would you advise against Lambda?** For long calculations, for steady high load, for programs that need a lot of memory state or permanent connections, and if a few milliseconds more at the start are not acceptable.

**ECS or EKS?** ECS if you only use AWS and want to have little to do with the platform. EKS if you need tools from the Kubernetes world, run in several clouds, or already have people who know it. "Everybody uses Kubernetes" is not a reason.

**How do you use spot machines safely?** They are much cheaper, but AWS can take them back with two minutes' notice. So only for work that can be repeated, spread over several types of machine and zones, with a base of normal ones. When the notice arrives, accept nothing new and finish what is running.

**Arm or x86?** Try Graviton (Arm). For many programs it gives more work per dollar. Build your images for both, and measure with your own load.
