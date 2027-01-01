## The problem

Design a cache that holds at most `capacity` entries. When it is full and a new entry arrives, it throws away the entry that has **not been used for the longest time**. This is called LRU, "least recently used".

Create a class `LRUCache` with:

- `LRUCache(capacity)` creates an empty cache with this size.
- `get(key)` returns the value for the key, or `-1` if the key is not in the cache. Reading a key counts as using it.
- `put(key, value)` changes the value if the key exists, or adds a new entry. Both count as using the key. If there are now more entries than the capacity, remove the least recently used one.

Both functions must run in O(1) time on average.

## Examples

### Example 1

[[example 1]]

After get(1), key 2 is the one used longest ago. So put(3, 3) removes key 2, and get(2) gives -1. put(4, 4) then removes key 1.

### Example 2

[[example 2]]

put(1, 9) changes the value of key 1 and makes it the newest. Reading both keys shows 9 and 2.

## Limits

- 1 ≤ capacity ≤ 3000
- 0 ≤ key ≤ 10,000
- at most 200,000 calls

[[try-first]]

## Understand it first

Think of a pile of papers on a desk. Each time you use a paper, you put it back on **top**. The papers you never touch sink to the bottom. If the pile gets too high, throw away the lowest one. So you need three quick actions: find a paper by name, move it to the top, and remove the lowest.

## The limit that decides

200,000 calls: searching the oldest entry each time is too slow.

## Start simple: brute force

[[cost O(n) | O(n)]]

Keep a list of [key, value] pairs in the order of use. Finding a key, moving it and removing the oldest each go through the list: O(n) per operation.

```js
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = []; // [key, value], oldest use first
  }
  get(key) {
    const at = this.items.findIndex(x => x[0] === key);
    if (at < 0) return -1;
    const [item] = this.items.splice(at, 1);
    this.items.push(item);
    return item[1];
  }
  put(key, value) {
    if (this.get(key) !== -1) this.items.pop(); // get() moved it to the end
    else if (this.items.length === this.capacity) this.items.shift();
    this.items.push([key, value]);
  }
}
```

```py
class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = []  # [key, value], oldest first

    def get(self, key):
        for i, (k, value) in enumerate(self.items):
            if k == key:
                self.items.append(self.items.pop(i))
                return value
        return -1

    def put(self, key, value):
        self.items = [item for item in self.items if item[0] != key]
        if len(self.items) == self.capacity:
            self.items.pop(0)
        self.items.append([key, value])
```

```cpp
class LRUCache {
    int capacity;
    vector<pair<int, int>> items; // key, value, oldest first

public:
    LRUCache(int capacity) : capacity(capacity) {}

    int get(int key) {
        for (int i = 0; i < items.size(); i++)
            if (items[i].first == key) {
                auto item = items[i];
                items.erase(items.begin() + i);
                items.push_back(item);
                return item.second;
            }
        return -1;
    }

    void put(int key, int value) {
        for (int i = 0; i < items.size(); i++)
            if (items[i].first == key) {
                items.erase(items.begin() + i);
                break;
            }
        if (items.size() == capacity) items.erase(items.begin());
        items.push_back({key, value});
    }
};
```

## A better way

[[cost O(1) | O(n)]]

Some languages have a map that remembers the order of insertion, such as `Map` in JavaScript or `OrderedDict` in Python. Delete a key and insert it again to make it the newest. The first key is the oldest. It is short and really O(1), but an interviewer will ask how you would build it yourself.

```js
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map(); // oldest use first
  }
  get(key) {
    if (!this.map.has(key)) return -1;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }
  put(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);
  }
}
```

```py
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = OrderedDict()  # oldest first

    def get(self, key):
        if key not in self.items:
            return -1
        self.items.move_to_end(key)
        return self.items[key]

    def put(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)
```

```cpp
class LRUCache {
    int capacity;
    list<pair<int, int>> items; // key, value, oldest first
    unordered_map<int, list<pair<int, int>>::iterator> where;

public:
    LRUCache(int capacity) : capacity(capacity) {}

    int get(int key) {
        if (!where.count(key)) return -1;
        items.splice(items.end(), items, where[key]); // move it to the end
        return where[key]->second;
    }

    void put(int key, int value) {
        if (where.count(key)) {
            items.erase(where[key]);
        } else if (items.size() == capacity) {
            where.erase(items.front().first);
            items.pop_front();
        }
        items.push_back({key, value});
        where[key] = prev(items.end());
    }
};
```

## The best way: the key idea

[[cost O(1) | O(n)]]

Combine two structures, because neither can do it alone. A **hash map** finds a key in one step, but knows no order. A **doubly linked list** keeps the order and can take out a node in one step, if you already have that node. So let the map store, for each key, its **node in the list**. The front of the list is the newest entry, and the end is the oldest.

## The solution, step by step

1. Create the list with two fake nodes, head and tail, so that there are no special cases at the ends.
1. remove(node): connect its left and right neighbours with each other.
1. addFront(node): insert it directly after head.
1. get: find the node in the map. If it is missing, return -1. Otherwise remove it, add it to the front, and return its value.
1. put: if the key exists, remove its old node. Create a new node, store it in the map and add it to the front.
1. If there are now too many entries, the node before tail is the oldest. Remove it from the list and from the map.

## The full code

```js
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.nodes = new Map(); // key -> node
    this.head = {}; // most recent side
    this.tail = {}; // oldest side
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }
  remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }
  addFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }
  get(key) {
    const node = this.nodes.get(key);
    if (!node) return -1;
    this.remove(node);
    this.addFront(node);
    return node.value;
  }
  put(key, value) {
    if (this.nodes.has(key)) this.remove(this.nodes.get(key));
    const node = { key, value };
    this.nodes.set(key, node);
    this.addFront(node);
    if (this.nodes.size > this.capacity) {
      const oldest = this.tail.prev;
      this.remove(oldest);
      this.nodes.delete(oldest.key);
    }
  }
}
```

```py
class Entry:
    def __init__(self, key=0, value=0):
        self.key, self.value = key, value
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.nodes = {}  # key -> node
        self.head, self.tail = Entry(), Entry()  # most recent side, oldest side
        self.head.next, self.tail.prev = self.tail, self.head

    def _remove(self, node):
        node.prev.next, node.next.prev = node.next, node.prev

    def _add_front(self, node):
        node.prev, node.next = self.head, self.head.next
        self.head.next.prev = node
        self.head.next = node

    def get(self, key):
        if key not in self.nodes:
            return -1
        node = self.nodes[key]
        self._remove(node)
        self._add_front(node)
        return node.value

    def put(self, key, value):
        if key in self.nodes:
            self._remove(self.nodes[key])
        node = self.nodes[key] = Entry(key, value)
        self._add_front(node)
        if len(self.nodes) > self.capacity:
            oldest = self.tail.prev
            self._remove(oldest)
            del self.nodes[oldest.key]
```

```cpp
class LRUCache {
    int capacity;
    list<pair<int, int>> items; // key, value; most recent first
    unordered_map<int, list<pair<int, int>>::iterator> where;
public:
    LRUCache(int capacity) : capacity(capacity) {}
    int get(int key) {
        auto it = where.find(key);
        if (it == where.end()) return -1;
        items.splice(items.begin(), items, it->second); // move to front
        return it->second->second;
    }
    void put(int key, int value) {
        if (get(key) != -1) { // get() already moved it to the front
            items.front().second = value;
            return;
        }
        if ((int)items.size() == capacity) {
            where.erase(items.back().first);
            items.pop_back();
        }
        items.push_front({key, value});
        where[key] = items.begin();
    }
};
```

## Walk through an example

Capacity 2. The list is shown from newest to oldest.
1. put(1, 1): [1]. put(2, 2): [2, 1].
1. get(1): returns 1. The list becomes [1, 2].
1. put(3, 3): [3, 1, 2] is too long. The oldest is 2, so remove it: [3, 1].
1. get(2): not in the map, so -1.
1. put(4, 4): [4, 3, 1], remove 1: [4, 3].

## Why it works, and what it costs

Each operation makes one map access and changes a fixed number of pointers: O(1). The memory is O(capacity). The list must be **doubly** linked: to take out a node, you need its left neighbour without searching for it.

## What stays true at every step

Map and list always contain the same keys. The list is ordered by last use, the newest at the front. So the one to be removed is always directly before the tail, and nobody has to search.

## Common mistakes

- Not storing the key in the node. When you remove the oldest node, you must also delete its key from the map.
- Forgetting that `get` changes the order too.
- Removing the node from the list but not from the map, or the other way round.

## An input that breaks a tempting shortcut

Size 2: `put(1,1)`, `put(2,2)`, `put(1,10)`, `put(3,3)`, `get(1)`. Writing also counts as **use**. Whoever only changes the value and does not move the key throws 1 away. The right answer is **10**.

## What the interviewer asks next

- **Several threads?** One lock for all, or divide the cache into parts by key. Reading also changes the order, so it needs the lock.
- **Each entry also has an end time?** Check it when reading, and remove old ones from time to time.

## Remember this

Map to find, linked list to order. Together they give O(1) for both.

## Similar problems to practise

- [LFU Cache](/problems/lfu-cache) (hard). One such list for each use count.
- [Design HashMap](/problems/design-hashmap) (easy). Build the map itself, using buckets.
- [All O`one Data Structure](https://leetcode.com/problems/all-oone-data-structure/) (hard). Linked list of counts, each holding a set of keys.
- [Design Browser History](https://leetcode.com/problems/design-browser-history/) (medium). A list or array with a current position.
- [Design In-Memory File System](https://leetcode.com/problems/design-in-memory-file-system/) (hard). A tree of maps.
