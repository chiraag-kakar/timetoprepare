## The problem

You are given a list `intervals`. Each interval is `[start, end]`. The list is sorted by start, and no two intervals in it overlap. You also get one more interval, `newInterval`.

Insert the new interval into the list. The result must again be sorted by start and must not contain overlaps. If the new interval overlaps existing ones, or touches them, join them all into one. Return the resulting list.

## Examples

### Example 1

[[example 1]]

[2, 5] overlaps [1, 3], so together they are [1, 5]. [6, 9] is not touched.

### Example 2

[[example 2]]

[4, 8] overlaps [3, 5], [6, 7] and [8, 10], so all of them become [3, 10].

## Limits

- 0 ≤ intervals.length ≤ 10,000

[[try-first]]

## Understand it first

The list is already in order, so each existing interval belongs to one of three groups: it lies completely **before** the new one, it **touches** it, or it lies completely **after** it. And the groups appear in exactly this order when you read from left to right.

## The limit that decides

The list is already sorted. Sorting again would waste this.

## Start simple: brute force

[[cost O(n log n) | O(n)]]

Append the new interval to the list and use the solution of Merge Intervals. It works, but it sorts again, O(n log n), although the list was already sorted.

```js
function insert(intervals, newInterval) {
  const all = [...intervals, newInterval].sort((a, b) => a[0] - b[0]), out = [];
  for (const [start, end] of all) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Go through the list once with three loops, one for each group. Copy everything that ends before the new interval begins. Then swallow everything that touches it, while the new interval grows. Then write down the grown interval and copy the rest.

## The solution, step by step

1. While the current interval ends before the new start, copy it to the result.
1. While the current interval starts at or before the new end, join: start = the smaller start, end = the larger end.
1. Append [start, end].
1. Copy all remaining intervals.

## The full code

```js
function insert(intervals, newInterval) {
  let [start, end] = newInterval, i = 0;
  const out = [], n = intervals.length;
  while (i < n && intervals[i][1] < start) out.push(intervals[i++]); // before
  while (i < n && intervals[i][0] <= end) { // touching
    start = Math.min(start, intervals[i][0]);
    end = Math.max(end, intervals[i][1]);
    i++;
  }
  out.push([start, end]);
  while (i < n) out.push(intervals[i++]); // after
  return out;
}
```

```py
def insert(intervals, newInterval):
    start, end = newInterval
    out, i, n = [], 0, len(intervals)
    while i < n and intervals[i][1] < start:  # before
        out.append(intervals[i])
        i += 1
    while i < n and intervals[i][0] <= end:  # touching
        start = min(start, intervals[i][0])
        end = max(end, intervals[i][1])
        i += 1
    return out + [[start, end]] + intervals[i:]
```

```cpp
vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {
    int start = newInterval[0], end = newInterval[1], i = 0, n = intervals.size();
    vector<vector<int>> out;
    while (i < n && intervals[i][1] < start) out.push_back(intervals[i++]); // before
    while (i < n && intervals[i][0] <= end) { // touching
        start = min(start, intervals[i][0]);
        end = max(end, intervals[i][1]);
        i++;
    }
    out.push_back({start, end});
    while (i < n) out.push_back(intervals[i++]); // after
    return out;
}
```

## Walk through an example

Take `[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]]` and the new interval [4, 8].
1. [1, 2] ends before 4: copy it.
1. [3, 5] starts before 8: the new interval becomes [3, 8].
1. [6, 7] starts before 8: still [3, 8].
1. [8, 10] starts at 8: it becomes [3, 10].
1. [12, 16] starts after 10. Append [3, 10], then copy [12, 16].

## Why it works, and what it costs

Each interval is looked at once: O(n) time. The result needs O(n) memory.

## What stays true at every step

There are exactly three kinds, always in this order: ends before the new one, touches it, begins after it. The new one grows only in the second part. Because the list was sorted, the result is sorted, too.

## Common mistakes

- Forgetting the new interval when it comes at the very end or when the list is empty. The append stands outside the loops, so it always happens.
- Comparing with the original end and not with the grown one.

## An input that breaks a tempting shortcut

`intervals = [[1,2]]`, `newInterval = [4,5]`. No interval comes after the new one. If you only write it down when you meet a later one, it is missing. The right answer is **[[1,2],[4,5]]**. Test at the front, at the end and with an empty list.

## What the interviewer asks next

- **Find the place with binary search?** Possible, but copying the list still costs O(n).
- **Remove an interval?** Each one that overlaps leaves up to two pieces.

## Remember this

Before, touching, after: three short loops in a row.

## Similar problems to practise

- [Merge Intervals](/problems/merge-intervals) (medium). Not sorted yet.
- [Interval List Intersections](https://leetcode.com/problems/interval-list-intersections/) (medium). Two sorted lists.
- [My Calendar I](/problems/my-calendar-i) (medium). Refuse on overlap instead of merging.
- [Range Module](https://leetcode.com/problems/range-module/) (hard). Insert and remove, many times.
