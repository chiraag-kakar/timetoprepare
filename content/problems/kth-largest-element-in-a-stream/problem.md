## The problem

Build a class `KthLargest`. It gets a number `k` and a first list of numbers.

`add(val)` adds a number and returns the k-th largest of all numbers so far. Equal numbers count separately: in 8, 8, 5 the second largest is 8.

## Examples

### Example 1

[[example 1]]

The list is 2, 4, 5, 8 and k is 3. After adding 3, the third largest is 4. Then 5, 5, 8 and 8.

### Example 2

[[example 2]]

With k = 1 the answer is always the largest number.

## Limits

- 1 ≤ k ≤ 10,000
- At most 10,000 calls
- After each call there are at least k numbers

[[try-first]]

## Understand it first

Think of a list of the best 3 in a game. A new player only has to beat the third. If he does, the third drops out and never comes back. All worse players can be forgotten.

## The limit that decides

The stream has no end, so you cannot store everything. The memory O(k) is the real point of this exercise.

## Start simple: brute force

[[cost O(n log n) per call | O(n)]]

Keep everything and sort again at each call. With 10,000 calls this sorts up to 20,000 numbers each time.

```js
class KthLargest {
  constructor(k, nums) {
    this.k = k;
    this.all = [...nums];
  }
  add(val) {
    this.all.push(val);
    return this.all.sort((a, b) => b - a)[this.k - 1];
  }
}
```

```py
class KthLargest:
    def __init__(self, k, nums):
        self.k, self.all = k, list(nums)

    def add(self, val):
        self.all.append(val)
        return sorted(self.all)[-self.k]
```

## The best way: the key idea

[[cost O(log k) per call | O(k)]]

Keep only the k largest numbers in a **min-heap**. Its smallest is on top, and this is the k-th largest. A new number goes in. If there are now k + 1, take the smallest out.

## The solution, step by step

1. Put the first numbers in one by one, and never keep more than k.
1. `add`: push the number. If the heap is too large, pop.
1. Return the top.

## The full code

```js
class KthLargest {
  constructor(k, nums) {
    this.k = k;
    this.best = new Heap();
    for (const x of nums) this.keep(x);
  }
  keep(x) {
    this.best.push(x);
    if (this.best.size > this.k) this.best.pop();
  }
  add(val) {
    this.keep(val);
    return this.best.peek();
  }
}
```

```py
class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.best = []
        for x in nums:
            self.keep(x)

    def keep(self, x):
        heapq.heappush(self.best, x)
        if len(self.best) > self.k:
            heapq.heappop(self.best)

    def add(self, val):
        self.keep(val)
        return self.best[0]
```

```cpp
class KthLargest {
    priority_queue<int, vector<int>, greater<int>> best;
    size_t k;
    void keep(int x) {
        best.push(x);
        if (best.size() > k) best.pop();
    }
public:
    KthLargest(int k, vector<int> nums) : k(k) {
        for (int x : nums) keep(x);
    }
    int add(int val) {
        keep(val);
        return best.top();
    }
};
```

## Walk through an example

k = 3, numbers 4, 5, 8, 2.
1. The heap keeps 4, 5, 8. The 2 drops out.
1. Add 3: it drops out at once. Top 4.
1. Add 5: 4 drops out. The heap is 5, 5, 8. Top 5.
1. Add 10: 5 drops out. The heap is 5, 8, 10. Top 5.

## Why it works, and what it costs

Each call pushes and pops once: O(log k). Only k numbers are stored, no matter how many arrive.

## What stays true at every step

After each call the heap holds exactly the k largest numbers so far, or all if there are fewer.

## Common mistakes

- Using a max-heap. Then the k-th largest is somewhere inside.
- Expecting at least k numbers in the first list. There may be one less.
- Popping before pushing. Then you may remove a number that is better than the new one.

## An input that breaks a tempting shortcut

k = 2, first list `[6]`, then `add(7)`. If you pop first and then push, the heap loses the 6 and holds only 7. You return 7. The right answer is **6**.

## What the interviewer asks next

- **Numbers may also be deleted?** A heap cannot remove from the middle cheaply. Use a sorted tree, or delete lazily with a count.
- **On 100 machines?** Each keeps its own k best. Merge these lists; nothing else can be in the final k.

## Remember this

The k largest in a min-heap: the gatekeeper is on top.

## Similar problems to practise

- [Kth Largest Element in an Array](/problems/kth-largest-element-in-an-array) (medium). All numbers are known from the start.
- [Find Median from Data Stream](/problems/find-median-from-data-stream) (hard). Two heaps that meet in the middle.
- [Top K Frequent Elements](/problems/top-k-frequent-elements) (medium). The same small heap, ordered by frequency.
