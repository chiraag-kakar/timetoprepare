---
tags: ["sharded counter", "write aggregation", "approximate count"]
sources: [["Redis: HyperLogLog", "https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/"]]
---

**The question.** A post gets 1 million likes a minute. Design the counter, and show each user whether they liked it themselves.

## What we need
- Like and take back.
- Show the total number. It may be a few seconds old.
- Show "you like this" correctly.
- Each person counts only once.

## The numbers
1 million per minute = **17,000 per second for a single post**. If each like changed the same row in the database, and each change needs 5 ms for safe storing, this row could manage only **200 per second**. That is 85 times too few. This is the core of the problem.

## Two different things
1. **Who** liked: a set of pairs (post, person). This is the truth. Each pair is its own row, so nobody waits for anybody.
2. **How many**: a number that can be calculated from the set. It is only a copy.

## The design

```diagram
a (0,0) App
q (1,0) Queue
w (2,0) Workers
p (3,0) Pairs
c (2,1) Number
a -> q
q -> w
w -> p
w -> c
a -> c
```

1. Ann taps. The heart becomes red **immediately**, before the server has answered.
2. The server puts the event into a queue and answers.
3. A worker inserts the pair (post 9, Ann). The primary key ensures that a second tap changes nothing.
4. Only for pairs that were really **new** does it count along. It combines, for example, 5,000 likes for post 9 and then adds 5,000 **once**.
5. The number is in the cache and is shown from there.

17,000 changes per second thus become a few per second.


## The interface and the data

### The interface

```wrap
PUT /posts/{id}/like
DELETE /posts/{id}/like
GET /posts/{id} → {likes, liked_by_me}
```

### Data tables

```wrap
likes(post_id, user_id, created_at) PK (post_id, user_id)
counters(post_id, shard, value)
post totals in cache
```

## Going deeper
**Alternative without a queue: divided counters.** Give the post not one row, but 100: `post 9, part 37`. Each like increases a random one. When reading, add up all 100, and cache the sum for a second. This allows about 20,000 per second.

**"Did I like these 20 posts?"** A feed shows 20 posts. Do not ask 20 times, but once: "Which of these 20 did Ann like?" With a primary key (person, post), these are quick lookups. For very active people, keep the last likes in the cache.

**Taking back.** Delete the pair, and only if a row was really deleted, count −1.

## When something fails
- **The number is wrong after a crash**: a job regularly counts the pairs again and corrects it. Because the set is the truth, this is always possible.
- **The queue is behind**: the number rises later. Ann's own heart is red anyway, because the app remembers it.
- **Bots**: limits per account. Suspicious likes are removed later, and the number is recalculated.

## Interview questions
**Must the number be exact?** For the public display no: "1.2M" is enough. Ann must see her **own** like correctly, otherwise she thinks it does not work. If money depends on it, count exactly from the set.

**Why not only Redis with INCR?** Redis would easily manage 17,000 per second. But it would not know who liked, people could like twice, and after a crash some would be missing. As a fast display in front of the real storage, it is well suited.

**Ann likes something and reloads the page. The heart is empty. Why?** The queue has not processed it yet. Solution: also write her own like into a fast cache immediately, and check there when reading. This is called **read your own writes**.

**Does the design suit views as well?** Views are more frequent and less important. Here an estimate is often enough: nobody needs to know exactly who viewed it, and HyperLogLog counts different viewers in 12 KB.

## What is expected at each level

**Mid.** A table with a unique pair, a stored count, and a cache.

**Senior.** Explains lock conflicts on a hot row, split counters, batching, and repair of wrong counts.

**Architect.** Asks how exact the number must be, uses one design for likes, views and shares, and says when each may be rounded.
