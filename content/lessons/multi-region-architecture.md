---
tags: ["active-passive", "active-active", "home region", "data residency", "failover"]
sources: [["Azure Architecture Center: geodes", "https://learn.microsoft.com/en-us/azure/architecture/patterns/geodes"], ["Amazon Builders' Library: minimizing correlated failures", "https://builder.aws.com/content/3Ev2H7t3l2eZa9xBXiZcAjz12JK/minimizing-correlated-failures-in-distributed-systems"]]
---

Your system runs in one region, for example Mumbai. Should it also run in a second one? Before you answer, ask **why**. There are three different reasons, and each leads to a different design:

- **Survive a failure** of the entire region.
- **Be close to the users**, so that it is fast.
- **Keep data in a country**, because the law requires it.

## Three forms
**Active-passive**: region A works, B receives a copy and waits. Simple, because writing happens in only one place. The copy is usually a few seconds behind, and these are lost in a disaster.

**Active-active for reading**: everybody reads locally, writes go to one region. This is enough for most products.

**Active-active for writing**: both regions write. Now the same thing can be changed in both at the same time. The calmest solution is a **home region** for each user: all their writes go there. If it fails, another one takes over.

## A complete example
The case [active in three regions](/lessons/make-an-existing-product-active-in-several-regions) contains a written decision with its alternatives, a failure minute by minute, and the conditions under which the old region may write again.

## What distance costs
Light in a glass cable: about 200,000 km per second. Mumbai to Frankfurt is about 6,500 km as the crow flies, in reality more.

- There and back: 13,000 / 200,000 = 65 ms at least, usually **110 to 130 ms**.
- If every write waits for the other region, each one costs 120 ms. A page with five writes one after another: 600 ms.
- If it does not wait, the copy is behind. With 2,000 writes per second and one second of delay, **2,000 writes** are lost if the region disappears.

There is no third way. You choose between slower and “may lose something”. Choose it for each kind of data: payments wait, likes do not.

## The switch, minute by minute
Active-passive, region A disappears at 10:00.

1. **10:00:30** The alarm from outside. Three places in the world check, so that one broken line is not mistaken for a failure.
2. **10:02** A person decides. Is A really gone, or can we just not see it?
3. **10:03** **Lock out A** (fencing): take its right to write. Otherwise both write as soon as it comes back.
4. **10:04** Make the database in B the leader. Note how far its copy had got.
5. **10:05** Change DNS. With a life of 60 seconds, most people follow in a few minutes. Some never do until they restart.
6. **10:10** B has three times its usual load. Did you reserve machines? Everybody else from A wants some now, too.

Going **back** is harder than going over: A has old data, and perhaps writes that never arrived in B. Plan for it.

## Check before you build it
- How often does a region fail, and for how long? A few hours in several years.
- How often does your own release break something? Probably every month. A second region does not help there, because you release the mistake in both.
- It costs 1.5 to 2 times as much, and it makes every change harder.

**So for most products: one region with three zones, backups in a second region, and a rehearsed plan.** Say this in the interview before you draw two regions. It is a strong sign.

## Interview questions
**Make this product survive the loss of a region.** First ask: how much data may be lost (RPO), and how long may it be down (RTO)? For "a few seconds" and "15 minutes", active-passive is enough: continuous copy of the database, the same infrastructure prepared in B from the same code, DNS or a global load balancer for switching. Each region must be able to carry the full load alone. The most important part: **practise** the switch every few months.

**Users in India and Europe both want to write quickly. What do you do?** Home regions: Indian users write in Mumbai, European ones in Frankfurt. Shared data, for example a document with people from both, belongs to one region, and the others accept the longer way. Alternatives: data types that can be merged (CRDTs), or a database with consensus over long distances, where every write waits for a round trip.

**How do you know that your failover works?** Only by doing it. Regularly, on a normal day, carried out by somebody who did not build it. Decide beforehand who may trigger it, how the old region is prevented from continuing to write, and how you get back.

**How much delay does distance cost?** About 1 ms per 100 km, there and back. Between India and Europe it is often 100 to 150 ms. No software can change this.

**Should the switch be automatic?** Within a region, yes. Between regions, many teams let a person decide, because a wrong switch can do more damage than a few minutes of interruption.
