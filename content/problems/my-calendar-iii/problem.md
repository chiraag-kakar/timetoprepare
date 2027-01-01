## The problem

`book(start, end)` adds an event that runs from `start` up to, but not including, `end`. It always works. After each call return the largest number of events that run at the same time.

## Examples

### Example 1

[[example 1]]

At the end, three events run between 10 and 15.

### Example 2

[[example 2]]

The first ends exactly when the second begins. They do not overlap.

## Limits

- 0 ≤ start < end ≤ 10⁹
- At most 400 calls

[[try-first]]

## Understand it first

The number of running events changes only when something begins or ends. So write down only the changes: +1 at a start, -1 at an end. Going through them in the order of time gives the number at each moment.

## The limit that decides

Only 400 calls, so O(n) per call is fine. The times go up to 10⁹, so an array over time is not possible.

## Start simple: brute force

[[cost O(n²) per call | O(n)]]

The maximum always begins at some start. So count at each start how many events contain it.

```py
class MyCalendarThree:
    def __init__(self):
        self.events = []

    def book(self, start, end):
        self.events.append((start, end))
        return max(sum(a <= s < b for a, b in self.events) for s, _ in self.events)
```

## The best way: the key idea

[[cost O(n) per call | O(n)]]

Keep the changes in an ordered map from time to change. A booking changes two entries. Then sweep over all entries and keep the largest sum.

## The solution, step by step

1. Add 1 at `start` and -1 at `end`.
1. Go through the times in order and add up the changes.
1. Return the largest sum.

## The full code

```js
class MyCalendarThree {
  constructor() {
    this.changes = []; // [time, change], sorted by time
  }
  add(time, change) {
    let low = 0, high = this.changes.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (this.changes[mid][0] < time) low = mid + 1;
      else high = mid;
    }
    if (this.changes[low]?.[0] === time) this.changes[low][1] += change;
    else this.changes.splice(low, 0, [time, change]);
  }
  book(start, end) {
    this.add(start, 1);
    this.add(end, -1);
    let now = 0, most = 0;
    for (const [, change] of this.changes) most = Math.max(most, now += change);
    return most;
  }
}
```

```py
from bisect import insort


class MyCalendarThree:
    def __init__(self):
        self.change = {}
        self.times = []

    def add(self, time, step):
        if time not in self.change:
            insort(self.times, time)
            self.change[time] = 0
        self.change[time] += step

    def book(self, start, end):
        self.add(start, 1)
        self.add(end, -1)
        now = most = 0
        for t in self.times:
            now += self.change[t]
            most = max(most, now)
        return most
```

```cpp
class MyCalendarThree {
    map<int, int> change;
public:
    int book(int start, int end) {
        change[start]++;
        change[end]--;
        int now = 0, most = 0;
        for (auto& c : change) most = max(most, now += c.second);
        return most;
    }
};
```

## Walk through an example

Book [10, 20), then [10, 40), then [5, 15).
1. Changes: +1 at 5, +2 at 10, -1 at 15, -1 at 20, -1 at 40.
1. Sums: 1, 3, 2, 1, 0. The largest is 3.

## Why it works, and what it costs

n bookings have at most 2n times. Each call walks over them once.

## What stays true at every step

The sum of all changes up to a time t is the number of events that run at t.

## Common mistakes

- Counting an end and a start at the same time as an overlap.
- Sorting everything again at each call.
- Keeping only the last maximum and adding 1. The new event may be somewhere else.

## An input that breaks a tempting shortcut

`[1, 5)` and `[5, 9)`. If starts are counted before ends at the time 5, you get 2. The right answer is **1**.

## What the interviewer asks next

- **A million bookings?** A segment tree over the times, with “add to a range” and “largest value”: O(log n) per call.
- **Who needs this?** Anyone who has to know the peak: meeting rooms, licences, database connections.

## Remember this

Only starts and ends matter: +1, -1, add up.

## Similar problems to practise

- [My Calendar I](/problems/my-calendar-i) (medium). No overlap is allowed.
- [My Calendar II](https://leetcode.com/problems/my-calendar-ii/) (medium). Two at the same time are allowed.
- [Meeting Rooms II](/problems/meeting-rooms-ii) (medium). All events are known at the start.
