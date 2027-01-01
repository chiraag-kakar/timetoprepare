## The problem

Create a collection that stores each value at most once, and in which **every** operation takes O(1) time on average. Write a class `RandomizedSet` with:

- `insert(val)` adds the value. Returns `true` if it was not there before, and `false` if it was already there.
- `remove(val)` removes the value. Returns `true` if it was there, and `false` if not.
- `getRandom()` returns a random element. Every element that is currently stored must have the same chance. It is only called when the collection is not empty.

## Examples

### Example 1

[[example 1]]

Removing 2 before it was added gives false. After 1 is removed, only 2 is left, so getRandom must return 2.

### Example 2

[[example 2]]

Inserting 2 a second time gives false. Removing 1 a second time gives false.

## Limits

- -2^31 ≤ val ≤ 2^31 - 1
- at most 200,000 calls
- getRandom is only called on a set that is not empty

[[try-first]]

## Understand it first

Which structure is good at what? A hash set inserts and removes in one step, but it has no positions, so you cannot choose "the element number 5". An array can choose a random position in one step, but removing an element from the middle moves all the later ones. The idea is to use both, and to avoid the expensive removal with a trick.

## The limit that decides

getRandom must give every value the same chance, so you need an array without gaps.

## Start simple: brute force

[[cost O(n) | O(n)]]

Use only an array. Search it before each insert and each remove: O(n).

```js
class RandomizedSet {
  constructor() { this.items = []; }
  insert(val) {
    if (this.items.includes(val)) return false;
    this.items.push(val);
    return true;
  }
  remove(val) {
    const at = this.items.indexOf(val);
    if (at < 0) return false;
    this.items.splice(at, 1);
    return true;
  }
  getRandom() { return this.items[Math.floor(Math.random() * this.items.length)]; }
}
```

```py
import random

class RandomizedSet:
    def __init__(self):
        self.items = []

    def insert(self, val):
        if val in self.items:
            return False
        self.items.append(val)
        return True

    def remove(self, val):
        if val not in self.items:
            return False
        self.items.remove(val)
        return True

    def getRandom(self):
        return random.choice(self.items)
```

```cpp
class RandomizedSet {
    vector<int> items;

public:
    RandomizedSet() {}

    bool insert(int val) {
        if (find(items.begin(), items.end(), val) != items.end()) return false;
        items.push_back(val);
        return true;
    }

    bool remove(int val) {
        auto it = find(items.begin(), items.end(), val);
        if (it == items.end()) return false;
        items.erase(it);
        return true;
    }

    int getRandom() { return items[rand() % items.size()]; }
};
```

## A better way

[[cost O(n) getRandom | O(n)]]

Use a hash set. Inserting and removing are O(1). For getRandom, you have to walk through the set to a random position: O(n).

```js
class RandomizedSet {
  constructor() { this.items = new Set(); }
  insert(val) {
    if (this.items.has(val)) return false;
    this.items.add(val);
    return true;
  }
  remove(val) { return this.items.delete(val); }
  getRandom() {
    let steps = Math.floor(Math.random() * this.items.size);
    for (const x of this.items) if (steps-- === 0) return x;
  }
}
```

```py
import random

class RandomizedSet:
    def __init__(self):
        self.items = set()

    def insert(self, val):
        if val in self.items:
            return False
        self.items.add(val)
        return True

    def remove(self, val):
        if val not in self.items:
            return False
        self.items.remove(val)
        return True

    def getRandom(self):
        steps = random.randrange(len(self.items))
        for i, val in enumerate(self.items):  # a set has no positions, so walk
            if i == steps:
                return val
```

```cpp
class RandomizedSet {
    unordered_set<int> items;

public:
    RandomizedSet() {}

    bool insert(int val) { return items.insert(val).second; }

    bool remove(int val) { return items.erase(val) > 0; }

    int getRandom() {
        auto it = items.begin();
        advance(it, rand() % items.size()); // a set has no positions, so walk
        return *it;
    }
};
```

## The best way: the key idea

[[cost O(1) | O(n)]]

Store the values in an array, and in a map the **index of each value**. To remove a value, do not leave a gap and do not move all the others. Put the **last** element into the place of the removed one, and shorten the array at the end. The order of the elements changes, but for a set the order has no meaning.

## The solution, step by step

1. insert: if the value is in the map, return false. Otherwise append it to the array and store its index.
1. remove: if the value is not in the map, return false. Get its index i.
1. Put the last element at position i, and update the index of that element in the map.
1. Remove the last place of the array, and delete the value from the map.
1. getRandom: choose a random index of the array.

## The full code

```js
class RandomizedSet {
  constructor() {
    this.items = [];
    this.at = new Map(); // value -> index in items
  }
  insert(val) {
    if (this.at.has(val)) return false;
    this.at.set(val, this.items.length);
    this.items.push(val);
    return true;
  }
  remove(val) {
    if (!this.at.has(val)) return false;
    const i = this.at.get(val), last = this.items[this.items.length - 1];
    this.items[i] = last;
    this.at.set(last, i);
    this.items.pop();
    this.at.delete(val);
    return true;
  }
  getRandom() {
    return this.items[Math.floor(Math.random() * this.items.length)];
  }
}
```

```py
import random

class RandomizedSet:
    def __init__(self):
        self.items = []
        self.at = {}  # value -> index in items

    def insert(self, val):
        if val in self.at:
            return False
        self.at[val] = len(self.items)
        self.items.append(val)
        return True

    def remove(self, val):
        if val not in self.at:
            return False
        i, last = self.at[val], self.items[-1]
        self.items[i] = last
        self.at[last] = i
        self.items.pop()
        del self.at[val]
        return True

    def getRandom(self):
        return random.choice(self.items)
```

```cpp
class RandomizedSet {
    vector<int> items;
    unordered_map<int, int> at; // value -> index in items
public:
    bool insert(int val) {
        if (at.count(val)) return false;
        at[val] = items.size();
        items.push_back(val);
        return true;
    }
    bool remove(int val) {
        if (!at.count(val)) return false;
        int i = at[val], last = items.back();
        items[i] = last;
        at[last] = i;
        items.pop_back();
        at.erase(val);
        return true;
    }
    int getRandom() { return items[rand() % items.size()]; }
};
```

## Walk through an example

Insert 10, 20, 30, 40, then remove(20).
1. The array is [10, 20, 30, 40], and the map says 20 → 1.
1. The last element is 40. Put it at index 1: [10, 40, 30, 40]. The map now says 40 → 1.
1. Remove the last place: [10, 40, 30]. Delete 20 from the map.
1. getRandom chooses one of the indices 0, 1, 2, each with the chance 1/3.

## Why it works, and what it costs

Every operation consists of a few accesses to the map and the array: O(1) on average. The memory is O(n).

## What stays true at every step

The array has no gaps, and the map gives the right place for each value. Therefore one random place is one random value, each with the same probability.

## Common mistakes

- Forgetting to update the index of the element that was moved. A later removal would then hit the wrong place.
- Removing the last element: here the value and the last element are the same. If you first update the index and then delete the value, this case works too.

## An input that breaks a tempting shortcut

`insert(1)`, `remove(1)`, `insert(1)`. The last value is removed. If you **first** delete it from the map and then enter the new place of the moved value, it is the same one, and it is back in the map. The next `insert` then says false. The right answer is **true**.

## What the interviewer asks next

- **Equal values are allowed?** Keep a set of positions for each value.
- **Random by weight?** A Fenwick tree with the weights.

## Remember this

Where order does not matter, delete by overwriting with the last element.

## Similar problems to practise

- [Insert Delete GetRandom O(1) - Duplicates allowed](https://leetcode.com/problems/insert-delete-getrandom-o1-duplicates-allowed/) (hard). The map stores a set of indices.
- [Random Pick with Weight](/problems/random-pick-with-weight) (medium). Prefix sums plus binary search.
- [Random Pick Index](https://leetcode.com/problems/random-pick-index/) (medium). Group the indices by value.
- [Linked List Random Node](https://leetcode.com/problems/linked-list-random-node/) (medium). Reservoir sampling when the size is unknown.
- [Random Pick with Blacklist](https://leetcode.com/problems/random-pick-with-blacklist/) (hard). Remap forbidden numbers to allowed ones.
- [Detect Squares](https://leetcode.com/problems/detect-squares/) (medium). Count points in a map, look up the missing corners.
