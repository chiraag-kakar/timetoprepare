## The problem

You are given a list of meetings `intervals`. Each meeting is `[start, end]`.

Return the **smallest number of rooms** that you need to hold all the meetings. Two meetings that overlap cannot use the same room. When a meeting ends, its room is free immediately, so a meeting that starts at the same moment can use it.

## Examples

### Example 1

[[example 1]]

The long meeting occupies one room. The other two happen one after the other and share a second room.

### Example 2

[[example 2]]

The meetings do not overlap, so one room is enough.

## Limits

- 1 ≤ intervals.length ≤ 10,000
- 0 ≤ start < end ≤ 1,000,000

[[try-first]]

## Understand it first

The number of rooms is the largest number of meetings that run **at the same moment**. So the question is: walk through the day, and see when it is busiest. People enter and leave, and you only need the number, not the names.

## The limit that decides

Times up to 1,000,000: an array over time would even be possible here.

## Start simple: brute force

[[cost O(n²) | O(1)]]

The number of running meetings only grows at the moment one starts. So for each start time, count how many meetings are running at that moment. Take the highest count. This is O(n²).

```js
function minMeetingRooms(intervals) {
  let peak = 0;
  for (const [time] of intervals) {
    const active = intervals.filter(([start, end]) => start <= time && time < end).length;
    peak = Math.max(peak, active);
  }
  return peak;
}
```

```py
def minMeetingRooms(intervals):
    best = 0
    for start, _ in intervals:
        active = sum(s <= start < e for s, e in intervals)
        best = max(best, active)
    return best
```

```cpp
int minMeetingRooms(vector<vector<int>>& intervals) {
    int best = 0;
    for (auto& a : intervals) {
        int active = 0;
        for (auto& b : intervals) active += b[0] <= a[0] && a[0] < b[1];
        best = max(best, active);
    }
    return best;
}
```

## A better way

[[cost O(n log n) | O(n)]]

Sort by start and keep a min-heap with the end times of the rooms in use. A min-heap gives you the smallest value quickly, here the room that becomes free first. If this end is not later than the new start, reuse the room: remove the end. Then add the new end. The size of the heap at the end is the number of rooms. This is O(n log n) and very intuitive.

```js
function minMeetingRooms(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const ends = new Heap();
  for (const [start, end] of intervals) {
    if (ends.size && ends.peek() <= start) ends.pop();
    ends.push(end);
  }
  return ends.size;
}
```

```py
import heapq

def minMeetingRooms(intervals):
    ends = []  # when each busy room gets free
    for start, end in sorted(intervals):
        if ends and ends[0] <= start:
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)
```

```cpp
int minMeetingRooms(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    priority_queue<int, vector<int>, greater<int>> ends; // when each busy room gets free
    for (auto& meeting : intervals) {
        if (!ends.empty() && ends.top() <= meeting[0]) ends.pop();
        ends.push(meeting[1]);
    }
    return ends.size();
}
```

## The best way: the key idea

[[cost O(n log n) | O(n)]]

Look at starts and ends as two separate sorted lists. Go through the starts in order, and keep a pointer to the earliest end that has not been used. If the next meeting starts **before** this end, no room is free, so you need a new one. Otherwise a room has become free, so reuse it and move the end pointer.

## The solution, step by step

1. Make a sorted list of all starts and a sorted list of all ends.
1. Set rooms = 0 and firstEnd = 0.
1. For each start: if it is smaller than ends[firstEnd], raise rooms by one.
1. Otherwise move firstEnd one step, because one room is reused.
1. Return rooms.

## The full code

```js
function minMeetingRooms(intervals) {
  const starts = intervals.map(x => x[0]).sort((a, b) => a - b);
  const ends = intervals.map(x => x[1]).sort((a, b) => a - b);
  let rooms = 0, firstEnd = 0;
  for (const start of starts) {
    if (start < ends[firstEnd]) rooms++;
    else firstEnd++; // someone left, reuse the room
  }
  return rooms;
}
```

```py
def minMeetingRooms(intervals):
    starts = sorted(x[0] for x in intervals)
    ends = sorted(x[1] for x in intervals)
    rooms = first_end = 0
    for start in starts:
        if start < ends[first_end]:
            rooms += 1
        else:
            first_end += 1  # someone left, reuse the room
    return rooms
```

```cpp
int minMeetingRooms(vector<vector<int>>& intervals) {
    vector<int> starts, ends;
    for (auto& in : intervals) {
        starts.push_back(in[0]);
        ends.push_back(in[1]);
    }
    sort(starts.begin(), starts.end());
    sort(ends.begin(), ends.end());
    int rooms = 0, firstEnd = 0;
    for (int start : starts) {
        if (start < ends[firstEnd]) rooms++;
        else firstEnd++; // someone left, reuse the room
    }
    return rooms;
}
```

## Walk through an example

Take `[[0, 30], [5, 10], [15, 20]]`.
1. Starts: 0, 5, 15. Ends: 10, 20, 30.
1. Start 0: before 10, so a new room. rooms = 1.
1. Start 5: before 10, so a new room. rooms = 2.
1. Start 15: not before 10, so a room is free. Move the pointer to 20.
1. The answer is 2.

## Why it works, and what it costs

Sorting twice takes O(n log n) time, and the lists need O(n) memory. It may feel strange that starts and ends are no longer connected. It does not matter **which** meeting ends, only that one does, because any free room will do.

## What stays true at every step

At each start, all meetings that ended by then have given back their rooms. The number of rooms in use is "started" minus "ended". It does not matter **which** meeting ends, only when one ends. So both lists may be sorted separately.

## Common mistakes

- Treating an end and a start at the same time as a conflict. With < in the comparison, the room is reused correctly.
- Counting all overlaps of one meeting. A long meeting may overlap ten short ones that never overlap each other. Two rooms are enough then.

## An input that breaks a tempting shortcut

`intervals = [[1,10],[2,3],[5,6]]`. Whoever counts for each meeting how many others it overlaps finds two for the long one, so 3 rooms. But the two short ones never happen at the same time. The right answer is **2**.

## What the interviewer asks next

- **Which room does each meeting get?** Put the room number into the heap next to the end time.
- **When is the peak?** Remember the time at which the sum is largest.

## Remember this

Rooms needed = the most meetings running at one moment. Sort the starts and ends and count.

## Similar problems to practise

- [Meeting Rooms](/problems/meeting-rooms) (easy). Can one person attend all? Sort and check neighbours.
- [Car Pooling](/problems/car-pooling) (medium). Each interval carries a weight.
- [Meeting Rooms III](https://leetcode.com/problems/meeting-rooms-iii/) (hard). Track which room is used, with two heaps.
- [The Skyline Problem](https://leetcode.com/problems/the-skyline-problem/) (hard). Sweep with a heap of heights.
- [Number of Flowers in Full Bloom](https://leetcode.com/problems/number-of-flowers-in-full-bloom/) (hard). Binary search in the sorted starts and ends.
- [Minimum Interval to Include Each Query](https://leetcode.com/problems/minimum-interval-to-include-each-query/) (hard). Sweep over questions instead of times.
