---
tags: ["sorting", "merge sort", "quicksort", "intervals", "stable"]
sources: [["CP-Algorithms: sweep line", "https://cp-algorithms.com/geometry/intersecting_segments.html"], ["Python: sorting techniques", "https://docs.python.org/3/howto/sorting.html"]]
---

Thirty people hand in their calendars. Do any two meetings overlap? Comparing every pair is work. But lay the meetings on the table **in the order of their start**, and you only need to compare neighbours.

Sorting costs O(n log n). For 100,000 values that is under 2 million steps, almost nothing. So always ask: **would it be easier if the data were sorted?**

## What you must know about sorting

| Method | Time | Extra memory | Stable | Good to know |
|---|---|---|---|---|
| Merge sort | n log n, always | n | yes | also for lists and for files that do not fit into memory |
| Quicksort | n log n on average, n² at worst | log n | no | fast in practice, choose the pivot at random |
| Heap sort | n log n, always | 1 | no | the guarantee of merge sort without its memory |
| Counting sort | n + range | range | yes | only when the values are small whole numbers |

**Stable** means: equal elements keep their order. If you sort by name and then stably by city, the people of each city are still sorted by name.

No method that only compares can be faster than n log n. There are n! possible orders, and each comparison can at best halve them.

Your language has a good sort. Use it, but know two traps. In JavaScript, `[10, 9, 1].sort()` gives `[1, 10, 9]`, because it compares text. Write `sort((a, b) => a - b)`. In C++, a comparison that says “true” for equal elements can crash the program.

## Merge sort in one picture
```
[5, 2, 4, 1]
[5, 2]        [4, 1]        cut
[2, 5]        [1, 4]        sort each half
[1, 2, 4, 5]                merge: always take the smaller front
```
The merge step is worth more than the sort. “Count how often a larger value stands before a smaller one” is solved by counting inside the merge.

## Intervals: three questions, two orders
Two intervals [a, b] and [c, d] overlap if `a < d` and `c < b`. Learn this line. It covers all cases.

**1. Join what overlaps.** Sort by **start**. Keep the current block. If the next one begins before the block ends, make the block longer, otherwise begin a new one. [1, 4], [2, 6], [8, 9] becomes [1, 6], [8, 9].

**2. Keep as many as possible without overlap.** Sort by **end**. Take the one that ends first. It leaves the most room for the rest.

**3. How many at the same time?** Cut each interval into +1 at the start and -1 at the end, sort these, and add up. The largest sum is the number of rooms.

Why does question 2 need the end and not the start? Take [1, 100], [2, 3], [4, 5]. By start you take [1, 100] and are finished with one. By end you get two.

## Common mistakes
- Not asking whether [1, 2] and [2, 3] overlap. It depends on the story. Ask.
- Joining with `end = next.end` in place of the larger one. [1, 10], [2, 3] would become [1, 3].
- Sorting although the order has a meaning, as in “the longest rising part”.
- Sorting pairs when you only need the three largest. A heap with three places does it in n log 3.

## The code to know by heart

[[solution merge-intervals]]

## Interview questions
**Why does merging intervals work after sorting by start?** Because every interval that could touch the current block comes before those that cannot. As soon as one begins after the end of the block, all later ones do, too. So the block is final.

**When is quicksort slow, and what do you do?** When the pivot is always the smallest or largest value, for example with sorted data and the first element as pivot. Then it needs n² steps. A random pivot makes this practically impossible. Many equal values also hurt, and a three-way split helps.

**What does stable mean, and when do you need it?** Equal elements keep their order. You need it when you sort by several keys one after another, or when the old order carries information, such as the time of arrival.

**The data is 100 GB and you have 4 GB of memory.** External merge sort: read 4 GB at a time, sort, write to disk. That gives 25 sorted files. Then merge them with a heap that holds one value of each.
