---
tags: ["Bloom filter", "false positive", "count-min sketch", "HyperLogLog"]
sources: [["Redis: Bloom filter", "https://redis.io/docs/latest/develop/data-types/probabilistic/bloom-filter/"], ["Redis: HyperLogLog", "https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/"]]
---

Sometimes an exact answer is much too expensive, and a good estimate is enough. Three clever data structures give such estimates with extremely little memory.

## 1. Bloom filter: "Have I seen this before?"
It consists of a row of bits, all 0 at the beginning. When you add something, several hash functions calculate a few positions, and these bits are set to 1. When you ask, you look at the same positions.

- One bit is 0: **certainly not** seen.
- All bits are 1: **probably** seen. Others might have set these bits.

## 2. Count-min sketch: "How often?"
A few rows of counters, each with its own hash function. For each event, raise one counter in every row. When asking, take the **smallest** of these counters. Because of collisions, the result may be too high, but never too low.

## 3. HyperLogLog: "How many different ones?"
Imagine tossing a coin. If somebody tells you that they once got ten heads in a row, they have probably tried very often. HyperLogLog turns each value into random bits and remembers the longest series of zeros. From many such observations, it estimates the number. In Redis it needs 12 KB for each counter, with an error of about 0.8%, even with billions of values.

All three can be **merged**: each server counts alone, and the results are combined later.

## How large does the filter have to be?
For a Bloom filter with n keys and the error rate p, you need −n · ln(p) / 0.48 bits, and 0.7 · bits per key hash functions.

| Error rate | Bits per key | Hash functions | For 1 billion keys |
|---|---|---|---|
| 10% | 4.8 | 3 | 0.6 GB |
| 1% | 9.6 | 7 | 1.2 GB |
| 0.1% | 14.4 | 10 | 1.8 GB |

A set with a billion texts of 50 characters would need more than 50 GB.

**The filter that becomes worse in silence.** It was built for 10 million keys at 1%. After a year, there are 30 million in it. The error rate is now above 40%, and nobody notices, because the results are still right: every "perhaps" is checked in the database. Only the database has more and more to do. So measure the share of "perhaps, but no", and build it again when it gets too full.

**HyperLogLog**: 12 KB per counter, an error of about 0.8%, for 1,000 as for a billion. A million pages · 12 KB = 12 GB per day. But most pages have few visitors, and for these, small counters need only some bytes. And you can combine: the visitors of the week are the union of seven days, and not their sum.

## Interview questions
**How do you check whether a username is taken without asking the database each time?** With a Bloom filter in memory. If it says "certainly not", the name is free. If it says "probably", ask the database. This happens for names that are really taken, and for about 1% of the free ones. When creating the account, the unique index in the database still decides.

**How large must a Bloom filter be for 100 million entries and 1% error?** About 9.6 bits per entry: 960 million bits, so 120 MB, with 7 hash functions. The length of the entries does not matter. For 0.1% you need about 14.4 bits.

**Count the different visitors per page and day for a million pages.** With exact sets, you would have to store each visitor for each page. With one HyperLogLog per page and day, it is at most 12 KB each, so at most 12 GB a day, and much less in practice, because small ones are stored compactly. For a week, merge seven of them. People who came on several days are then counted only once.

**Can you delete something from a Bloom filter?** No, because its bits may also belong to others. Use a counting filter or a cuckoo filter.

**Where are Bloom filters used?** In databases such as Cassandra and RocksDB, to skip files that certainly do not contain a key.
