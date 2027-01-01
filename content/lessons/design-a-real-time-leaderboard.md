---
tags: ["sorted set", "top-k", "count-min sketch"]
sources: [["Redis: sorted sets", "https://redis.io/docs/latest/develop/data-types/sorted-sets/"]]
---

**The question.** Design a leaderboard for 10 million players that updates in real time. Part two: find the 100 most popular hashtags of the last hour.

## What we need
- Update a player's points.
- Show the best 100.
- Show a player's own rank and the neighbours above and below.
- Visible within about a second.

## The numbers
10 million players · about 100 bytes = **1 GB**. This fits into the memory of one machine. 1 million games an hour = 300 changes per second. Even 20,000 per second would be possible for one Redis.

## Why a normal table is not enough
The best 100 are easy with an index. But "what is my rank?" means: count how many have more points. For somebody in the middle, that is 5 million rows, every time.

## The design

```diagram
g (0,0) Game server
d (1,0) Results
s (2,0) Sorted set
c (3,0) Top 100
p (2,1) Players
g -> d
d -> s
s -> c
p -> c
p -> s
```

Redis has a **sorted set** for exactly this. It keeps members sorted by points and also remembers how many it skips over with each step. So the rank is found in about 23 steps and not in 5 million.

1. The game server (never the player's phone) reports the result with a unique id.
2. The result is first stored in the database. This is the truth.
3. Then the points in Redis are updated: `ZINCRBY board 50 ann`.
4. The best 100: `ZREVRANGE board 0 99 WITHSCORES`. Everybody sees the same list, so store it for one second.
5. Own rank: `ZREVRANK board ann`.

If Redis loses everything, rebuild the list from the database in minutes.


## The interface and the data

### The interface

```wrap
POST /scores {player, delta, event_id}
GET /top?n=100
GET /players/{id}/rank and its neighbours
```

### Data tables

```wrap
sorted set board:{season} member player, score
scores(player, season, total, updated_at)
score_events(event_id PK, player, delta)
```

## Going deeper
**Equal points.** Who was first should be ahead. Combine both in one number: points · 10,000,000,000 + (a large constant − time). Mind the accuracy: Redis uses numbers with about 16 exact digits.

**A billion players.** Divide by player into 100 parts. For the best 100: take the best 100 of each part and merge them. For a rank: ask each part how many are higher, and add up. For places far down, an estimate is enough: "top 30%".

**Weekly boards.** A new key for each week: `board:2026-W20`. Changing over is then trivial, and old ones expire by themselves.

## When something fails
- **The same result arrives twice**: because of the unique id, it is counted only once.
- **Cheating**: only accept results from your own servers, check whether they are possible at all, and remove conspicuous accounts from the list later. If there are prizes, a person checks the final result.

## Interview questions
**Find the top 100 trending hashtags of the last hour.** The difference: there are far more hashtags than players, and old ones have to fall out. 1. Events go into a stream, divided by hashtag. 2. Each worker counts **per minute**. 3. The total for the last hour is the sum of the last 60 minutes. When a minute passes, subtract the oldest one and add the newest. 4. Each worker reports its best 200 every few seconds. 5. One place merges them and stores the top 100. Because each hashtag lies completely with one worker, the result is right.

If there are too many different ones for memory: a **count-min sketch** for estimating plus a small list of the largest.

**"Trending" is more than "frequent". What do you calculate?** "Good morning" is always frequent. Compare with what is **normal** for this hour. Something that is ten times more frequent than usual is trending. Require a minimum number, and count people and not posts, against bots.

**The list jumps back and forth. What do you do?** Update every few seconds only, and change places only if the difference is clear.

## What is expected at each level

**Mid.** A sorted set, updates by points, the top list and one player's rank.

**Senior.** Adds durable events for rebuild, repeats that count once, splitting, and approximate ranks.

**Architect.** Discusses cheating and trust in the score source, prizes that need an exact final result, and boards per region or group of friends.
