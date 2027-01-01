## The problem

Design a cache with a fixed `capacity`. When it is full, it removes the entry that has been used **the smallest number of times**. This is called LFU, "least frequently used". If several entries have the same smallest number of uses, remove the one among them that was used longest ago.

Create a class `LFUCache` with:

- `LFUCache(capacity)` creates the empty cache.
- `get(key)` returns the value, or `-1` if the key is not there. It counts as a use.
- `put(key, value)` changes the value of an existing key, which counts as a use, or adds a new key with one use. If the cache is full before a new key is added, first remove an entry by the rule above.

Both functions must run in O(1) time on average.

## Examples

### Example 1

[[example 1]]

After get(1), key 1 has two uses and key 2 has one. So put(3, 3) removes key 2. Later, keys 1 and 3 have two uses each, but key 1 was used longer ago, so put(4, 4) removes key 1.

### Example 2

[[example 2]]

Keys 1 and 2 both have one use. Key 1 is older, so it is removed for key 3.

## Limits

- 1 ≤ capacity ≤ 10,000
- at most 200,000 calls

[[try-first]]

## Understand it first

Sort the entries into drawers. Drawer 1 holds all the keys used once, drawer 2 those used twice, and so on. Within a drawer, the keys lie in the order of their last use. When a key is used, it moves to the next drawer. When you need space, open the lowest drawer that is not empty and take its oldest key.

## The limit that decides

get and put in O(1), so a heap is too slow.

## Start simple: brute force

[[cost O(n) | O(n)]]

Store for each key the number of uses and the time of the last use. When the cache is full, look at all the keys to find the one to remove: O(n).

```js
class LFUCache {
  constructor(capacity) { this.capacity = capacity; this.items = new Map(); this.time = 0; }
  get(key) {
    const x = this.items.get(key);
    if (!x) return -1;
    x.count++;
    x.time = this.time++;
    return x.value;
  }
  put(key, value) {
    if (this.items.has(key)) {
      this.get(key);
      this.items.get(key).value = value;
      return;
    }
    if (this.items.size === this.capacity) {
      const [oldest] = [...this.items].sort((a, b) => a[1].count - b[1].count || a[1].time - b[1].time)[0];
      this.items.delete(oldest);
    }
    this.items.set(key, { value, count: 1, time: this.time++ });
  }
}
```

## A better way

[[cost O(log n) | O(n)]]

Use a heap ordered by the number of uses and then by time. Entries in the heap become out of date when a key is used, so skip them when you take them out. This costs O(log n) per operation.

```js
class LFUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = new Map();
    this.time = 0;
    this.heap = new Heap((a, b) => a.count - b.count || a.time - b.time);
  }
  touch(key, value, count) {
    const time = this.time++;
    this.items.set(key, { value, count, time });
    this.heap.push({ key, count, time });
  }
  get(key) {
    const x = this.items.get(key);
    if (!x) return -1;
    this.touch(key, x.value, x.count + 1);
    return x.value;
  }
  put(key, value) {
    const x = this.items.get(key);
    if (!x && this.items.size === this.capacity) {
      while (this.items.get(this.heap.peek().key)?.time !== this.heap.peek().time) this.heap.pop();
      this.items.delete(this.heap.pop().key);
    }
    this.touch(key, value, x ? x.count + 1 : 1);
  }
}
```

## The best way: the key idea

[[cost O(1) | O(n)]]

Use two maps. `items` leads from the key to its value and its number of uses. `groups` leads from a number of uses to an ordered set of keys, the drawer. One variable, `lowest`, remembers the lowest drawer that is not empty. You never have to search for it, because it changes in only two ways, as described below.

## The solution, step by step

1. use(key): take the key out of its group. If this was the lowest group and it is now empty, raise lowest by one. Raise the count of the key, and append it to the next group.
1. get: if the key is missing, return -1. Otherwise call use and return the value.
1. put with an existing key: change the value and call use.
1. put with a new key: if the cache is full, remove the first key of the group `lowest`, from the group and from items.
1. Then store the new key with the count 1 in group 1, and set lowest = 1.

## The full code

```js
class LFUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = new Map();  // key -> { value, count }
    this.groups = new Map(); // count -> Set of keys, oldest use first
    this.lowest = 0;
  }
  group(count) {
    if (!this.groups.has(count)) this.groups.set(count, new Set());
    return this.groups.get(count);
  }
  use(key, item) { // move the key to the next group
    this.group(item.count).delete(key);
    if (item.count === this.lowest && !this.group(item.count).size) this.lowest++;
    item.count++;
    this.group(item.count).add(key);
  }
  get(key) {
    const item = this.items.get(key);
    if (!item) return -1;
    this.use(key, item);
    return item.value;
  }
  put(key, value) {
    const item = this.items.get(key);
    if (item) {
      item.value = value;
      this.use(key, item);
      return;
    }
    if (this.items.size === this.capacity) {
      const oldest = this.group(this.lowest).values().next().value;
      this.group(this.lowest).delete(oldest);
      this.items.delete(oldest);
    }
    this.items.set(key, { value, count: 1 });
    this.group(1).add(key);
    this.lowest = 1;
  }
}
```

```py
from collections import OrderedDict, defaultdict

class LFUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.count = {}  # key -> times used
        self.groups = defaultdict(OrderedDict)  # count -> {key: value}, oldest use first
        self.lowest = 0

    def _use(self, key, value):  # move the key to the next group
        c = self.count[key]
        del self.groups[c][key]
        if c == self.lowest and not self.groups[c]:
            self.lowest += 1
        self.count[key] = c + 1
        self.groups[c + 1][key] = value

    def get(self, key):
        if key not in self.count:
            return -1
        value = self.groups[self.count[key]][key]
        self._use(key, value)
        return value

    def put(self, key, value):
        if key in self.count:
            self._use(key, value)
            return
        if len(self.count) == self.capacity:
            oldest, _ = self.groups[self.lowest].popitem(last=False)
            del self.count[oldest]
        self.count[key] = 1
        self.groups[1][key] = value
        self.lowest = 1
```

```cpp
class LFUCache {
    struct Item { int value, count; list<int>::iterator at; };
    int capacity, lowest = 0;
    unordered_map<int, Item> items;
    unordered_map<int, list<int>> groups; // count -> keys, oldest use first
    void use(int key) { // move the key to the next group
        Item& item = items[key];
        groups[item.count].erase(item.at);
        if (item.count == lowest && groups[item.count].empty()) lowest++;
        item.count++;
        groups[item.count].push_back(key);
        item.at = prev(groups[item.count].end());
    }
public:
    LFUCache(int capacity) : capacity(capacity) {}
    int get(int key) {
        if (!items.count(key)) return -1;
        use(key);
        return items[key].value;
    }
    void put(int key, int value) {
        if (items.count(key)) {
            items[key].value = value;
            use(key);
            return;
        }
        if ((int)items.size() == capacity) {
            items.erase(groups[lowest].front());
            groups[lowest].pop_front();
        }
        groups[1].push_back(key);
        items[key] = {value, 1, prev(groups[1].end())};
        lowest = 1;
    }
};
```

## Walk through an example

Capacity 2.
1. put(1), put(2): group 1 is [1, 2], lowest 1.
1. get(1): group 1 is [2], group 2 is [1], lowest 1.
1. put(3): full. The first key of group 1 is 2, so remove it. Group 1 is [3].
1. get(3): group 1 becomes empty, so lowest = 2. Group 2 is [1, 3].
1. put(4): full. The first key of group 2 is 1, so remove it. Group 1 is [4], lowest 1.

## Why it works, and what it costs

Each operation consists of a fixed number of map and set accesses: O(1). The memory is O(capacity). `lowest` is always right: when the lowest group becomes empty because of a use, that key has just moved to the next group, so lowest + 1 is not empty. And a new key always has the count 1.

## What stays true at every step

`lowest` is always the smallest count that exists. It changes only in two cases: a new key sets it to 1. If the group with the count `lowest` becomes empty through a use, it rises by exactly 1, because this very key has just moved there. So you never have to search for it.

## Common mistakes

- Forgetting to set lowest back to 1 after adding a new key.
- Removing an entry when an existing key is only changed.
- Adding the new key first and then removing. The new key could remove itself.

## An input that breaks a tempting shortcut

Capacity 2: `put(1,1)`, `put(2,2)`, `get(1)`, `put(3,3)`. Key 2 has to go, because it was used less. Now `get(3)`, `put(4,4)`. Keys 1 and 3 both have the count 2, and key 1 was used **longer ago**, so it goes. Whoever keeps the keys of a group without an order removes the wrong one here. Capacity 0 must not crash either.

## What the interviewer asks next

- **Old favourites never leave. What now?** Halve all counters from time to time.
- **Who wins in practice, LRU or LFU?** It depends on the traffic. Mixed methods such as W-TinyLFU are often best.

## Remember this

LFU = one LRU list per number of uses, plus a pointer to the lowest one.

## Similar problems to practise

- [LRU Cache](/problems/lru-cache) (medium). Only the time matters.
- [All O`one Data Structure](https://leetcode.com/problems/all-oone-data-structure/) (hard). Counts in a linked list, both ends in O(1).
- [Maximum Frequency Stack](https://leetcode.com/problems/maximum-frequency-stack/) (hard). One stack for each count.
- [Design In-Memory File System](https://leetcode.com/problems/design-in-memory-file-system/) (hard). Maps inside maps.
