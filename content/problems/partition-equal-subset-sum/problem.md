## The problem

You are given an array `nums` of positive integers. Return `true` if you can divide it into **two groups with the same sum**. Each number must be in exactly one of the groups.

## Examples

### Example 1

[[example 1]]

[1, 5, 5] and [11] both have the sum 11.

### Example 2

[[example 2]]

The total is 11, which is odd. It cannot be divided into two equal integers.

## Limits

- 1 ≤ nums.length ≤ 200
- 1 ≤ nums[i] ≤ 100

[[try-first]]

## Understand it first

If both groups have the same sum, each has exactly **half of the total**. So you do not have to think about two groups. You only ask: is there a selection of numbers whose sum is exactly half? The rest then automatically has the other half. This is the well-known **knapsack** problem: each object may be packed or left out.

## The limit that decides

The sum is at most 20,000, so a table over sums is small.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Put each number into the first or the second group in all possible ways: O(2ⁿ).

```js
function canPartition(nums) {
  const go = (i, diff) => (i === nums.length ? diff === 0 : go(i + 1, diff + nums[i]) || go(i + 1, diff - nums[i]));
  return go(0, 0);
}
```

## A better way

[[cost O(n·S) | O(n·S)]]

Recursion with a notebook: (index, how much is still missing). For each pair, calculate the answer only once. There are n · S pairs, where S is half the total: O(n · S) time and memory.

```js
function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const memo = new Map();
  const go = (i, left) => {
    if (left === 0) return true;
    if (left < 0 || i === nums.length) return false;
    const key = i + ',' + left;
    if (!memo.has(key)) memo.set(key, go(i + 1, left - nums[i]) || go(i + 1, left));
    return memo.get(key);
  };
  return go(0, total / 2);
}
```

## The best way: the key idea

[[cost O(n·S) | O(S)]]

A list `can` with yes and no is enough: can[s] says whether some of the numbers seen so far have the sum s. For each new number x: if s - x was possible before, then s is possible now. Go through the sums **from large to small**. Then can[s - x] is still the old value from before x, and x is used at most once.

## The solution, step by step

1. Calculate the total. If it is odd, return false. Set half = total / 2.
1. Create can for 0 to half with false, and set can[0] = true.
1. For each number x: for s from half down to x: if can[s - x] is true, set can[s] = true.
1. Return can[half].

## The full code

```js
function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const half = total / 2;
  const can = new Array(half + 1).fill(false); // can[s]: some subset sums to s
  can[0] = true;
  for (const x of nums)
    for (let s = half; s >= x; s--) // downwards, so x is used once
      if (can[s - x]) can[s] = true;
  return can[half];
}
```

```py
def canPartition(nums):
    total = sum(nums)
    if total % 2:
        return False
    half = total // 2
    can = [True] + [False] * half  # can[s]: some subset sums to s
    for x in nums:
        for s in range(half, x - 1, -1):  # downwards, so x is used once
            if can[s - x]:
                can[s] = True
    return can[half]
```

```cpp
bool canPartition(vector<int>& nums) {
    int total = accumulate(nums.begin(), nums.end(), 0);
    if (total % 2) return false;
    int half = total / 2;
    vector<bool> can(half + 1, false); // can[s]: some subset sums to s
    can[0] = true;
    for (int x : nums)
        for (int s = half; s >= x; s--) // downwards, so x is used once
            if (can[s - x]) can[s] = true;
    return can[half];
}
```

## Walk through an example

Take nums = [1, 5, 11, 5], half = 11.
1. Start: possible sums {0}.
1. 1: {0, 1}. 5: {0, 1, 5, 6}.
1. 11: 0 + 11 = 11 is possible now. can[11] = true.
1. 5: more sums, but the answer is already certain. Return true.

## Why it works, and what it costs

For each of the n numbers you go through at most S sums: O(n · S) time, O(S) memory.

## What stays true at every step

After a number, `can[s]` says whether s can be reached with the numbers so far, each used at most once. If you go from high to low, `can[s - x]` is still the value from **before** this number.

## Common mistakes

- Going through the sums from small to large. Then the same number can be used several times, for example 5 + 5 with only one 5.
- Forgetting to check whether the total is odd.

## An input that breaks a tempting shortcut

`nums = [2,1,5]`. Half is 4. If you go from low to high, the 2 is used **twice**, and you say yes. The right answer is **false**.

## What the interviewer asks next

- **Divide as equally as possible?** Take the reachable sum that is nearest to the half.
- **Much faster in practice?** One long number as a bit set: shift it by the value and combine.

## Remember this

Two equal halves means: can I reach half? Go through the sums backwards, so that each number is used once.

## Similar problems to practise

- [Target Sum](/problems/target-sum) (medium). Signs become a subset sum with a changed target; count the ways.
- [Last Stone Weight II](https://leetcode.com/problems/last-stone-weight-ii/) (medium). Get as close to half as possible.
- [Ones and Zeroes](https://leetcode.com/problems/ones-and-zeroes/) (medium). The knapsack has two limits.
- [Coin Change II](/problems/coin-change-ii) (medium). Reuse is allowed, so loop upwards.
- [Partition to K Equal Sum Subsets](/problems/partition-to-k-equal-sum-subsets) (medium). More than two groups: bitmask or backtracking.
