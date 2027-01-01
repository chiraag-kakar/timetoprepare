## The problem

You are given an array `nums` of positive integers and an integer `k`. Return `true` if you can divide all the numbers into **k groups with the same sum**. Each group contains at least one number, and each number belongs to exactly one group. The array has at most 16 elements.

## Examples

### Example 1

[[example 1]]

The groups 5, 1 + 4, 2 + 3 and 2 + 3 all have the sum 5.

### Example 2

[[example 2]]

The total is 10, which cannot be divided by 3.

## Limits

- 1 ≤ k ≤ nums.length ≤ 16
- 1 ≤ nums[i] ≤ 10,000

[[try-first]]

## Understand it first

The target of each group is known: total / k. Imagine k buckets that you fill **one after the other**. As soon as one is exactly full, you begin the next. If at some point all numbers are used and all buckets are full, it works. The limit of 16 numbers is a hint: 2¹⁶ is only 65,536, so you can look at **every possible set of used numbers**.

## The limit that decides

At most 16 values: 2¹⁶ sets are only 65,536.

## Start simple: brute force

[[cost O(kⁿ) | O(n)]]

Put each number into any of the k groups: kⁿ possibilities.

```js
function canPartitionKSubsets(nums, k) {
  const target = nums.reduce((a, b) => a + b, 0) / k, groups = new Array(k).fill(0);
  const go = i => {
    if (i === nums.length) return groups.every(g => g === target);
    for (let g = 0; g < k; g++) {
      groups[g] += nums[i];
      if (go(i + 1)) return true;
      groups[g] -= nums[i];
    }
    return false;
  };
  return go(0);
}
```

## A better way

[[cost O(k·2ⁿ) | O(n)]]

Backtracking: fill one group after the other, begin with the large numbers, and stop early when a number does not fit. With good rules for stopping, it is fast in practice, but in the worst case it is exponential.

```js
function canPartitionKSubsets(nums, k) {
  const target = nums.reduce((a, b) => a + b, 0) / k;
  if (!Number.isInteger(target)) return false;
  const a = [...nums].sort((x, y) => y - x), used = a.map(() => false);
  const go = (groups, sum, start) => {
    if (groups === 0) return true;
    if (sum === target) return go(groups - 1, 0, 0);
    for (let i = start; i < a.length; i++) {
      if (used[i] || sum + a[i] > target) continue;
      used[i] = true;
      if (go(groups, sum + a[i], i + 1)) return true;
      used[i] = false;
      if (sum === 0) return false; // the largest unused number fits nowhere
    }
    return false;
  };
  return go(k, 0, 0);
}
```

## The best way: the key idea

[[cost O(n·2ⁿ) | O(2ⁿ)]]

**Bitmask DP**: write the set of used numbers as a binary number with n digits, a mask. Digit i is 1 if number i is used. For each mask, store how full the current bucket is. The important point: this level depends **only on the set**, not on the order, because it is the sum of the used numbers modulo the target. So one value for each mask is enough.

## The solution, step by step

1. If the total cannot be divided by k, return false. Set target = total / k.
1. Create fill for all 2ⁿ masks with -1, which means "cannot be reached". fill[0] = 0.
1. For each reachable mask and each unused number i: if fill[mask] + nums[i] <= target, the new mask can be reached.
1. Its level is (fill[mask] + nums[i]) % target. A full bucket becomes 0, so the next one begins.
1. Return whether the mask with all numbers has the level 0.

## The full code

```js
function canPartitionKSubsets(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0), n = nums.length;
  if (total % k) return false;
  const target = total / k;
  const fill = new Array(1 << n).fill(-1); // -1: this set cannot be reached
  fill[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (fill[mask] < 0) continue;
    for (let i = 0; i < n; i++)
      if (!((mask >> i) & 1) && fill[mask] + nums[i] <= target)
        fill[mask | (1 << i)] = (fill[mask] + nums[i]) % target;
  }
  return fill[(1 << n) - 1] === 0;
}
```

```py
def canPartitionKSubsets(nums, k):
    total, n = sum(nums), len(nums)
    if total % k:
        return False
    target = total // k
    fill = [-1] * (1 << n)  # -1: this set cannot be reached
    fill[0] = 0
    for mask in range(1 << n):
        if fill[mask] < 0:
            continue
        for i in range(n):
            if not mask >> i & 1 and fill[mask] + nums[i] <= target:
                fill[mask | 1 << i] = (fill[mask] + nums[i]) % target
    return fill[-1] == 0
```

```cpp
bool canPartitionKSubsets(vector<int>& nums, int k) {
    int total = accumulate(nums.begin(), nums.end(), 0), n = nums.size();
    if (total % k) return false;
    int target = total / k;
    vector<int> fill(1 << n, -1); // -1: this set cannot be reached
    fill[0] = 0;
    for (int mask = 0; mask < 1 << n; mask++) {
        if (fill[mask] < 0) continue;
        for (int i = 0; i < n; i++)
            if (!(mask >> i & 1) && fill[mask] + nums[i] <= target)
                fill[mask | 1 << i] = (fill[mask] + nums[i]) % target;
    }
    return fill[(1 << n) - 1] == 0;
}
```

## Walk through an example

Take nums = [2, 1, 1] and k = 2, target = 2.
1. Mask 000: level 0. With the 2: mask 001, level 0 (bucket full). With a 1: mask 010 or 100, level 1.
1. Mask 001 with a 1: level 1. Mask 010 with the other 1: level 0. With the 2 it would be 3, which is too much.
1. Mask 111 is reached with the level 0. Return true.

## Why it works, and what it costs

There are 2ⁿ masks with n possibilities each: O(n · 2ⁿ) time and O(2ⁿ) memory. For n = 16 this is about one million steps.

## What stays true at every step

For a set of used numbers, the fill level of the current group is fixed: it is the sum modulo the target. So the set alone is enough, and it does not matter in which order it was created.

## Common mistakes

- Forgetting the check fill + number <= target. A bucket would then overflow.
- Using this for large n. With 40 numbers, 2ⁿ is already a trillion.

## An input that breaks a tempting shortcut

`nums = [5,5,4,3,3]`, `k = 2`. Always putting the largest into the emptiest group gives 5 + 3 + 3 = 11 against 5 + 4, so "not possible". The right answer is **true**: 5 + 5 and 4 + 3 + 3.

## What the interviewer asks next

- **How do you find failures early?** The sum must be divisible by k, and no value larger than the goal. Begin with the large ones.
- **40 values?** Too many for sets. In general the problem is hard.

## Remember this

Very small n (up to about 20) is a hint to use a bitmask: one state for each set.

## Similar problems to practise

- [Partition Equal Subset Sum](/problems/partition-equal-subset-sum) (medium). k = 2 is a knapsack.
- [Matchsticks to Square](https://leetcode.com/problems/matchsticks-to-square/) (medium). k = 4.
- [Shortest Path Visiting All Nodes](https://leetcode.com/problems/shortest-path-visiting-all-nodes/) (hard). BFS over (node, mask).
- [Find the Shortest Superstring](https://leetcode.com/problems/find-the-shortest-superstring/) (hard). The travelling salesman pattern: (mask, last).
- [Can I Win](https://leetcode.com/problems/can-i-win/) (medium). A game on a set of used numbers.
- [Number of Ways to Wear Different Hats to Each Other](https://leetcode.com/problems/number-of-ways-to-wear-different-hats-to-each-other/) (hard). Put the smaller side in the mask.
