---
tags: ["fan-out on write", "fan-out on read", "ranking", "pagination"]
sources: [["Azure Architecture Center: materialized view", "https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view"], ["Redis: sorted sets", "https://redis.io/docs/latest/develop/data-types/sorted-sets/"]]
---

**The question.** Design the home timeline of Twitter or Instagram. Users follow others and see their recent posts, newest or best first. There are 300 million daily users.

## What we need
**Functions**
- Publish a post.
- Follow somebody.
- Load your own home feed page by page.

**Qualities**
- The feed appears in under 500 ms.
- A new post may reach the followers a few seconds late.
- An old feed is better than an error message.

## The numbers
- 300 million people · 10 visits a day = 3 billion feeds a day = **about 35,000 per second**, up to 100,000 in the evening.
- If one in five writes something each day: 60 million posts = **700 per second**.
- Reading is about 50 times more frequent than writing. So work at the time of writing pays off.

## The main decision
**Way 1: collect when reading (pull).** When you open the app, we look for the newest posts of all 300 people you follow and sort them. Writing is trivial, but each reading means a lot of work.

**Way 2: distribute when writing (push, fan-out).** When somebody publishes something, we put the number of the post into the prepared list of each follower. Reading is then very easy: one list. But a person with 100 million followers causes 100 million writes.

**Our solution: both.** Normal accounts are distributed. For stars (say, more than 100,000 followers), nothing is distributed. Their posts are mixed in when reading.

## The design

```diagram
c (0,1) App
s (1,1) Feed
p (1,0) Posts
q (2,0) Fan-out
l (2,1) Lists
g (3,0) Follows
c -> s
c -> p
p -> q
q -> g
q -> l
s -> l
s -> p
```

**Publishing**
1. The service stores the post and answers immediately.
2. An event goes into a queue.
3. Workers read the list of followers, and add the post number to the front of each one's list in Redis. Only the newest 800 remain.

**Reading**
1. The feed service gets the prepared list (numbers only).
2. It adds the newest posts of the few stars you follow.
3. It sorts, and removes blocked and deleted ones.
4. It loads the contents of the 20 visible posts from a cache, all at once.
5. Pictures come from a CDN.


## The interface and the data

### The interface

```wrap
POST /posts
GET /feed?cursor=…&limit=20
POST /follows {user_id}
```

### Data tables

```wrap
posts(id PK time-ordered, author_id, body, created_at)
follows(follower_id, author_id) with an index each way
feed:{user} → list of post ids in cache
```

## Going deeper
**Why only numbers in the list?** If somebody edits or deletes a post, you change it in one place. With copies of the text you would have to change millions of lists.

**Ranking ("best first").** In two stages. First collect a few hundred candidates with simple rules. Then a model calculates a score for each one: how likely is it that you will like it, comment on it, or hide it? This takes about 50 ms for 500 posts, but would be impossible for millions.

**People who never come.** Preparing lists for them wastes memory. If somebody has not been here for 30 days, delete their list and build it with way 1 when they return.

## When something fails
- **The list is lost**: it is only a copy. Build it again from follows and posts.
- **The queue falls behind**: posts arrive later, but nothing is lost. Deal with active readers first.
- **The ranking model is slow**: after 100 ms, simply sort by time.

## Common wrong answers
- Copying every post to all followers, also for a person with 100 million.
- Sending complete posts to the lists in place of their numbers. Then an edited post is wrong in a million places.
- Pages by number. New posts move everything, and people see the same post twice.

## Interview questions
**A celebrity has 100 million followers. What changes?** With 100,000 writes per second, distributing one post would take over 15 minutes, and would block everybody else. So we do not distribute it. The newest posts of stars are in a cache with several copies, and are mixed in when reading. Since a normal person follows only a few stars, this costs little.

**How do you paginate while new posts arrive?** Not with "page 2", because new posts push the old ones down and you would see some twice. Use a **cursor**: "Give me 20 posts that are older than number 8812." New posts appear at the top and do not disturb this. For a ranked feed, store the sorted list for the session.

**A user deletes a post. How does it disappear everywhere?** Mark it as deleted. When loading the contents, it is skipped. The number may remain in the lists.

**How do you check whether the ranking is good?** With experiments: one half of a small group gets the new version. Do not only measure clicks, but also whether people come back and how much they hide.

## What is expected at each level

**Mid.** Both ways to build the feed, one chosen with a reason, a cache of ids, and cursor paging.

**Senior.** Mixes both ways by number of followers, sizes the write load, and handles deletes, blocks and inactive users.

**Architect.** Treats ranking as its own system with experiments, plans rebuild of feeds after loss, and connects freshness targets to cost.
