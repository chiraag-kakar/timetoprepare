## The problem

You are given a list of meetings `intervals`. Each meeting is `[start, end]`, with the time at which it starts and ends.

Return `true` if one person can take part in **all** the meetings, which means that no two meetings overlap. Otherwise return `false`. If one meeting ends at exactly the same time as another one starts, this is not a conflict.

## Examples

### Example 1

[[example 1]]

The meeting from 0 to 30 is still running when the one from 5 to 10 starts.

### Example 2

[[example 2]]

The meetings from 2 to 4 and from 7 to 10 do not touch each other.

## Limits

- 0 ≤ intervals.length ≤ 10,000
- 0 ≤ start < end ≤ 1,000,000

[[try-first]]

## Understand it first

In an unsorted list, any meeting could be in conflict with any other. But think of how you use a calendar: you look at the day in order. When the meetings are sorted by start, a conflict is always visible between **two neighbours**.

## The limit that decides

Only yes or no, so you may stop at the first overlap.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Compare each meeting with each other meeting. Two meetings overlap if each starts before the other one ends. This takes O(n²) comparisons.

```js
function canAttendMeetings(intervals) {
  return intervals.every((a, i) => intervals.every((b, j) => i === j || a[1] <= b[0] || b[1] <= a[0]));
}
```

## The best way: the key idea

[[cost O(n log n) | O(1)]]

Sort the meetings by their start time. Then go through them once and compare each start with the end of the meeting just before. If it starts earlier than that end, the person would have to be in two places at once.

## The solution, step by step

1. Sort the meetings by start time.
1. For each meeting from the second one on: if its start is smaller than the end of the previous one, return false.
1. If you reach the end, return true.

## The full code

```js
function canAttendMeetings(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < intervals.length; i++) if (intervals[i][0] < intervals[i - 1][1]) return false;
  return true;
}
```

```py
def canAttendMeetings(intervals):
    intervals.sort()
    return all(a[1] <= b[0] for a, b in zip(intervals, intervals[1:]))
```

```cpp
bool canAttendMeetings(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    for (int i = 1; i < (int)intervals.size(); i++)
        if (intervals[i][0] < intervals[i - 1][1]) return false;
    return true;
}
```

## Walk through an example

Take `[[0, 30], [15, 20], [5, 10]]`.
1. Sorted by start: [0, 30], [5, 10], [15, 20].
1. 5 is smaller than 30: a conflict. Return false.

## Why it works, and what it costs

The sorting takes O(n log n), and the walk O(n). Why are neighbours enough? If every meeting starts after the previous one has ended, then it also starts after all the earlier ones, because their ends come even before.

## What stays true at every step

Sorted by start, a meeting that clashes with anybody also makes two **neighbours** clash. So it is enough to compare each one with the one before it.

## Common mistakes

- Using ≤ in the comparison. A meeting that begins at 10 is no conflict with one that ends at 10.
- Sorting by end or forgetting to sort at all.

## An input that breaks a tempting shortcut

`intervals = [[1,5],[5,8]]`. One ends at 5, the other begins at 5. With `<=` in place of `<`, you report a clash. The right answer is **true**. Ask in the interview whether touching counts.

## What the interviewer asks next

- **How many rooms are needed?** Sweep over starts and ends. See “Meeting Rooms II”.
- **Which meetings overlap?** Keep the one that ends last and compare it with each new one.

## Remember this

For questions about time ranges, sort by start first. Then only neighbours matter.

## Similar problems to practise

- [Meeting Rooms II](/problems/meeting-rooms-ii) (medium). How many rooms are needed?
- [Merge Intervals](/problems/merge-intervals) (medium). Join the clashes.
- [Non-overlapping Intervals](/problems/non-overlapping-intervals) (medium). Remove as few as possible.
- [My Calendar I](/problems/my-calendar-i) (medium). Meetings arrive one at a time.
