---
tags: ["cache-aside", "write race", "lease", "versioning", "negative cache", "stampede"]
sources: [["Azure Architecture Center: cache-aside", "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"], ["Jepsen: consistency models", "https://jepsen.io/consistency"], ["Nishtala et al.: Scaling Memcache at Facebook (NSDI 2013)", "https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala"]]
checked: "2027-01-01"
---

A cache contains copies. As soon as there are two copies of the same thing, they can contradict each other. This page shows how this happens and how you prevent it.

## How a cache becomes wrong
Two people change the price of the same article at almost the same time:

1. A writes 10 into the database.
2. B writes 20 into the database.
3. B writes 20 into the cache.
4. A writes 10 into the cache.

Now the database says 20 and the cache 10, until the entry expires. The basic rule is therefore: **do not write the new value into the cache, but delete the entry** after the change in the database. The next reader fetches the right value.

## A small gap remains
A reader finds nothing in the cache and reads the old value from the database. Then it is slow for a moment. Meanwhile a writer changes the value and deletes the entry. Now the slow reader stores the **old** value in the cache. This is rare, but with a lot of traffic it happens every day.

## Close the gap: three ways

| Way | How | Price |
|---|---|---|
| Short life | each entry ends after, say, 60 s | wrong for up to 60 s |
| Lease | the first reader gets a permit; deleting makes it invalid | the cache must support it |
| Version | store the version with the value; an older one never replaces a newer one | compare at every write |

**The lease, step by step.** Ann’s server finds nothing and gets permit 81. It reads the old price 10. Ben changes it to 20 and deletes the entry, and **permit 81 becomes invalid**. Ann’s server comes with “10, permit 81” and is refused. The next reader fetches 20. Facebook described this method in 2013 for its cache.

## How often does it happen? Calculate.
A cache with 50,000 reads per second and 2 % misses: 1,000 times per second somebody reads from the database and stores. Each takes 5 ms. 100 changes per second over 1 million keys. For one certain key the chance is tiny. But if the changes hit the 1,000 most popular keys, each of these is changed every 10 seconds, and is often being read at that moment. Over a day, some collisions are certain. Without an end time, **each of them stays wrong until the next change**.

That is why even good systems give each entry an end time. It is the net under the rope.

## Who deletes?
If the program deletes after writing, it can crash in between. Then nobody ever deletes. Better: a small service reads the **log of the database** (CDC) and deletes what has changed. It cannot forget anything, because the log is complete. The price is a delay of usually under a second.

## Reading your own change
Ann changes her name, and the next page shows the old one. She thinks that it did not work, and does it again. After a write, send this user’s reads past the cache for a few seconds, or put the new value directly into her own session.

## When not to cache
- The balance before a payment, rights, stock at the moment of buying. Read these from the source.
- Data that is rarely read twice. With 20 % hits you have two systems and hardly any gain.
- To hide a missing index. Add the index first.

## Interview questions
**You update the database and then the cache. What can go wrong?** The wrong order of two writers, as above. Or the program crashes between the two steps, and the cache is never updated. Therefore: delete and do not write, always set an expiry time, and for important data, read the log of the database (**CDC**) and delete from there. The log forgets nothing.

**How does a lease in a cache work?** If a reader finds nothing, the cache gives it a **token**. Only with this token may it store the value. If a writer deletes the key in the meantime, the token becomes invalid, and the old value of the slow reader is refused. In addition, only one reader gets a token, so only one asks the database.

**A key expires, and 5,000 requests hit the database. Name three ways out.** 1. **One fetches, the others wait** or get the old value for a moment. 2. **Renew early**: a request randomly renews the value shortly before it expires, and the closer the end, the more likely this is (see the code). 3. **Spread the expiry times** with a random part, so that not everything expires at the same time.

```
# probabilistic early refresh
v, delta, expiry = cache.get(key)      # delta: seconds to compute it
if now() - delta * beta * ln(random()) >= expiry:
    v = recompute_and_store(key)       # beta = 1 is a good start
return v
```

**What is negative caching?** You also store "this does not exist" for a short time. Otherwise, each request for a missing number goes to the database.

**Versions as an alternative?** Store a version number from the database together with the value. The cache refuses to replace a higher version with a lower one.
