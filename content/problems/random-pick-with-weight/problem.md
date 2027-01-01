## The problem

You are given an array `w` of positive integers. `w[i]` is the weight of the index `i`.

Create a class with the constructor `Solution(w)` and a function `pickIndex()`. Each call returns a random index between 0 and `w.length - 1`. The chance of an index must be proportional to its weight: index `i` is returned with the probability `w[i]` divided by the sum of all weights.

For example, with `w = [1, 3]`, index 0 is picked in about 25 percent of the calls and index 1 in about 75 percent.

## Examples

### Example 1

[[example 1]]

There is only one index, so it is always returned.

## Limits

- 1 ≤ w.length ≤ 10,000
- 1 ≤ w[i] ≤ 100,000
- at most 10,000 calls

[[try-first]]

## Understand it first

Picture a long strip of paper. Each index gets a piece whose length is its weight. Now throw a dart at a random place of the strip. A long piece is hit more often than a short one, exactly in proportion to its length. What remains is a searching question: which piece did the dart hit?

## The limit that decides

Weights up to 100,000, so a list with repeated entries would be far too long.

## Start simple: brute force

[[cost O(total) memory | O(total)]]

Write each index into a list as often as its weight says, for example `[0, 1, 1, 1]`, and choose a random place in the list. It is simple, but with weights up to 100,000 the list becomes enormous.

```js
class Solution {
  constructor(w) { this.slots = w.flatMap((x, i) => new Array(x).fill(i)); }
  pickIndex() { return this.slots[Math.floor(Math.random() * this.slots.length)]; }
}
```

## A better way

[[cost O(n) pick | O(1)]]

Choose a random number below the total. Walk through the weights and subtract each one until the number is used up. The index where you stop is the answer. It needs no extra memory, but each call takes O(n).

```js
class Solution {
  constructor(w) { this.w = w; this.total = w.reduce((a, b) => a + b, 0); }
  pickIndex() {
    let dart = Math.floor(Math.random() * this.total), i = 0;
    while (dart >= this.w[i]) dart -= this.w[i++];
    return i;
  }
}
```

## The best way: the key idea

[[cost O(log n) pick | O(n)]]

Calculate the **running totals** once at the start. For w = [2, 5, 3] they are [2, 7, 10]. They mark where each piece of the strip ends, and they are sorted. So the piece hit by the dart is the **first running total that is larger than the dart**, and binary search finds it.

## The solution, step by step

1. Constructor: build the array `ends` with the running totals.
1. pickIndex: choose a random whole number `dart` from 0 to total - 1.
1. Search for the first position with ends[position] > dart.
1. Return this position.

## The full code

```js
class Solution {
  constructor(w) {
    this.ends = [];
    let total = 0;
    for (const x of w) this.ends.push((total += x));
  }
  pickIndex() {
    const dart = Math.floor(Math.random() * this.ends[this.ends.length - 1]);
    let lo = 0, hi = this.ends.length - 1; // first running total > dart
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.ends[mid] <= dart) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
}
```

```py
import random
from bisect import bisect_right
from itertools import accumulate

class Solution:
    def __init__(self, w):
        self.ends = list(accumulate(w))

    def pickIndex(self):
        dart = random.randrange(self.ends[-1])
        return bisect_right(self.ends, dart)  # first running total > dart
```

```cpp
class Solution {
    vector<int> ends;
public:
    Solution(vector<int>& w) : ends(w.size()) { partial_sum(w.begin(), w.end(), ends.begin()); }
    int pickIndex() {
        int dart = rand() % ends.back();
        return upper_bound(ends.begin(), ends.end(), dart) - ends.begin(); // first total > dart
    }
};
```

## Walk through an example

Take w = [2, 5, 3], so ends = [2, 7, 10] and dart is between 0 and 9.
1. dart 0 or 1: the first total above it is 2, index 0. That is 2 of 10 cases.
1. dart 2 to 6: the first total above it is 7, index 1. That is 5 of 10 cases.
1. dart 7 to 9: the first total above it is 10, index 2. That is 3 of 10 cases.
1. The chances are 2, 5 and 3 out of 10, exactly the weights.

## Why it works, and what it costs

The preparation takes O(n) time and O(n) memory. Each pick takes O(log n). This is worth it when there are many calls.

## What stays true at every step

The running totals divide the numbers from 1 to the sum into pieces, each exactly as long as its weight. A random number hits every piece in proportion to its length.

## Common mistakes

- Searching for "at least the dart" and not "larger than the dart". Then index 0 would win for 0, 1 and 2, which is one case too many.
- Letting the dart reach the total itself. Then there is no total above it.

## An input that breaks a tempting shortcut

Weights [1, 3], so totals [1, 4]. If the random number may be 0 to 4 and not 1 to 4, one piece is one number too long: index 0 is then hit in 2 of 5 cases and not in 1 of 4. A single run does not show this. Draw 10,000 times and count.

## What the interviewer asks next

- **The weights change often?** A Fenwick tree: change and search in O(log n).
- **O(1) for each pick?** The alias method: after O(n) preparation two random numbers are enough.

## Remember this

Weighted choice = random point on a line of running totals + binary search.

## Similar problems to practise

- [Random Pick Index](https://leetcode.com/problems/random-pick-index/) (medium). All matches equally likely.
- [Linked List Random Node](https://leetcode.com/problems/linked-list-random-node/) (medium). Unknown length: reservoir sampling.
- [Shuffle an Array](https://leetcode.com/problems/shuffle-an-array/) (medium). Every order equally likely.
- [Random Point in Non-overlapping Rectangles](https://leetcode.com/problems/random-point-in-non-overlapping-rectangles/) (medium). Weights are areas.
- [Implement Rand10() Using Rand7()](https://leetcode.com/problems/implement-rand10-using-rand7/) (medium). Throw away what does not fit.
