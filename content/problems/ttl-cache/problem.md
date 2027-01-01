## The problem

Write a small store in which entries **expire** after some time. TTL means "time to live".

The class `TtlCache()` has these functions. The current time `now` is always given, and it never goes backwards.

- `set(key, value, ttl, now)` stores a value. It is alive from now on until **just before** now + ttl. At the time now + ttl it is already gone. If the key exists, the new value and the new time replace the old ones.
- `get(key, now)` returns the value, or `-1` if there is no value that is alive.
- `size(now)` returns how many keys are alive.

## Examples

### Example 1

[[example 1]]

The value lives from 0 to 9. At the time 10 it is gone.

### Example 2

[[example 2]]

"a" is replaced at the time 3 and now lives until 32. "b" lives only until 19.

## Limits

- values are 0 or more
- ttl ≥ 1
- up to 10000 calls

[[try-first]]

## Understand it first

Think of a refrigerator in which each food has a date. `get` is easy: take the food and look at the date. The difficult part is `size`, because you have to know how many foods are still good, **without checking all of them**. If you had a list sorted by date, you would only need to throw away the first few.

## The limit that decides

The clock comes in from outside. So every case can be tested.

## Start simple: brute force

[[cost O(n) for size | O(n)]]

With each question, go through all entries and remove the expired ones: O(n).

## The best way: the key idea

[[cost O(log n) | O(n)]]

Use two structures. A **map** finds the value and the end time of a key quickly. A **min heap** always has the earliest end time on top. Before each answer, clean up: as long as the time on top has been reached, take it away and delete the key from the map. There is one trap: when a key is replaced, its old entry is still in the heap. So only delete a key if the end time in the map is the same as that in the heap.

## The solution, step by step

1. clean(now): while the smallest end time is <= now, remove it from the heap. If the map still has exactly this end time for the key, delete the key.
1. set: clean up, write the value and the end time into the map, and put the end time into the heap.
1. get: clean up, and return the value or -1.
1. size: clean up, and return the size of the map.

## The full code

```js
class TtlCache {
  constructor() {
    this.map = new Map(); // key -> [value, end]
    this.ends = new Heap((a, b) => a[0] - b[0]); // [end, key]
  }
  clean(now) {
    while (this.ends.size && this.ends.peek()[0] <= now) {
      const [end, key] = this.ends.pop();
      if (this.map.get(key)?.[1] === end) this.map.delete(key); // not updated since
    }
  }
  set(key, value, ttl, now) {
    this.clean(now);
    this.map.set(key, [value, now + ttl]);
    this.ends.push([now + ttl, key]);
  }
  get(key, now) {
    this.clean(now);
    return this.map.has(key) ? this.map.get(key)[0] : -1;
  }
  size(now) {
    this.clean(now);
    return this.map.size;
  }
}
```

```py
import heapq

class TtlCache:
    def __init__(self):
        self.map = {}                 # key -> (value, end)
        self.ends = []                # heap of (end, key)

    def clean(self, now):
        while self.ends and self.ends[0][0] <= now:
            end, key = heapq.heappop(self.ends)
            if key in self.map and self.map[key][1] == end:   # not updated since
                del self.map[key]

    def set(self, key, value, ttl, now):
        self.clean(now)
        self.map[key] = (value, now + ttl)
        heapq.heappush(self.ends, (now + ttl, key))

    def get(self, key, now):
        self.clean(now)
        return self.map[key][0] if key in self.map else -1

    def size(self, now):
        self.clean(now)
        return len(self.map)
```

```cpp
class TtlCache {
    unordered_map<string, pair<int, int>> values;          // key -> value, end
    priority_queue<pair<int, string>, vector<pair<int, string>>, greater<>> ends;

    void clean(int now) {
        while (!ends.empty() && ends.top().first <= now) {
            auto [end, key] = ends.top();
            ends.pop();
            auto it = values.find(key);
            if (it != values.end() && it->second.second == end) values.erase(it);
        }
    }

public:
    TtlCache() {}

    void set(string key, int value, int ttl, int now) {
        clean(now);
        values[key] = {value, now + ttl};
        ends.push({now + ttl, key});
    }
    int get(string key, int now) {
        clean(now);
        auto it = values.find(key);
        return it == values.end() ? -1 : it->second.first;
    }
    int size(int now) {
        clean(now);
        return (int)values.size();
    }
};
```

## Walk through an example

Take set(a, 1, ttl 5, now 0), then set(a, 7, ttl 30, now 3).
1. Map: a ends at 33. Heap: (5, a) and (33, a).
1. size(6): the top (5, a) has been reached. But the map says 33, so a is **not** deleted.
1. The size is 1, and get(a, 6) returns 7.

## Why it works, and what it costs

Each entry goes into the heap once and out once. So set costs O(log n), and cleaning up costs O(log n) per entry on average. Memory: O(number of set calls that have not expired).

## What stays true at every step

Before each answer, everything whose time is over is removed. So the map contains only valid entries, and its size is the answer.

## Common mistakes

- Deleting a key without comparing the end times. A renewed value would disappear too early.
- Using < in place of <=. At the time now + ttl the value is already gone.
- In real systems: many entries that end at the same second cause a sudden load. Add a small random time.

## An input that breaks a tempting shortcut

`set("a", 1, 10, 0)`, `set("a", 2, 10, 5)`, `get("a", 12)`. The heap still holds the old end, 10. If you delete the key because of it, you lose the new value, which is valid until 15. The right answer is **2**. Compare the entry with the current end first.

## What the interviewer asks next

- **Why not one timer for each entry?** A million timers are expensive. Check when reading, and clean up with a heap.
- **Many entries end at the same time?** Add some chance to the time, or the database gets all questions at once.

## Remember this

A map to find, a heap to expire, and ignore old notes in the heap.
