## The problem

Create a calendar that refuses double bookings. Write a class `MyCalendar` with a constructor and one function:

- `book(start, end)` tries to add an event. The event covers the time from `start` up to, **but not including**, `end`. If it does not overlap any event that has already been stored, store it and return `true`. Otherwise do not store it and return `false`.

Two events overlap if there is some moment that belongs to both. Because the end is not included, an event from 10 to 20 and one from 20 to 30 do not overlap.

## Examples

### Example 1

[[example 1]]

[10, 20) is accepted. [15, 25) overlaps it and is refused. [20, 30) starts when the first ends, so it is accepted. [5, 10) ends when the first starts, so it is accepted.

### Example 2

[[example 2]]

[5, 40) would cover the existing event completely, so it is refused.

## Limits

- 0 ≤ start < end ≤ 10^9
- at most 1000 calls

[[try-first]]

## Understand it first

Events that are already stored never overlap each other. So if they are kept in order of time, a new event has its place between two neighbours. It can only collide with **the one just before it or the one just after it**.

## The limit that decides

At most 1,000 calls: even comparing with all events would pass.

## Start simple: brute force

[[cost O(n) | O(n)]]

Compare the new event with all stored events. Two events [s1, e1) and [s2, e2) overlap exactly when s1 < e2 and s2 < e1. Each booking costs O(n). For 1,000 calls this is fast enough, and it is a good first answer.

```js
class MyCalendar {
  constructor() { this.booked = []; }
  book(start, end) {
    if (this.booked.some(([a, b]) => start < b && a < end)) return false;
    this.booked.push([start, end]);
    return true;
  }
}
```

## The best way: the key idea

[[cost O(log n) to find | O(n)]]

Keep the events sorted by start. Find the place for the new event with binary search. Then check only two neighbours: the event before it must end at or before the new start, and the event after it must start at or after the new end.

## The solution, step by step

1. Search for the first stored event that starts at or after `start`. This is position lo.
1. If there is an event at lo - 1 and it ends after `start`, return false.
1. If there is an event at lo and it starts before `end`, return false.
1. Insert the new event at position lo and return true.

## The full code

```js
class MyCalendar {
  constructor() {
    this.booked = []; // [start, end], sorted by start
  }
  book(start, end) {
    let lo = 0, hi = this.booked.length; // first booking that starts at or after `start`
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.booked[mid][0] < start) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0 && this.booked[lo - 1][1] > start) return false;
    if (lo < this.booked.length && this.booked[lo][0] < end) return false;
    this.booked.splice(lo, 0, [start, end]);
    return true;
  }
}
```

```py
from bisect import bisect_left

class MyCalendar:
    def __init__(self):
        self.booked = []  # (start, end), sorted by start

    def book(self, start, end):
        i = bisect_left(self.booked, (start, end))
        if i > 0 and self.booked[i - 1][1] > start:
            return False
        if i < len(self.booked) and self.booked[i][0] < end:
            return False
        self.booked.insert(i, (start, end))
        return True
```

```cpp
class MyCalendar {
    map<int, int> booked; // start -> end, always sorted
public:
    bool book(int start, int end) {
        auto after = booked.lower_bound(start); // first booking at or after start
        if (after != booked.end() && after->first < end) return false;
        if (after != booked.begin() && prev(after)->second > start) return false;
        booked[start] = end;
        return true;
    }
};
```

## Walk through an example

Stored: [10, 20) and [30, 40). Try book(18, 25) and then book(20, 30).
1. book(18, 25): the place is between the two. The event before ends at 20, which is after 18. Refused.
1. book(20, 30): the place is again between them. The event before ends at 20, not after 20. The next one starts at 30, not before 30. Accepted.
1. The calendar is now [10, 20), [20, 30), [30, 40).

## Why it works, and what it costs

The search takes O(log n). Inserting into an array moves the later events, up to O(n) small steps. A balanced tree, such as `map` in C++, also inserts in O(log n). The memory is O(n).

## What stays true at every step

The accepted bookings are sorted and do not overlap. So their ends are sorted as well. A new one can only touch its direct neighbours: whoever begins even earlier has also ended even earlier.

## Common mistakes

- Treating the end as part of the event. The comparisons must be strict.
- Checking only the event before. The new event may also run into the next one.

## An input that breaks a tempting shortcut

`book(10, 20)`, `book(5, 30)`. The new one begins **and** ends outside, but contains the old one. If you only check whether the start or the end lies in an old booking, you accept it. The right answer is **false**. Safe: `start < end2` and `start2 < end`.

## What the interviewer asks next

- **Two events may overlap, but not three?** Keep the overlaps in a second list. See “My Calendar II”.
- **In a database?** A constraint that forbids overlapping ranges, so that two requests cannot slip through together.

## Remember this

In a sorted list without overlaps, a new interval can only collide with its two neighbours.

## Similar problems to practise

- [My Calendar II](https://leetcode.com/problems/my-calendar-ii/) (medium). Double booking is allowed, triple is not.
- [My Calendar III](/problems/my-calendar-iii) (hard). Count the most bookings at once.
- [Exam Room](https://leetcode.com/problems/exam-room/) (medium). Keep the free gaps sorted.
- [Contains Duplicate III](https://leetcode.com/problems/contains-duplicate-iii/) (hard). Nearest value in a sorted window.
