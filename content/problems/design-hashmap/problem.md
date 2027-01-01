## The problem

Build your own hash map, without using any hash table that your language already offers (no `Map`, `dict` or `unordered_map`).

Create a class `MyHashMap` with these operations:

- `MyHashMap()` creates an empty map.
- `put(key, value)` stores the value under the key. If the key is already present, its old value is replaced by the new one.
- `get(key)` returns the value stored under the key, or `-1` if the key is not in the map.
- `remove(key)` deletes the key and its value. If the key is not there, nothing happens.

All keys and values are non-negative integers.

## Examples

### Example 1

[[example 1]]

After storing 1 → 1 and 2 → 2, get(1) gives 1 and get(3) gives -1, because 3 was never stored. put(2, 9) replaces the old value, so get(2) gives 9. After remove(2), get(2) gives -1.

### Example 2

[[example 2]]

Keys 5 and 1005 can land in the same bucket. Both must stay separate, so removing 5 leaves 1005 in place.

## Limits

- 0 ≤ key, value ≤ 1,000,000
- at most 10,000 calls

[[try-first]]

## Understand it first

An array finds position number 7 in one step, but only if you know the number. A hash map is an array with a trick: it **calculates** the position from the key. The calculation is called a hash function. Think of a wall of mailboxes: the name on the letter tells you which box to open, so you never search the whole wall.

## The limit that decides

At most 10,000 calls, so the number of buckets matters more than the hash function.

## Start simple: brute force

[[cost O(n) | O(n)]]

Keep one list of [key, value] pairs. For every operation, walk through the list until you find the key. It works, but with 10,000 stored keys, each operation may read 10,000 pairs.

```js
class MyHashMap {
  constructor() { this.pairs = []; }
  put(key, value) {
    const hit = this.pairs.find(p => p[0] === key);
    if (hit) hit[1] = value;
    else this.pairs.push([key, value]);
  }
  get(key) { return this.pairs.find(p => p[0] === key)?.[1] ?? -1; }
  remove(key) { this.pairs = this.pairs.filter(p => p[0] !== key); }
}
```

## A better way

[[cost O(1) | O(largest key)]]

Since keys are at most 1,000,000, make an array with one slot for each possible key and store the value directly at that index. Every operation takes one step. The price is memory: a million slots are reserved even if you store only three keys. And it would not work at all for text keys or very large numbers.

```js
class MyHashMap {
  constructor() { this.slots = new Array(1000001).fill(-1); }
  put(key, value) { this.slots[key] = value; }
  get(key) { return this.slots[key]; }
  remove(key) { this.slots[key] = -1; }
}
```

## The best way: the key idea

[[cost O(1) average | O(n)]]

Use a small array, say 1,000 slots, called **buckets**. The bucket for a key is `key % 1000`, the remainder after dividing by 1000. Different keys can get the same bucket: 5 and 1005 both give 5. This is a **collision**, and it is normal. So each bucket holds a short list of pairs, and you search only inside that one short list.

## The solution, step by step

1. In the constructor, create 1,000 empty lists.
1. Write a helper that returns the right bucket for a key.
1. `put`: search the bucket for the key. If it is there, change its value. If not, add a new pair.
1. `get`: search the bucket. Return the value, or -1 if the key is missing.
1. `remove`: find the pair in the bucket and cut it out.

## The full code

```js
class MyHashMap {
  constructor() {
    this.buckets = Array.from({ length: 1000 }, () => []);
  }
  bucket(key) {
    return this.buckets[key % this.buckets.length];
  }
  put(key, value) {
    const bucket = this.bucket(key);
    const pair = bucket.find(p => p[0] === key);
    if (pair) pair[1] = value;
    else bucket.push([key, value]);
  }
  get(key) {
    const pair = this.bucket(key).find(p => p[0] === key);
    return pair ? pair[1] : -1;
  }
  remove(key) {
    const bucket = this.bucket(key);
    const at = bucket.findIndex(p => p[0] === key);
    if (at >= 0) bucket.splice(at, 1);
  }
}
```

```py
class MyHashMap:
    def __init__(self):
        self.buckets = [[] for _ in range(1000)]

    def _bucket(self, key):
        return self.buckets[key % len(self.buckets)]

    def put(self, key, value):
        bucket = self._bucket(key)
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])

    def get(self, key):
        for k, value in self._bucket(key):
            if k == key:
                return value
        return -1

    def remove(self, key):
        bucket = self._bucket(key)
        bucket[:] = [pair for pair in bucket if pair[0] != key]
```

```cpp
class MyHashMap {
    vector<list<pair<int, int>>> buckets;
    list<pair<int, int>>& bucket(int key) { return buckets[key % buckets.size()]; }
public:
    MyHashMap() : buckets(1000) {}
    void put(int key, int value) {
        for (auto& p : bucket(key))
            if (p.first == key) {
                p.second = value;
                return;
            }
        bucket(key).push_back({key, value});
    }
    int get(int key) {
        for (auto& p : bucket(key)) if (p.first == key) return p.second;
        return -1;
    }
    void remove(int key) {
        bucket(key).remove_if([&](const pair<int, int>& p) { return p.first == key; });
    }
};
```

## Walk through an example

Follow put(5, 1), put(1005, 2), get(5), remove(5), get(1005).
1. put(5, 1): 5 % 1000 = 5. Bucket 5 becomes [[5, 1]].
1. put(1005, 2): 1005 % 1000 = 5, the same bucket. Key 1005 is not there, so bucket 5 becomes [[5, 1], [1005, 2]].
1. get(5): search bucket 5, find the pair with key 5, return 1.
1. remove(5): bucket 5 becomes [[1005, 2]].
1. get(1005): search bucket 5, find it, return 2.

## Why it works, and what it costs

With n keys spread evenly over 1,000 buckets, each bucket holds about n / 1000 pairs. For 10,000 keys that is about 10, so every operation takes only a few steps, O(1) on average. In the worst case all keys fall into one bucket and it becomes O(n) again. Real hash maps avoid this by **resizing**: when the buckets get too full, they create a larger array and place every key again.

## What stays true at every step

A key always lands in the same bucket, because the bucket depends only on the key. So if it is not in this one, it is nowhere. And each key stands in its bucket at most once, because `put` looks before it adds.

## Common mistakes

- Adding a second pair when the key already exists. Then `get` may return the old value.
- Storing only the value in the bucket. Without the key you cannot tell two colliding entries apart.
- In JavaScript, `new Array(1000).fill([])` puts the same list into every slot. Create a new list for each slot.

## An input that breaks a tempting shortcut

`put(1, 1)`, then `put(1, 5)`, then `remove(1)`, then `get(1)`. If `put` simply adds a second entry, `remove` deletes only one of them, and the other value comes back to life. The right answer is **-1**.

## What the interviewer asks next

- **When do you grow the table?** At about 75 % full, double it and place every key anew. On average this stays O(1).
- **What if somebody chooses keys that all collide?** Mix a random secret into the hash, or turn long buckets into trees.

## Remember this

A hash map is an array of short lists, and the hash tells you which list to open.

## Similar problems to practise

- [Design HashSet](https://leetcode.com/problems/design-hashset/) (easy). Keys only.
- [LRU Cache](/problems/lru-cache) (medium). Add an order of use.
- [Insert Delete GetRandom O(1)](/problems/insert-delete-getrandom-o1) (medium). Combine a map with an array.
- [Design Skiplist](https://leetcode.com/problems/design-skiplist/) (hard). A sorted structure with fast search.
