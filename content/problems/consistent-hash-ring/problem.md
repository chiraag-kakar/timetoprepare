## The problem

Several servers share a large number of keys, for example in a cache. You need a rule that says which server is responsible for which key. When a server is added or removed, **only a few keys** should move to another server. A consistent hash ring does this.

Write the class `ConsistentHashRing(replicas)` with these functions:

- `add(node)` puts a server on the ring, at `replicas` different positions. The positions are the hash values of the texts "node#0", "node#1" and so on, where node is the name of the server.
- `remove(node)` takes all positions of this server away.
- `get(key)` returns the server that is responsible for the key. This is the server at the first position that is **equal to or larger than** the hash of the key. If there is no such position, use the smallest position on the ring. If the ring is empty, return an empty text.

If two servers have the same position, the name that comes first in the alphabet comes first.

Calculate the hash of a text like this: begin with h = 0. For each character, set h = (h · 131 + character code) mod 1000003.

## Examples

### Example 1

[[example 1]]

The empty ring returns "". While only a exists, it is responsible for everything. After a is removed, b is responsible.

### Example 2

[[example 2]]

Three servers with three positions each share the keys.

## Limits

- 1 ≤ replicas ≤ 200
- a server is never added twice
- up to 1000 calls
- plain letters, digits and signs only

[[try-first]]

## Understand it first

The simple rule would be `hash(key) % number of servers`. But if the number changes from 4 to 5, almost **every** key gets a different server, and the whole cache is suddenly useless. So imagine a clock face. Servers and keys both get a place on it. Each key goes clockwise to the next server. If a server disappears, only its own keys go on to the next one, and all others stay where they are.

## The limit that decides

Each server stands at several places, so that the load is even.

## Start simple: brute force

[[cost O(points) per lookup | O(points)]]

Keep the positions in an unsorted list. For each key, look at all positions to find the nearest one clockwise: O(number of positions) for each question.

## The best way: the key idea

[[cost O(log points) per lookup | O(points)]]

Keep the positions **sorted**, and find the right one with **binary search**. The `% length` at the end does the jump from the last position back to the first. Why several positions for each server? With only one position, the distances would be very uneven, and one server might get half of all keys. With many positions, the parts become similar in size. And if a server fails, its keys are spread over many others.

## The solution, step by step

1. Store entries [position, name], sorted by position and then by name.
1. find(pos, node): binary search for the first entry that is not smaller than (pos, node).
1. add: for each of the replicas, calculate the hash and insert the entry at the right place.
1. remove: keep only the entries of other servers.
1. get: calculate the hash of the key, find the first entry from there on, and jump to the start if you are at the end.

## The full code

```js
class ConsistentHashRing {
  constructor(replicas) {
    this.replicas = replicas;
    this.points = []; // [position, node], sorted
  }
  hash(text) {
    let h = 0;
    for (const c of text) h = (h * 131 + c.charCodeAt(0)) % 1000003;
    return h;
  }
  find(pos, node) { // first point that is not before (pos, node)
    let lo = 0, hi = this.points.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1, [p, n] = this.points[mid];
      if (p < pos || (p === pos && n < node)) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  add(node) {
    for (let i = 0; i < this.replicas; i++) {
      const pos = this.hash(node + '#' + i);
      this.points.splice(this.find(pos, node), 0, [pos, node]);
    }
  }
  remove(node) {
    this.points = this.points.filter(([, n]) => n !== node);
  }
  get(key) {
    if (!this.points.length) return '';
    return this.points[this.find(this.hash(key), '') % this.points.length][1];
  }
}
```

```py
from bisect import bisect_left, insort

class ConsistentHashRing:
    def __init__(self, replicas):
        self.replicas = replicas
        self.points = []              # (position, node), sorted

    def hash(self, text):
        h = 0
        for c in text:
            h = (h * 131 + ord(c)) % 1000003
        return h

    def add(self, node):
        for i in range(self.replicas):
            insort(self.points, (self.hash(node + '#' + str(i)), node))

    def remove(self, node):
        self.points = [p for p in self.points if p[1] != node]

    def get(self, key):
        if not self.points:
            return ''
        i = bisect_left(self.points, (self.hash(key), ''))
        return self.points[i % len(self.points)][1]
```

```cpp
class ConsistentHashRing {
    int replicas;
    multiset<pair<int, string>> points;          // position, node

    static int hashOf(const string& text) {
        long long h = 0;
        for (char c : text) h = (h * 131 + c) % 1000003;
        return (int)h;
    }

public:
    ConsistentHashRing(int replicas) : replicas(replicas) {}

    void add(string node) {
        for (int i = 0; i < replicas; i++)
            points.insert({hashOf(node + "#" + to_string(i)), node});
    }
    void remove(string node) {
        for (auto it = points.begin(); it != points.end();)
            it = it->second == node ? points.erase(it) : next(it);
    }
    string get(string key) {
        if (points.empty()) return "";
        auto it = points.lower_bound({hashOf(key), ""});
        return it == points.end() ? points.begin()->second : it->second;
    }
};
```

## Walk through an example

Imagine the positions 100 (A), 400 (B) and 800 (C).
1. A key with the hash 250 goes to B at 400.
1. A key with 400 goes to B too, because equal counts.
1. A key with 900 has nothing after it, so it goes to A at 100.
1. If B is removed, the key with 250 goes to C. The key with 900 stays at A.

## Why it works, and what it costs

get needs O(log p) for p positions. add and remove have to move entries in the list, which costs O(p) for each position. This is fine, because servers change rarely and keys are asked for all the time.

## What stays true at every step

Each key belongs to the first point at or after its place. If a server is added, it only takes over the pieces directly before its points. All other keys stay where they are.

## Common mistakes

- Forgetting the jump from the end to the beginning.
- Leaving the order open when two positions are equal. Then two computers could give different answers for the same key.
- Using only one position for each server.

## An input that breaks a tempting shortcut

A key whose place lies behind the **last** point. The binary search returns the length of the list, and without wrapping around you read past the end. This seldom happens with many points, so test with one server and many keys: all have to go to it.

## What the interviewer asks next

- **How many keys move when a server is added?** About one part in n, and only to the new one.
- **A stronger server?** Give it more places on the ring.

## Remember this

Everything lies on a circle, and each key belongs to the next server clockwise.
