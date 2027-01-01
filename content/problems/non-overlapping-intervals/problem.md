## The problem

You are given a list `intervals`. Each interval is `[start, end]`.

Return the **smallest number of intervals that you have to remove**, so that the remaining ones do not overlap. Intervals that only touch at one point, such as [1, 2] and [2, 3], do not overlap.

## Examples

### Example 1

[[example 1]]

If you remove [1, 3], the other three only touch each other.

### Example 2

[[example 2]]

All three are the same, so only one of them can stay.

## Limits

- 1 ≤ intervals.length ≤ 100,000
- -50,000 ≤ start < end ≤ 50,000

[[try-first]]

## Understand it first

Removing as few as possible is the same as **keeping as many as possible**. Think of a cinema where you want to see as many films as you can in one day. Which film do you see first? Not the one that starts first, and not the shortest one, but the one that **ends first**. After it, you have the most time left for the others.

## The limit that decides

100,000 intervals, so n² dynamic programming is too slow.

## Start simple: brute force

[[cost O(2ⁿ·n) | O(n)]]

For each interval, decide to keep it or remove it, and test all combinations. This is 2ⁿ possibilities.

```js
function eraseOverlapIntervals(intervals) {
  const list = [...intervals].sort((a, b) => a[0] - b[0]);
  const mostKept = (i, lastEnd) => {
    if (i === list.length) return 0;
    const skip = mostKept(i + 1, lastEnd);
    if (list[i][0] < lastEnd) return skip;
    return Math.max(skip, 1 + mostKept(i + 1, list[i][1]));
  };
  return list.length - mostKept(0, -Infinity);
}
```

## A better way

[[cost O(n²) | O(n)]]

Sort by start and use dynamic programming: for each interval, calculate the longest chain of non-overlapping intervals that ends with it. To do this, look at all earlier intervals. This is O(n²), too slow for 100,000.

```js
function eraseOverlapIntervals(intervals) {
  const list = [...intervals].sort((a, b) => a[0] - b[0]);
  const chain = list.map(() => 1);
  for (let i = 0; i < list.length; i++)
    for (let j = 0; j < i; j++)
      if (list[j][1] <= list[i][0]) chain[i] = Math.max(chain[i], chain[j] + 1);
  return list.length - Math.max(...chain);
}
```

## The best way: the key idea

[[cost O(n log n) | O(1)]]

Use the **greedy** rule: sort by end, and always keep the next interval that starts after the last kept one has ended. All others in between overlap and are removed.

## The solution, step by step

1. Sort the intervals by their end.
1. Remember lastEnd, the end of the last interval you kept. At first it is minus infinity.
1. For each interval: if its start is at least lastEnd, keep it, count it and update lastEnd.
1. Return the total number minus the number of kept intervals.

## The full code

```js
function eraseOverlapIntervals(intervals) {
  intervals.sort((a, b) => a[1] - b[1]);
  let kept = 0, lastEnd = -Infinity;
  for (const [start, end] of intervals) {
    if (start >= lastEnd) {
      kept++;
      lastEnd = end;
    }
  }
  return intervals.length - kept;
}
```

```py
def eraseOverlapIntervals(intervals):
    intervals.sort(key=lambda x: x[1])
    kept, last_end = 0, float('-inf')
    for start, end in intervals:
        if start >= last_end:
            kept += 1
            last_end = end
    return len(intervals) - kept
```

```cpp
int eraseOverlapIntervals(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end(), [](const vector<int>& a, const vector<int>& b) {
        return a[1] < b[1];
    });
    int kept = 0, lastEnd = INT_MIN;
    for (auto& in : intervals) {
        if (in[0] >= lastEnd) {
            kept++;
            lastEnd = in[1];
        }
    }
    return intervals.size() - kept;
}
```

## Walk through an example

Take `[[1, 2], [2, 3], [3, 4], [1, 3]]`.
1. Sorted by end: [1, 2], [2, 3], [1, 3], [3, 4].
1. [1, 2]: keep it. lastEnd = 2.
1. [2, 3]: 2 ≥ 2, keep it. lastEnd = 3.
1. [1, 3]: 1 < 3, it overlaps. Remove it.
1. [3, 4]: 3 ≥ 3, keep it. Kept: 3. Removed: 4 - 3 = 1.

## Why it works, and what it costs

Sorting takes O(n log n), the walk O(n). Why is the greedy rule correct? Take any best solution and look at its first interval. If you exchange it for the interval that ends first of all, nothing can go wrong, because that one ends no later. So there is always a best solution that begins with the greedy choice. The same argument then holds for the rest.

## What stays true at every step

Among all remaining ones, the one that ends first leaves the most room for the rest. If a best solution begins with another one, you can exchange it for this one without anything else changing.

## Common mistakes

- Sorting by start and keeping the first. A very long interval at the beginning would block everything else.
- Counting touching intervals as overlapping. The comparison must be ≥.

## An input that breaks a tempting shortcut

`intervals = [[1,10],[2,3],[4,5]]`. If you sort by **start** and always keep the first one, you keep the long one and remove 2. The right answer is **1**.

## What the interviewer asks next

- **Each one has a value?** Then greedy fails. Use dynamic programming with binary search.
- **Why sort by the end?** The earliest end leaves the most room for the rest.

## Remember this

To fit in as many intervals as possible, always take the one that finishes first.

## Similar problems to practise

- [Minimum Number of Arrows to Burst Balloons](https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/) (medium). Same sort by end, but touching does count.
- [Maximum Length of Pair Chain](https://leetcode.com/problems/maximum-length-of-pair-chain/) (medium). Count the kept ones, with a strict comparison.
- [Course Schedule III](https://leetcode.com/problems/course-schedule-iii/) (hard). Sort by deadline; a max heap lets you undo the longest course.
- [Maximum Number of Events That Can Be Attended](https://leetcode.com/problems/maximum-number-of-events-that-can-be-attended/) (medium). Each event needs one day, so use a heap of end days.
- [Maximum Profit in Job Scheduling](/problems/maximum-profit-in-job-scheduling) (hard). Intervals now have values, so greedy fails and DP takes over.
