---
tags: ["consistent hashing", "virtual node", "bounded load", "rendezvous hashing", "resharding"]
sources: [["Redis: cluster specification", "https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/"]]
---

You have several cache or database servers. For each key, you need a rule that says which server is responsible. **Consistent hashing** is a rule in which only a few keys have to move when a server is added or fails.

## The problem with the simple rule
The obvious rule is `hash(key) mod N`, where N is the number of servers. Take a key with the hash 25. With 10 servers it belongs to server 5. With 11 servers it belongs to server 3. When N changes, about 10 out of 11 keys move. For a cache this means that almost everything is suddenly missing, and the database gets the full load.

## The ring
Imagine a clock face. Each server gets a place on it, calculated from its name. Each key gets a place too. A key belongs to the **next server clockwise**. If a new server is added, it takes over only the keys between itself and the server before it. All others stay.

```
node(key):
  h = hash(key)
  i = first point in points[] with value >= h   # binary search
  return owner[ points[i] or points[0] ]
```

**Virtual nodes:** with one place for each server, the distances are very different. So each server gets 100 or more places. The parts become similar in size. If a server fails, its keys are spread over all the others. A stronger server simply gets more places.

## Alternatives
- **Rendezvous hashing**: calculate a score for each server from key and server name, and take the highest. Very simple, good for a few dozen servers.
- **Fixed slots**: divide all keys into, for example, 16,384 slots, and keep a table that says which server has which slot. Redis Cluster does this. Moving is easy to see and to control.

## How uneven is it without virtual nodes?
4 servers with one point each on the ring. The pieces between random points are of very different sizes: for example 48%, 27%, 19% and 6%. The first one has almost twice its share.

| Points per server | Typical deviation from the average |
|---|---|
| 1 | about 100% |
| 100 | about 10% |
| 1,000 | about 3% |

The rule: the deviation falls with the root of the number.

**A server fails.** With one point each, its entire share goes to **one** neighbour: from 25% to 50%. This one cannot stand it and fails as well, then the next. This is a chain reaction. With 100 points each, the share spreads over all three others: from 25% to 33%.

**What the ring cannot solve**: a single key that everybody wants. The profile of a star lies on one server, whatever you do. Then copy exactly this key to several, or keep it in the memory of your program for some seconds.

And a subtle error: two programs with **different** lists of servers. A writes to server 3, B looks on server 4. So the list must come from one place, with a version.

## Interview questions
**Why not hash(key) mod N?** Because almost all keys move when N changes, as shown above. With consistent hashing it is only about 1/N of them.

**One server gets twice the load of the others. What do you do?** First find the reason. Uneven parts: more virtual nodes. Many warm keys: **bounded load**, which means that a server accepts at most, for example, 1.25 times the average, and the rest goes to the next one. A single very popular key: store copies of it on several servers, or keep it in a small cache within the application.

**What happens step by step when you add a server?** 1. Give it its places on the ring, but do not let it answer yet. 2. Copy the data of its future parts to it. 3. Send it the new writes that arrive meanwhile as well. 4. Compare. 5. Change the responsibility, with a new version number of the plan. 6. Delete the old copies later. For a pure cache, you can skip the copying.
