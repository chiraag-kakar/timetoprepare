---
tags: ["cell", "blast radius", "shuffle sharding", "cell router", "poison pill"]
sources: [["Amazon Builders' Library: workload isolation using shuffle-sharding", "https://builder.aws.com/content/3F06NpJ8YeoIGP8VHTw4n81pFn8/workload-isolation-using-shuffle-sharding"], ["Azure Architecture Center: deployment stamps", "https://learn.microsoft.com/en-us/azure/architecture/patterns/deployment-stamp"]]
---

Several copies of a server protect you if one **breaks**. They do not protect you against a faulty version or a strange request that crashes every server, because all the copies react in the same way. **Cells** limit how many people are affected.

## The idea
A ship has several closed chambers. If one is damaged, only this one fills with water, and the ship does not sink.

A **cell** is a complete small copy of your system: its own servers, its own database, its own queue. It serves a fixed part of the customers, for example 5%. Cells do not talk to each other. If one fails, the other 95% notice nothing.

In front stands a **cell router**, which knows which customer belongs to which cell. It is the only common part, so it must be extremely simple and robust.

## How large is the damage?
100 servers, 1,000 customers. One customer sends a request that crashes every server it touches. His client repeats it again and again.

| Structure | How many customers are affected |
|---|---|
| One pool | 100% |
| 10 cells | 10% |
| Shuffle sharding: each one gets 5 of 100 servers | those with the same 5: almost nobody |

There are 75 million ways to choose 5 out of 100. The probability that a certain other customer has **exactly** the same 5 is 1 in 75 million. About 23% of the others share at least one server with him. For them, a repetition on another of their servers helps.

**What makes cells worthless.** All 10 cells use the same login service, the same DNS entry and the same configuration, which is rolled out everywhere at once. An error there hits 100%. So ask for each shared part: does it have to be shared? And roll out changes **cell by cell**, with a pause: first the one with your own team, then 10%, then the rest.

**The price**: each cell needs its own reserve. 10 cells with 30% reserve each cannot help each other out. And the largest customer must fit into **one** cell. So limit the size, and test a cell up to this limit.

## Interview questions
**One customer's strange request crashes one server after the other. How do you protect the system?** With cells, only the customers in the same cell are affected. **Shuffle sharding** makes it even finer: each customer gets 2 of 8 servers. There are 28 different pairs. If a customer brings down their two servers, only those with exactly the same pair have a total failure, about 1 in 28. All others have at least one working server. With 5 out of 100 servers there are 75 million combinations, so practically nobody shares all five.

**What is the difference between a cell and a shard?** A shard divides only the **data**. The servers in front are common to all. A cell divides **everything**. A bad version on the common servers hits all shards, but only one cell.

**How do you bring out a change so that at most 5% can be harmed?** Cell by cell. First the smallest cell, or one for tests. Wait and watch errors, response times and business numbers. Then a few more, then the rest. Stop automatically when the numbers get worse. The same applies to settings, not only to code.

**What is another advantage?** A cell has a fixed maximum size. You can test it under full load and know that it works. If you grow, you add cells and do not build a larger one with unknown behaviour.

**What does it cost?** Some reserve in every cell, more parts to operate, and tools for moving a customer. Without good automation, do not begin.

**Who needs it?** Platforms with many customers and high promises about availability. A single product for one market usually does not.
