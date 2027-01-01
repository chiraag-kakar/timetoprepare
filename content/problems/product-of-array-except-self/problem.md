## The problem

You are given an array of integers `nums`. Return a new array `answer` of the same length, in which `answer[i]` is the product of all numbers in `nums` **except** `nums[i]`.

You must solve it in O(n) time, and you may not use division. All the products fit into a 32-bit integer.

Follow-up: can you do it with O(1) extra memory? The returned array does not count as extra memory.

## Examples

### Example 1

[[example 1]]

For index 0 the product is 2 × 3 × 4 = 24. For index 1 it is 1 × 3 × 4 = 12, and so on.

### Example 2

[[example 2]]

There is one zero. Only at its own position is the zero left out, so only there the product is not 0: (-1) × 1 × (-3) × 3 = 9.

## Limits

- 2 ≤ nums.length ≤ 100,000
- -30 ≤ nums[i] ≤ 30
- every product fits in 32 bits

[[try-first]]

## Understand it first

"Everything except me" is the same as "everything to my left, times everything to my right". If you stand in a queue, the people who are not you are those in front and those behind. Both products can be built up step by step, without starting from zero for each position.

## The limit that decides

Division is not allowed, and zeros would break it anyway.

## Start simple: brute force

[[cost O(n²) | O(1)]]

For each position, multiply all the other numbers. That means n multiplications for each of n positions, O(n²). Much of the work is repeated, because neighbouring positions share almost all their factors.

```js
function productExceptSelf(nums) {
  return nums.map((_, i) => {
    let product = 1;
    for (let j = 0; j < nums.length; j++) if (j !== i) product *= nums[j];
    return product;
  });
}
```

## A better way

[[cost O(n) | O(n)]]

Make two helper arrays. `left[i]` holds the product of everything before position i. `right[i]` holds the product of everything after it. Each entry is made from its neighbour with a single multiplication. The answer is `left[i] × right[i]`. This is O(n) time, but it uses two extra arrays.

```js
function productExceptSelf(nums) {
  const n = nums.length;
  const left = new Array(n).fill(1), right = new Array(n).fill(1);
  for (let i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
  for (let i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
  return left.map((x, i) => x * right[i]);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

You do not need both arrays at the same time. Write the left products directly into the **answer array**. Then walk from the right with a single variable that holds the product of everything to the right, and multiply it in. So one of the arrays becomes the answer, and the other shrinks to one number.

## The solution, step by step

1. Fill `answer` with 1 and set left = 1.
1. Walk from left to right: first write left into `answer[i]`, then multiply left by `nums[i]`.
1. Set right = 1.
1. Walk from right to left: first multiply `answer[i]` by right, then multiply right by `nums[i]`.

## The full code

```js
function productExceptSelf(nums) {
  const n = nums.length, out = new Array(n).fill(1);
  let left = 1, right = 1;
  for (let i = 0; i < n; i++) {
    out[i] = left;
    left *= nums[i];
  }
  for (let i = n - 1; i >= 0; i--) {
    out[i] *= right;
    right *= nums[i];
  }
  return out;
}
```

```py
def productExceptSelf(nums):
    n = len(nums)
    out = [1] * n
    left = right = 1
    for i in range(n):
        out[i] = left
        left *= nums[i]
    for i in range(n - 1, -1, -1):
        out[i] *= right
        right *= nums[i]
    return out
```

```cpp
vector<int> productExceptSelf(vector<int>& nums) {
    int n = nums.size(), left = 1, right = 1;
    vector<int> out(n, 1);
    for (int i = 0; i < n; i++) {
        out[i] = left;
        left *= nums[i];
    }
    for (int i = n - 1; i >= 0; i--) {
        out[i] *= right;
        right *= nums[i];
    }
    return out;
}
```

## Walk through an example

Take `[1, 2, 3, 4]`.
1. First walk: the products to the left are 1, 1, 1×2 = 2, 1×2×3 = 6. So answer = `[1, 1, 2, 6]`.
1. Second walk, index 3: right = 1, 6 × 1 = 6. Then right = 4.
1. Index 2: 2 × 4 = 8. Then right = 12.
1. Index 1: 1 × 12 = 12. Then right = 24.
1. Index 0: 1 × 24 = 24. The answer is `[24, 12, 8, 6]`.

## Why it works, and what it costs

Two walks over the array give O(n) time. Beside the answer there are only two variables: O(1) extra memory. Notice the order inside the loops: use the running product first and update it afterwards. That is what leaves out the number itself.

## What stays true at every step

In the first pass, place i receives the product of everything on the **left**. In the second one, the running product holds everything on the **right**. The number itself is in neither of them, so no division is needed.

## Common mistakes

- Multiplying everything and dividing by `nums[i]`. It is forbidden here, and it fails when a number is 0.
- Updating the running product before using it. Then the number itself is included.

## An input that breaks a tempting shortcut

`nums = [2,0,3]`. The total product is 0, and dividing 0 by 0 is not possible. The right answer is **[0,6,0]**. With **two** zeros, everything becomes 0. These two cases are the reason why the question forbids division.

## What the interviewer asks next

- **With division, how do you handle zeros?** Count them. Two zeros: everything is 0. One: only its own place is not 0.
- **The product overflows?** Add logarithms, or calculate modulo a number.

## Remember this

"All except me" = everything before me × everything after me.

## Similar problems to practise

- [Find Pivot Index](/problems/find-pivot-index) (easy). Left sum against right sum.
- [Trapping Rain Water](/problems/trapping-rain-water) (hard). Left max and right max instead of products.
- [Range Sum Query - Immutable](https://leetcode.com/problems/range-sum-query-immutable/) (easy). The basic prefix sum as a class.
- [Range Sum Query 2D - Immutable](https://leetcode.com/problems/range-sum-query-2d-immutable/) (medium). Prefix sums on a grid, using inclusion-exclusion.
- [Product of the Last K Numbers](https://leetcode.com/problems/product-of-the-last-k-numbers/) (medium). A growing prefix product that resets at zero.
