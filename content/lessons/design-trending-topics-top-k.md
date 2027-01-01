---
tags: ["top K", "count-min sketch", "sliding window", "stream"]
sources: [["Count-min sketch (Cormode and Muthukrishnan)", "https://dsf.berkeley.edu/cs286/papers/countmin-latin2004.pdf"], ["Apache Flink: windows", "https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/datastream/operators/windows/"]]
---

**The question.** Show the ten most used hashtags of the last hour, for each of 100 countries and for the world. The list may be ten seconds old. 500 million posts a day, and half of them have a hashtag.

## What we need
- The ten best for each country, for the last 60 minutes, moving along.
- Small errors are allowed. Nobody notices 1,000,200 in place of 1,000,000.
- Reading must be very fast: everybody sees the list on the start page.
- Not in the task, but ask: bad words, advertising by bots, and “trending” in the sense of **rising** and not only of large.

## The numbers
- 250 million hashtags a day = about 3,000 per second, 10,000 at peak. This is not much.
- Different hashtags per hour: perhaps 5 million. Times 100 countries in the worst case.
- One counter: 30 bytes for the text, 8 for the number, and the overhead of the map, about 100 bytes. 5 million · 100 bytes = **500 MB**. This fits into the memory of one machine.

Say this aloud: at this size an exact count is possible. Tricks are needed only when it is a hundred times more. Interviewers like people who notice this.

## The design

```diagram
p (0,0) Posts
l (1,0) Log
c (2,0) Counters
m (2,1) Merger
k (1,1) Cache
u (0,1) Start page
p -> l
l -> c
c -> m
m -> k
u -> k
```

1. Each post goes into the log, with country and time.
2. **Counters** read it. The log is divided by hashtag, so each tag is counted at one place.
3. Each counter keeps **60 small maps, one per minute**, and a sum over all of them.
4. Every minute the oldest map is subtracted from the sum and thrown away. That is the sliding window.
5. Every ten seconds each counter sends its own ten best per country.
6. The **merger** puts the lists together and writes the result into a cache. It is correct, because each tag lives in exactly one counter.
7. The start page reads only from the cache.

## The interface and the data

### The interface

```wrap
GET /trending?country=IN → [{tag, count, rank}]
```

### Data tables

```wrap
minute map: country, tag → count (60 of them, in memory)
result: trending:{country} → ten entries, in the cache
```

## Going deeper
**Why 60 small maps?** A single map knows only the sum. You could not take away what is older than an hour. With one map per minute you forget in steps of a minute, and that is precise enough.

**When memory is not enough: count-min sketch.** A table with 5 rows of 100,000 numbers each. A tag is hashed once per row, and adds 1 in five places. Its estimate is the **smallest** of the five. It is never too low, sometimes too high. 500,000 numbers of 4 bytes are 2 MB, no matter how many tags there are. In addition, keep a heap with the best 100 candidates. See [Bloom filter, count-min sketch](/lessons/bloom-filter-count-min-sketch-hyperloglog).

**One tag is extremely popular.** “#final” gets half of all posts. Its counter is overloaded. Count in the senders for one second first and send “#final: 2,300” as one message.

**Rising and not only large.** “#love” is always in the top ten and boring. Compare with the usual: `(now - expected) / √expected`. A tag with 900 where 100 are usual gets 80. One with 101,000 where 100,000 are usual gets 3.

## When something fails
- **A counter dies**: another one takes over and reads the last hour of the log again. 3,000 per second · 3,600 = about 11 million messages, done in a minute or two. Until then the old list stays.
- **Late posts**: a phone was offline. Anything that is more than two minutes late is left out here. For money you could not do that.
- **Bots**: count each person once per tag and hour.

## Common wrong answers
- `SELECT tag, COUNT(*) … GROUP BY tag ORDER BY 2 DESC LIMIT 10` on the posts, for every visitor.
- Dividing the tags at random and then merging top tens. A tag with 11th place everywhere can be first in total.
- A sketch without having calculated whether it is needed.

## Interview questions
**Why may you merge the top ten of each counter here?** Because every tag is counted completely in one single counter. If a tag is in the top ten of all, it is also in the top ten of its counter. With tags divided at random this would be wrong.

**How do you get the last hour and not “since the full hour”?** With small buckets per minute. The sum over the last 60 is the window. Each minute one bucket is added and the oldest is taken out.

**The product team wants the last 24 hours as well.** Do not keep 1,440 maps. Add up minutes to hours: 24 maps per hour and 60 for the current one. The window then moves in steps of an hour at its far end, which nobody sees.

**How wrong can the count-min sketch be?** With width w and N events, the estimate is too high by at most about e · N / w, with a high probability that grows with the number of rows. With 11 million events and a width of 100,000 this is about 300. For the top ten with hundreds of thousands it does not matter.

## What is expected at each level

**Mid.** Counts in a stream, keeps the result in a cache, and explains the window with buckets.

**Senior.** Calculates that exact counting fits, divides by tag and says why merging is right, handles the one huge tag.

**Architect.** Defines what trending should mean, protects it against manipulation, and weighs exactness against cost for each list.
