## The problem

Write a counter that answers: "How many visits were there in the last few seconds?"

The class `HitCounter(window)` has two functions:

- `hit(now)` records one visit at the second `now`. Several visits can have the same time.
- `count(now)` returns the number of visits in the last `window` seconds. This means all visits with a time **larger than** now - window.

The time never goes backwards.

## Examples

### Example 1

[[example 1]]

At the time 5, the visits at 1 and 2 count. At the time 6, the visit at 1 is exactly 5 seconds old and does not count any more.

### Example 2

[[example 2]]

Three visits in the same second count as three.

## Limits

- 1 ≤ window ≤ 100000
- up to 100000 calls

[[try-first]]

## Understand it first

Imagine a queue of people. New visits join at the back, old ones leave at the front. Since the time never goes backwards, the queue is always sorted by time. So you never need to search: everything that is too old is at the front.

## The limit that decides

100,000 calls: old entries must go, or memory grows for ever.

## Start simple: brute force

[[cost O(n) per count | O(n)]]

Store all times and count the recent ones with each question: O(n) each time.

## A better way

[[cost O(1) amortized | O(hits)]]

A queue with one entry for each visit. Before you answer, remove the old ones from the front. Its length is the answer. With a million visits per second, however, it has a million entries per second.

## The best way: the key idea

[[cost O(1) amortized | O(window)]]

Combine all visits of the same second in **one** entry: [second, number]. Then the queue has at most `window` entries, no matter how many visits there are. In addition, keep a running total. It rises with each visit, and falls when an old entry is removed. So `count` only has to read one number.

## The solution, step by step

1. clean(now): while the entry at the front has a time <= now - window, subtract its number from the total and remove it.
1. hit: clean up. If the last entry has the same second, raise its number. Otherwise append [now, 1]. Raise the total.
1. count: clean up and return the total.

## The full code

```js
class HitCounter {
  constructor(window) {
    this.window = window;
    this.queue = []; // [second, hits]
    this.head = 0;
    this.total = 0;
  }
  clean(now) {
    while (this.head < this.queue.length && this.queue[this.head][0] <= now - this.window)
      this.total -= this.queue[this.head++][1];
    if (this.head > 1000) this.queue = this.queue.slice(this.head), (this.head = 0);
  }
  hit(now) {
    this.clean(now);
    const last = this.queue[this.queue.length - 1];
    if (this.head < this.queue.length && last[0] === now) last[1]++;
    else this.queue.push([now, 1]);
    this.total++;
  }
  count(now) {
    this.clean(now);
    return this.total;
  }
}
```

```py
from collections import deque

class HitCounter:
    def __init__(self, window):
        self.window, self.queue, self.total = window, deque(), 0    # [second, hits]

    def clean(self, now):
        while self.queue and self.queue[0][0] <= now - self.window:
            self.total -= self.queue.popleft()[1]

    def hit(self, now):
        self.clean(now)
        if self.queue and self.queue[-1][0] == now:
            self.queue[-1][1] += 1
        else:
            self.queue.append([now, 1])
        self.total += 1

    def count(self, now):
        self.clean(now)
        return self.total
```

```cpp
class HitCounter {
    int window, total = 0;
    deque<pair<int, int>> hits;                 // second, hits

    void clean(int now) {
        while (!hits.empty() && hits.front().first <= now - window) {
            total -= hits.front().second;
            hits.pop_front();
        }
    }

public:
    HitCounter(int window) : window(window) {}

    void hit(int now) {
        clean(now);
        if (!hits.empty() && hits.back().first == now) hits.back().second++;
        else hits.push_back({now, 1});
        total++;
    }
    int count(int now) {
        clean(now);
        return total;
    }
};
```

## Walk through an example

Take window 5, hits at 1, 1 and 2.
1. The queue is [1, 2], [2, 1], and the total is 3.
1. count(5): the limit is 0, so nothing is removed. The answer is 3.
1. count(6): the limit is 1. The entry [1, 2] is removed. The answer is 1.

## Why it works, and what it costs

Each entry is added once and removed once, so each call costs O(1) on average. Memory: O(window).

## What stays true at every step

The queue holds only the hits within the window, one entry per second. The total is always the sum of its entries, because it is changed with every addition and removal.

## Common mistakes

- The limit itself: a visit that is exactly `window` seconds old does not count.
- Removing the front of an array with shift(), which can cost O(n). The code moves a pointer and tidies up from time to time.

## An input that breaks a tempting shortcut

Window 5: `hit(1)`, `count(5)`, `count(6)`. At 5, the hit still counts, at 6 no longer. The window has exactly 5 seconds: 2, 3, 4, 5, 6. With `<` and `<=` mixed up, it has 6. The right last answer is **0**.

## What the interviewer asks next

- **Millions of hits per second?** One counter for each second in place of one entry for each hit.
- **Several servers?** Add up the counters of all. The result is a moment old.

## Remember this

Sorted by time means: old things leave at the front, and a running total saves the counting.
