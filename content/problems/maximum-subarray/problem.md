## The problem

You are given an array `nums` of integers. Some of them may be negative. Find the **subarray** with the largest sum and return this sum.

A subarray is a part of the array without gaps: some neighbouring elements in their original order. It must contain at least one element.

## Examples

### Example 1

[[example 1]]

The subarray [4, -1, 2, 1] has the sum 6.

### Example 2

[[example 2]]

The only subarray is [-1] itself.

## Limits

- 1 ≤ nums.length ≤ 100,000
- -10,000 ≤ nums[i] ≤ 10,000

[[try-first]]

## Understand it first

Imagine you walk through the numbers and carry a purse. At each number you decide: do I continue with the purse I already have, or do I throw it away and start again here? The answer is simple. If the purse contains a **negative** amount, it can only harm you, so throw it away. Otherwise it helps you, so keep it.

## The limit that decides

All values may be negative, so an empty part is not the answer.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Try each start and extend it to the right, while adding up the sum. Remember the largest: O(n²).

```js
function maxSubArray(nums) {
  let best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      best = Math.max(best, sum);
    }
  }
  return best;
}
```

## A better way

[[cost O(n log n) | O(log n)]]

Divide the array in the middle. The best subarray lies completely on the left, completely on the right, or crosses the middle. You get the last one by going from the middle to both sides. This takes O(n log n). Interviewers sometimes ask for it as an exercise, but it is not the best solution.

```js
function maxSubArray(nums) {
  const solve = (lo, hi) => {
    if (lo === hi) return nums[lo];
    const mid = (lo + hi) >> 1;
    let left = -Infinity, right = -Infinity;
    for (let i = mid, sum = 0; i >= lo; i--) left = Math.max(left, (sum += nums[i]));
    for (let i = mid + 1, sum = 0; i <= hi; i++) right = Math.max(right, (sum += nums[i]));
    return Math.max(solve(lo, mid), solve(mid + 1, hi), left + right);
  };
  return solve(0, nums.length - 1);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

**Kadane's algorithm.** For each position, calculate the best sum of a subarray that **ends exactly here**: `here = max(x, here + x)`. Either it consists only of x, or it extends the best one that ended at the previous position. The answer is the largest of all these values.

## The solution, step by step

1. Set here and best to minus infinity.
1. For each number x: here = the larger of x and here + x.
1. best = the larger of best and here.
1. Return best.

## The full code

```js
function maxSubArray(nums) {
  let here = -Infinity, best = -Infinity;
  for (const x of nums) {
    here = Math.max(x, here + x); // start fresh or extend
    best = Math.max(best, here);
  }
  return best;
}
```

```py
def maxSubArray(nums):
    here = best = float('-inf')
    for x in nums:
        here = max(x, here + x)  # start fresh or extend
        best = max(best, here)
    return best
```

```cpp
int maxSubArray(vector<int>& nums) {
    int here = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        here = max(nums[i], here + nums[i]); // start fresh or extend
        best = max(best, here);
    }
    return best;
}
```

## Walk through an example

Take nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4].
1. -2: here = -2. 1: start again, here = 1. -3: here = -2.
1. 4: start again, here = 4. -1: here = 3. 2: here = 5. 1: here = 6.
1. -5: here = 1. 4: here = 5.
1. The largest value was 6.

## Why it works, and what it costs

One pass: O(n) time and O(1) memory.

## What stays true at every step

`here` is the best sum of a part that ends exactly **here**. If the previous one is negative, it only does harm, so you begin again. The best part ends somewhere, so the maximum over all ends is the answer.

## Common mistakes

- Starting best at 0. For [-1] the answer must be -1.
- Returning `here`. It is only the best sum that ends at the last element.
- Mixing up a subarray (without gaps) and a subsequence (with gaps).

## An input that breaks a tempting shortcut

`nums = [-3,-1,-2]`. Whoever starts the best value with 0 returns 0, the sum of an empty part. The right answer is **-1**. Begin with the first number.

## What the interviewer asks next

- **Return the part?** Remember where the current one began.
- **In a circle?** The better of this result and “total minus the smallest part”. Take care if all are negative.

## Remember this

At each number: is it better to continue, or to start again?

## Similar problems to practise

- [Maximum Product Subarray](/problems/maximum-product-subarray) (medium). Keep the smallest too, because a negative can flip it.
- [Maximum Sum Circular Subarray](https://leetcode.com/problems/maximum-sum-circular-subarray/) (medium). Max of the normal answer and total minus the smallest subarray.
- [Maximum Absolute Sum of Any Subarray](https://leetcode.com/problems/maximum-absolute-sum-of-any-subarray/) (medium). Run it for the max and for the min.
- [Best Time to Buy and Sell Stock](/problems/best-time-to-buy-and-sell-stock) (easy). Kadane on daily price changes.
- [Maximum Subarray Sum with One Deletion](https://leetcode.com/problems/maximum-subarray-sum-with-one-deletion/) (medium). Two states: deletion used or not.
