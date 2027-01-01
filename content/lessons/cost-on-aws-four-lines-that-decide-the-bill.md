---
sources: [["AWS: EC2 data transfer prices", "https://aws.amazon.com/ec2/pricing/on-demand/"]]
---

All prices here are list prices for US East, rounded. Traffic, NAT, containers and logs were checked in December 2026. Look them up again before you decide. The **method** stays the same: write down the amount, multiply by the price, and sort by size.

## Worked example: a web shop
100 million requests a day, 20 KB per answer, 2 TB database, three zones.

| Item | Calculation | Per month |
|---|---|---|
| Containers | 24 with 2 vCPU and 4 GB, about 72 $ each | 1,730 $ |
| Aurora | 3 machines, storage and accesses | 3,200 $ |
| Traffic to the internet | 60 TB, about 0.08 $ per GB | **4,800 $** |
| Traffic between zones | 90 TB, 0.01 $ in **each** direction | **1,800 $** |
| NAT | 40 TB · 0.045 $ | **1,800 $** |
| Logs | 6 TB written · 0.50 $ per GB | **3,000 $** |
| **Together** | | about 16,300 $ |

The program itself costs little more than a tenth. Traffic and logs cost more than 11,000 dollars, and nobody had planned them.

## The four checks
1. **Traffic to the outside.** A CDN in front: many answers no longer come from your servers, the price per GB is usually lower, and from AWS services to CloudFront the way is free.
2. **NAT.** Endpoints for S3 and DynamoDB cost nothing. In the example, 30 of the 40 TB went to S3: minus 1,350 dollars for one line of configuration.
3. **Between zones.** Let a service prefer a copy in **its own** zone. Compress. Do not ask a cache in another zone for every small thing.
4. **Logs.** Successful requests only as a sample of 1%, debug switched off, kept for 14 days, afterwards in S3.

## Then the machines
- **Rightsizing** first: a machine with 10% use can be halved, and halved again.
- Then **Savings Plans** for what always runs: a discount for a commitment of one or three years. Cover the base, about 70%, and not the peak.
- **Spot** for work that may be interrupted.
- **Switch off** test systems at night and at the weekend: 50 instead of 168 hours is minus 70%.

The order matters. Whoever first commits and then makes the machines smaller pays for air for three years.

## When something fails
**The bill rises by 8,000 dollars in one weekend.** A function wrote a file into the same bucket that triggered it: an endless loop. Protection: an alarm for unusual costs per day, a limit for concurrent copies, and separate buckets for input and output.

**"Whose is this?"** Without tags, nobody knows. Make `team`, `product` and `environment` mandatory, and refuse resources without them.

## Interview questions
**How do you calculate the cost of one customer?** Mark each unit of work with the customer (requests, seconds of computing, bytes), add it up per day, and divide the bill accordingly. The rest is distributed by share. Exact to 10% is enough for decisions.

**Is a managed service too expensive?** Compare it with people. A database of your own saves perhaps 1,500 dollars a month, and costs a few days of work a month plus on-call duty. For small teams, the managed one is almost always cheaper.

**What is the first question about a high bill?** "What do we get for it?" Cost per order. If it falls while the total rises, you are growing, and all is well.
