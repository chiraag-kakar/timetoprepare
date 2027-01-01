## The problem

You are given a list `intervals`. Each interval is `[start, end]`.

Join all intervals that overlap into one, and return the list of intervals that results. The result must cover exactly the same ranges as the input, and no two intervals in it may overlap. Intervals that only touch at one point, such as [1, 4] and [4, 5], also count as overlapping and are joined.

## Examples

### Example 1

[[example 1]]

[1, 3] and [2, 6] overlap and become [1, 6]. The others have no contact.

### Example 2

[[example 2]]

Both contain the point 4, so they become [1, 5].

## Limits

- 1 ≤ intervals.length ≤ 10,000
- 0 ≤ start ≤ end ≤ 10,000

[[try-first]]

## Understand it first

Imagine marking the intervals on a ruler with a pen. Where strokes overlap, you see one longer stroke. If you draw them from left to right, ordered by start, you only have to ask one thing about each new stroke: does it begin inside the last one, or is there a gap?

## The limit that decides

At most 10,000 intervals: sorting is fine.

## Start simple: brute force

[[cost O(n³) | O(n)]]

Look for any two intervals that overlap, join them, and start again until nothing changes. It is correct, but it repeats a lot of work and can take O(n³).

```js
function merge(intervals) {
  const list = intervals.map(x => [...x]);
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < list.length && !changed; i++)
      for (let j = i + 1; j < list.length && !changed; j++)
        if (list[i][0] <= list[j][1] && list[j][0] <= list[i][1]) {
          list[i] = [Math.min(list[i][0], list[j][0]), Math.max(list[i][1], list[j][1])];
          list.splice(j, 1);
          changed = true;
        }
  }
  return list;
}
```

```py
def merge(intervals):
    items = [item[:] for item in intervals]
    changed = True
    while changed:
        changed = False
        for i in range(len(items)):
            for j in range(i + 1, len(items)):
                a, b = items[i], items[j]
                if a[0] <= b[1] and b[0] <= a[1]:
                    items[i] = [min(a[0], b[0]), max(a[1], b[1])]
                    items.pop(j)
                    changed = True
                    break
            if changed:
                break
    return sorted(items)
```

```cpp
vector<vector<int>> merge(vector<vector<int>>& intervals) {
    auto items = intervals;
    bool changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i < items.size() && !changed; i++)
            for (int j = i + 1; j < items.size() && !changed; j++) {
                auto a = items[i], b = items[j];
                if (a[0] <= b[1] && b[0] <= a[1]) {
                    items[i] = {min(a[0], b[0]), max(a[1], b[1])};
                    items.erase(items.begin() + j);
                    changed = true;
                }
            }
    }
    sort(items.begin(), items.end());
    return items;
}
```

## The best way: the key idea

[[cost O(n log n) | O(n)]]

**Sort by start.** Then keep a result list. If the next interval begins before the last one in the result ends (or exactly there), it belongs to it, so extend the last one if necessary. If it begins later, there is a gap, and it becomes a new entry.

## The solution, step by step

1. Sort the intervals by start.
1. For each interval: if the result is empty, or its start is larger than the end of the last result, append it.
1. Otherwise set the end of the last result to the larger of the two ends.

## The full code

```js
function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [start, end] of intervals) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
```

```py
def merge(intervals):
    intervals.sort()
    out = []
    for start, end in intervals:
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out
```

```cpp
vector<vector<int>> merge(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> out;
    for (auto& in : intervals) {
        if (!out.empty() && in[0] <= out.back()[1]) out.back()[1] = max(out.back()[1], in[1]);
        else out.push_back(in);
    }
    return out;
}
```

## Walk through an example

Take `[[8, 10], [1, 3], [2, 6]]`.
1. Sorted: [1, 3], [2, 6], [8, 10].
1. [1, 3]: the result is empty, so append it.
1. [2, 6]: 2 ≤ 3, so join. The end becomes the larger of 3 and 6. The result is [1, 6].
1. [8, 10]: 8 > 6, a gap, so append it. The result is [[1, 6], [8, 10]].

## Why it works, and what it costs

Sorting takes O(n log n), and the walk O(n). The result needs O(n) memory. After sorting, a new interval cannot overlap an older result without also reaching the last one, because the last one has the largest end so far.

## What stays true at every step

The finished list is sorted, and nothing in it overlaps. Only its **last** entry can touch the next interval, because all later ones begin at the same time or afterwards.

## Common mistakes

- Setting the end to the end of the new interval. If [1, 10] is followed by [2, 3], the end must stay 10. Take the larger one.
- Comparing neighbours in the input and not with the last **merged** interval.

## An input that breaks a tempting shortcut

`intervals = [[1,9],[2,3]]`. The second one lies completely **inside** the first one. If you simply take its end, [1,3] comes out. The right answer is **[[1,9]]**. Take the maximum of both ends.

## What the interviewer asks next

- **They arrive one by one?** Keep them in an ordered map and join with the neighbours.
- **How much time is covered in total?** Add up the lengths of the joined intervals.

## Remember this

Sort by start, then either extend the last interval or begin a new one.

## Similar problems to practise

- [Insert Interval](/problems/insert-interval) (medium). Already sorted, so one pass with no sort.
- [Interval List Intersections](https://leetcode.com/problems/interval-list-intersections/) (medium). Two sorted lists, two pointers, keep the overlaps.
- [Employee Free Time](https://leetcode.com/problems/employee-free-time/) (hard). Merge everyone, then report the gaps.
- [Remove Covered Intervals](https://leetcode.com/problems/remove-covered-intervals/) (medium). Sort by start, then by longest end first.
- [Summary Ranges](https://leetcode.com/problems/summary-ranges/) (easy). Build intervals from single numbers.
- [Count Days Without Meetings](https://leetcode.com/problems/count-days-without-meetings/) (medium). Merge, then add up the gaps.
