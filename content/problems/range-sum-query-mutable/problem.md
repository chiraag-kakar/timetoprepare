## The problem

You are given an array of integers `nums`. Write a class `NumArray` with two functions, which are called many times in any order:

- `NumArray(nums)` creates the object with the array.
- `update(index, val)` changes the element at index to the value val.
- `sumRange(left, right)` returns the sum of the elements from left to right, including both ends.

## Examples

### Example 1

[[example 1]]

The sum 1 + 3 + 5 is 9. After changing the 3 into a 2, it is 8.

### Example 2

[[example 2]]

After each change, the sums use the new values.

## Limits

- 1 ≤ nums.length ≤ 30,000
- -100 ≤ nums[i], val ≤ 100
- at most 30,000 calls

[[try-first]]

## Understand it first

Two simple solutions stand against each other. If you only store the array, changing is fast, but adding up is slow. If you store prefix sums, adding up is fast, but after a change all later sums are wrong. You want a compromise: store the sums of **blocks** so that both operations touch only a few blocks.

## The limit that decides

Reading and changing are mixed, 30,000 times. Running sums would be calculated anew each time.

## Start simple: brute force

[[cost O(n) sum | O(1)]]

Store only the array. update costs O(1), but sumRange adds up to n numbers: O(n).

```js
class NumArray {
  constructor(nums) { this.nums = nums; }
  update(index, val) { this.nums[index] = val; }
  sumRange(left, right) {
    let sum = 0;
    for (let i = left; i <= right; i++) sum += this.nums[i];
    return sum;
  }
}
```

## A better way

[[cost O(√n) sum | O(√n)]]

Divide the array into blocks with about √n elements and store the sum of each block. A change affects one block. For a sum you use complete blocks in the middle and single elements at the ends: O(√n).

```js
class NumArray {
  constructor(nums) {
    this.nums = nums;
    this.size = Math.ceil(Math.sqrt(nums.length));
    this.blocks = new Array(this.size + 1).fill(0);
    nums.forEach((x, i) => (this.blocks[Math.floor(i / this.size)] += x));
  }
  update(index, val) {
    this.blocks[Math.floor(index / this.size)] += val - this.nums[index];
    this.nums[index] = val;
  }
  sumRange(left, right) {
    let sum = 0;
    for (let i = left; i <= right; ) {
      if (i % this.size === 0 && i + this.size - 1 <= right) {
        sum += this.blocks[i / this.size]; // a whole block
        i += this.size;
      } else sum += this.nums[i++];
    }
    return sum;
  }
}
```

## The best way: the key idea

[[cost O(log n) both | O(n)]]

A **Fenwick tree** uses blocks of the sizes 1, 2, 4, 8 and so on. Place i (counted from 1) stores the sum of a block that ends at i. The size of this block is the **lowest 1 in the binary form of i**, which you get with `i & -i`. So place 6 = 110 covers two elements, 5 and 6, and place 4 = 100 covers four elements, 1 to 4. The sum of the first 6 elements is therefore tree[6] + tree[4]: only two steps.

## The solution, step by step

1. update: calculate the difference between the new and the old value. Start at i = index + 1. Add the difference to tree[i], then go to i + (i & -i), until you leave the tree.
1. prefix(count): start at i = count. Add tree[i], then go to i - (i & -i), until 0.
1. sumRange(left, right) = prefix(right + 1) - prefix(left).
1. Build the tree by calling update for each element.

## The full code

```js
class NumArray {
  constructor(nums) {
    this.nums = new Array(nums.length).fill(0);
    this.tree = new Array(nums.length + 1).fill(0); // counts from 1
    nums.forEach((x, i) => this.update(i, x));
  }
  update(index, val) {
    const change = val - this.nums[index];
    this.nums[index] = val;
    for (let i = index + 1; i < this.tree.length; i += i & -i) this.tree[i] += change;
  }
  prefix(count) { // sum of the first `count` values
    let sum = 0;
    for (let i = count; i > 0; i -= i & -i) sum += this.tree[i];
    return sum;
  }
  sumRange(left, right) {
    return this.prefix(right + 1) - this.prefix(left);
  }
}
```

```py
class NumArray:
    def __init__(self, nums):
        self.nums = [0] * len(nums)
        self.tree = [0] * (len(nums) + 1)  # counts from 1
        for i, x in enumerate(nums):
            self.update(i, x)

    def update(self, index, val):
        change = val - self.nums[index]
        self.nums[index] = val
        i = index + 1
        while i < len(self.tree):
            self.tree[i] += change
            i += i & -i

    def _prefix(self, count):  # sum of the first `count` values
        total = 0
        while count > 0:
            total += self.tree[count]
            count -= count & -count
        return total

    def sumRange(self, left, right):
        return self._prefix(right + 1) - self._prefix(left)
```

```cpp
class NumArray {
    vector<int> nums, tree; // tree counts from 1
    int prefix(int count) { // sum of the first `count` values
        int sum = 0;
        for (int i = count; i > 0; i -= i & -i) sum += tree[i];
        return sum;
    }
public:
    NumArray(vector<int>& start) : nums(start.size(), 0), tree(start.size() + 1, 0) {
        for (int i = 0; i < (int)start.size(); i++) update(i, start[i]);
    }
    void update(int index, int val) {
        int change = val - nums[index];
        nums[index] = val;
        for (int i = index + 1; i < (int)tree.size(); i += i & -i) tree[i] += change;
    }
    int sumRange(int left, int right) { return prefix(right + 1) - prefix(left); }
};
```

## Walk through an example

Take nums = [1, 3, 5].
1. tree[1] = 1, tree[2] = 1 + 3 = 4, tree[3] = 5.
1. sumRange(0, 2) = prefix(3) = tree[3] + tree[2] = 5 + 4 = 9.
1. update(1, 2): the difference is -1. Place 2 becomes 3. The next place would be 4, which does not exist.
1. sumRange(0, 2) = 5 + 3 = 8.

## Why it works, and what it costs

Each step removes or moves one binary digit, so both functions need O(log n) time. The tree needs O(n) memory. For minimum or maximum in place of a sum, use a segment tree, because you cannot "subtract" there.

## What stays true at every step

Each number belongs to at most log n blocks, and each beginning is put together from at most log n blocks. `i & -i` gives the size of the block and at the same time the way to the next one.

## Common mistakes

- Counting from 0. For i = 0, i & -i is 0, and the loop never ends.
- Adding the new value and not the difference.
- Forgetting to store the new value in the array. The next difference would be wrong.

## An input that breaks a tempting shortcut

`NumArray([5])`, `update(0, 7)`, `sumRange(0, 0)`. A Fenwick tree **adds** a difference and does not set a value. If you pass on the 7, you get 12. The right answer is **7**. Remember the old values, too, and count from 1, because 0 has no lowest bit.

## What the interviewer asks next

- **The minimum in place of the sum?** A Fenwick tree does not fit. Use a segment tree.
- **Change whole ranges?** A segment tree with delayed updates.

## Remember this

Many changes and many sums: a Fenwick tree, with blocks of the size i & -i.

## Similar problems to practise

- [Range Sum Query - Immutable](https://leetcode.com/problems/range-sum-query-immutable/) (easy). No updates, so prefix sums are enough.
- [Count of Smaller Numbers After Self](/problems/count-of-smaller-numbers-after-self) (hard). Fenwick over values, scanning from the right.
- [Range Sum Query 2D - Mutable](https://leetcode.com/problems/range-sum-query-2d-mutable/) (medium). A Fenwick tree in two directions.
- [My Calendar III](/problems/my-calendar-iii) (hard). Segment tree with range updates.
- [Longest Increasing Subsequence II](https://leetcode.com/problems/longest-increasing-subsequence-ii/) (hard). Segment tree that stores the max.
- [Falling Squares](https://leetcode.com/problems/falling-squares/) (hard). Range max with range updates.
