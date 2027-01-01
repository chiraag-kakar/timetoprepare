---
tags: ["total cost of ownership", "elasticity", "capacity planning"]
sources: [["Cloud exit, in full detail", "https://basecamp.com/cloud-exit"], ["The Register on the storage move", "https://www.theregister.com/2025/05/09/37signals_cloud_repatriation_storage_savings", "2025"]]
checked: "2026-12-31"
---

**37signals** makes the software Basecamp and HEY. For years, everything ran in the cloud. Then they bought their own servers and moved out again. This is often called the "cloud exit".

## The numbers
By their own account, the yearly cloud bill fell from **3.2 to 1.3 million dollars**. The new machines cost about 700,000 dollars. Most of the rest was storage. For that, they bought 18 petabytes for about 1.5 million, and expected running costs of less than 200,000 a year.

## Why it worked for them
Their load is steady and predictable. Their team already knew how to run servers, and they had space in a data centre. They also wrote a small tool, **Kamal**, with which they publish their programs on normal machines.

They say themselves that it does not suit everybody: with a jumping load, a young product or without experienced people, the cloud is better.

A comparison: if you need a car for two days a month, rent it. If you drive every day, it is cheaper to buy one, but then you also have to look after it.

## Check the calculation yourself
The numbers of the company: 3.2 million dollars a year before, 1.3 million after the first step, about 700,000 once for servers. It says that the servers were paid back within 2023. The remaining 1.3 million were almost completely storage, about 10 petabytes.

| Over five years | Cloud | Own machines |
|---|---|---|
| Computing | 5 · 1.9 = 9.5 million | 0.7 million + operation |
| Storage | 5 · 1.3 = 6.5 million | 1.5 million + 5 · 0.2 = 2.5 million |

What is missing in this table? The people. The company says that its team stayed the same size, because it had already operated servers before. If you have to **hire** three people for it, that is around 500,000 a year, and the calculation looks quite different.

**What you can copy**: separate steady load from jumping load, and calculate each on its own.

**What not**: the conclusion "the cloud is too expensive". With a bill of 100,000 a year, there is nothing to gain. Negotiating, switching off and right sizing often bring 30% without any move.

## Interview questions
**Cloud or own hardware: how do you decide?** Three questions. **How steady is the load?** The cloud's strength is that you can grow and shrink quickly. If you never do this, you pay for something you do not use. **Who operates it?** You need people with experience, also at night. **What do you use?** Anybody who uses many ready-made services (queues, databases, AI) would have to replace them all. A mixture is possible: the steady part on your own machines, peaks and special services in the cloud.

**What is hidden in a cloud bill, and what is hidden in a server you own?** In the **cloud**: fees for data that leaves it, traffic between zones, many small charges for requests, forgotten resources, and the profit of the provider. With **your own server**: the space, electricity, spare parts, a second location, people, buying in advance for growth, and months of delivery time. Compare over three to five years.

**How would you prepare for a possible exit?** Use containers, open formats and widely used software such as PostgreSQL. Know your volume of data, because moving it out takes time and costs money. But do not avoid every good service out of pure caution, because this caution also has its price.
