## The problem

Design a store that remembers the **history** of its values. For each key it can keep several values, each with the time at which it was stored. Create a class `TimeMap` with:

- `set(key, value, timestamp)` stores the value for the key at this time.
- `get(key, timestamp)` returns the value that was valid at this time. That is the value with the **largest stored time that is not later** than `timestamp`. If there is no such value, return the empty string `""`.

The times in the calls of `set` always increase.

## Examples

### Example 1

[[example 1]]

At time 3, the value stored at time 1 is still valid, so the answer is `bar`. From time 4 on, it is `bar2`.

### Example 2

[[example 2]]

`a` was stored at time 5. At time 4 there was no value yet. `b` was never stored.

## Limits

- 1 ≤ timestamp ≤ 10^7
- at most 200,000 calls

[[try-first]]

## Understand it first

It works like the price list of a shop. The price changes now and then. If you ask "what did it cost on 3 May?", you look for the last change on or before 3 May. Each key has its own list of changes, and this list is automatically sorted by time, because new entries always come later.

## The limit that decides

The times of each key only rise. So each list is already sorted.

## Start simple: brute force

[[cost O(n) get | O(n)]]

Keep all entries of all keys in one long list, and search through it at each `get`: O(n).

```js
class TimeMap {
  constructor() { this.log = []; }
  set(key, value, timestamp) { this.log.push([key, value, timestamp]); }
  get(key, timestamp) {
    let best = '';
    for (const [k, v, t] of this.log) if (k === key && t <= timestamp) best = v;
    return best;
  }
}
```

## A better way

[[cost O(m) get | O(n)]]

Use a map from the key to its own list of [time, value]. For `get`, walk through this list from the end until you find a time that is not later. It is quick for recent times and slow for old ones: O(m) for m entries of this key.

```js
class TimeMap {
  constructor() { this.history = new Map(); }
  set(key, value, timestamp) {
    if (!this.history.has(key)) this.history.set(key, []);
    this.history.get(key).push([timestamp, value]);
  }
  get(key, timestamp) {
    const list = this.history.get(key) || [];
    for (let i = list.length - 1; i >= 0; i--) if (list[i][0] <= timestamp) return list[i][1];
    return '';
  }
}
```

## The best way: the key idea

[[cost O(log m) get | O(n)]]

The list of each key is **sorted by time**, so use binary search. Look for the first entry whose time is larger than the requested time. The entry just before it is the answer. If there is no entry before it, return the empty string.

## The solution, step by step

1. set: append [timestamp, value] to the list of the key.
1. get: take the list of the key, or an empty list.
1. Search with lo = 0 and hi = length of the list for the first time > timestamp.
1. If lo is 0, there is no earlier value: return "". Otherwise return the value at lo - 1.

## The full code

```js
class TimeMap {
  constructor() {
    this.history = new Map(); // key -> [[time, value], ...]
  }
  set(key, value, timestamp) {
    if (!this.history.has(key)) this.history.set(key, []);
    this.history.get(key).push([timestamp, value]);
  }
  get(key, timestamp) {
    const list = this.history.get(key) || [];
    let lo = 0, hi = list.length; // find the first time > timestamp
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (list[mid][0] <= timestamp) lo = mid + 1;
      else hi = mid;
    }
    return lo ? list[lo - 1][1] : '';
  }
}
```

```py
from bisect import bisect_right
from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.times = defaultdict(list)
        self.values = defaultdict(list)

    def set(self, key, value, timestamp):
        self.times[key].append(timestamp)
        self.values[key].append(value)

    def get(self, key, timestamp):
        i = bisect_right(self.times[key], timestamp)  # first time > timestamp
        return self.values[key][i - 1] if i else ''
```

```cpp
class TimeMap {
    unordered_map<string, vector<pair<int, string>>> history;
public:
    void set(string key, string value, int timestamp) {
        history[key].push_back({timestamp, value});
    }
    string get(string key, int timestamp) {
        auto& list = history[key];
        int lo = 0, hi = list.size(); // find the first time > timestamp
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (list[mid].first <= timestamp) lo = mid + 1;
            else hi = mid;
        }
        return lo ? list[lo - 1].second : "";
    }
};
```

## Walk through an example

The key `foo` has the entries [1, bar], [4, bar2], [9, bar3]. Ask for time 7.
1. lo 0, hi 3, mid 1: time 4 ≤ 7, so lo = 2.
1. lo 2, hi 3, mid 2: time 9 > 7, so hi = 2.
1. The first later entry is at index 2. The one before is index 1: `bar2`.

## Why it works, and what it costs

`set` takes O(1), and `get` takes O(log m) for m entries of this key. The memory is O(n) for all entries.

## What stays true at every step

The list for each key is sorted by time, because the times only rise. The search looks for the last entry whose time is not larger than the one asked for.

## Common mistakes

- Searching for an exact time only. Usually the requested time lies between two entries.
- Forgetting the case in which all entries are later. Then the result is empty.

## An input that breaks a tempting shortcut

`set("a", "x", 5)`, `get("a", 3)`. There is nothing yet at time 3. If the search always returns the nearest place, you get "x", a value from the **future**. The right answer is **""**.

## What the interviewer asks next

- **The times can come in any order?** Insert with binary search, or use an ordered map.
- **Old values should disappear?** Cut off the front of each list when writing.

## Remember this

"The latest value not after t" = binary search for the first one after t, then one step back.

## Similar problems to practise

- [Snapshot Array](https://leetcode.com/problems/snapshot-array/) (medium). One history per index, same search.
- [Online Election](https://leetcode.com/problems/online-election/) (medium). Work out the leader at each time, then search.
- [Design Hit Counter](https://leetcode.com/problems/design-hit-counter/) (medium). Queue of recent times instead of a search.
- [Logger Rate Limiter](https://leetcode.com/problems/logger-rate-limiter/) (easy). Only the most recent time matters.
- [Range Module](https://leetcode.com/problems/range-module/) (hard). Ordered map of intervals.
