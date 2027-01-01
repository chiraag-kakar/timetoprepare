---
tags: ["doubly linked list", "hash map", "eviction policy"]
sources: [["Python: lru_cache", "https://docs.python.org/3/library/functools.html"], ["Redis: LRU and LFU eviction", "https://redis.io/docs/latest/develop/reference/eviction/"]]
---

**The question.** Design a cache with an exchangeable rule for removing entries (LRU and LFU), and make it safe for several threads.

## Requirements
- `get(key)` and `put(key, value)` in O(1).
- Fixed size. If it is full, one entry is removed.
- The rule can be exchanged: the longest unused (**LRU**) or the least often used (**LFU**).

## The classes
- **Cache**: knows the values, the size, a policy and a lock.
- **Policy** (interface): `used(key)` and `evict()`.
- **Lru** and **Lfu**: two versions.

The important division: the cache knows the **values**, the policy only the **keys and their order**.

```classes
C (1,0) Cache
P (1,1) Policy
R (0,2) Lru
F (2,2) Lfu
C has P
R is P
F is P
```

## How we get there
**LRU.** For "find quickly" you take a map. For "which was unused for the longest?" you need an order. If you stored the time of the last use, you would have to look at everything to find the oldest. Better is a **doubly linked list**: used entries move to the end, so the oldest is always at the front. The map points directly to the element in the list, so moving it takes a fixed number of steps. (In JavaScript and Python, the built-in map already keeps an order, so the code becomes short.)

**LFU.** For each count (1, 2, 3...) there is its own group of keys, in order of use. With each use, a key moves into the next group. A number remembers the smallest group that is not empty. Its first element is removed.

## The complete code
[[class-design]]

## Walk through an example
Size 2. put(a), put(b), get(a), get(a), get(b), put(c).

- **LRU**: the order of use is a, b. The oldest is a. So **a** is removed.
- **LFU**: a was used 3 times, b 2 times. So **b** is removed.

## What typically breaks, and a test for it
`put` with an existing key: the code creates a second node, but the map only knows the new one. The old one stays in the list, is thrown out at some point, and in doing so deletes the key of the **new** one from the map. After that, a value is missing that was just used. So in `put`, first look whether the key exists. Test with random calls against a slow, simple version (a list with times), 100,000 steps, capacity 1, 2 and 3. Small capacities find errors much faster than large ones.

## Interview questions
**Why does `get` also need the lock?** Because it changes something: the order. This surprises many people. A lock that allows many readers at the same time does not help here.

**One lock is too slow. What do you do?** Divide the cache into 16 parts by hash of the key. Each has its own lock, and threads rarely meet. The rule then only applies within a part, which is accurate enough.

**When is LFU better than LRU?** If some things are popular over a long time. A single pass over many keys that are used only once flushes the useful entries out of an LRU. LFU has the opposite problem: something that was popular yesterday stays forever. So let the counts slowly fall.

**Add an expiry time.** Store the end time with the value. In `get`, an expired entry counts as missing and is removed.

**What about the load on the database if the value is missing?** That belongs to the caller. But you could add `getOrLoad(key, function)`, which makes sure that only one thread loads the same key.

## The same question at large scale
A cache for hundreds of servers: 500 GB, 1 million requests per second.

```diagram
a (0,1) Servers
r (1,1) Client
x (2,0) Node 1
y (2,1) Node 2
z (2,2) Node 3
c (1,2) Watcher
d (3,1) Database
a -> r
r -> x
r -> y
r -> z
c -> r
y -> d
```

The keys are distributed by hash over ten machines, each with a copy. The details are on the page "Design a distributed cache".
