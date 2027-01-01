## The problem

You are given an array `nums` of integers. Find the subarray with the largest **product** and return this product. A subarray consists of neighbouring elements and contains at least one of them. The answer fits into a 32-bit integer.

## Examples

### Example 1

[[example 1]]

[2, 3] has the product 6.

### Example 2

[[example 2]]

The 0 alone gives 0. -2 and -1 are not neighbours, so you cannot multiply only these two.

## Limits

- 1 ≤ nums.length ≤ 20,000
- -10 ≤ nums[i] ≤ 10

[[try-first]]

## Understand it first

This looks like "Maximum Subarray" with multiplication. But there is a surprise: **a negative number turns everything around.** If you multiply the smallest, most negative product by a negative number, it suddenly becomes the largest. So the worst value can become the best value in the next step. You must not forget it.

## The limit that decides

Two negative numbers make a positive one, so keep the smallest product as well.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Try each start and extend it to the right: O(n²).

```js
function maxProduct(nums) {
  let best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    let product = 1;
    for (let j = i; j < nums.length; j++) {
      product *= nums[j];
      best = Math.max(best, product);
    }
  }
  return best + 0; // turns -0 into 0
}
```

## A better way

[[cost O(n) | O(n)]]

Two tables: the largest and the smallest product that ends at each position. Each new value comes from three candidates: the number alone, the old largest times the number, and the old smallest times the number.

```js
function maxProduct(nums) {
  const high = [nums[0]], low = [nums[0]];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    high[i] = Math.max(x, high[i - 1] * x, low[i - 1] * x);
    low[i] = Math.min(x, high[i - 1] * x, low[i - 1] * x);
  }
  return Math.max(...high);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

The same with two variables, `high` and `low`, since you only need the values of the previous position. The number alone is a candidate too. This is how you start again, for example after a 0.

## The solution, step by step

1. Set high, low and best to the first number.
1. For each further number x, calculate the three candidates x, high · x and low · x.
1. high becomes the largest of them, low the smallest. Calculate both from the **old** values.
1. best = the larger of best and high.
1. Return best.

## The full code

```js
function maxProduct(nums) {
  let high = nums[0], low = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    [high, low] = [Math.max(x, high * x, low * x), Math.min(x, high * x, low * x)];
    best = Math.max(best, high);
  }
  return best;
}
```

```py
def maxProduct(nums):
    high = low = best = nums[0]
    for x in nums[1:]:
        high, low = max(x, high * x, low * x), min(x, high * x, low * x)
        best = max(best, high)
    return best
```

```cpp
int maxProduct(vector<int>& nums) {
    int high = nums[0], low = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        int x = nums[i], a = high * x, b = low * x;
        high = max({x, a, b});
        low = min({x, a, b});
        best = max(best, high);
    }
    return best;
}
```

## Walk through an example

Take nums = [2, -3, -4].
1. Start: high = 2, low = 2, best = 2.
1. -3: the candidates are -3, -6, -6. high = -3, low = -6.
1. -4: the candidates are -4, 12, 24. high = 24, low = -4. best = 24.
1. The bad -6 became the best value 24.

## Why it works, and what it costs

One pass: O(n) time and O(1) memory.

## What stays true at every step

The largest product that ends here comes from the number alone, from the previous largest or, for a negative number, from the previous **smallest**. That is why you need both.

## Common mistakes

- Keeping only the largest product. In the walk-through you would miss 24.
- Changing high first and then using the new value to calculate low.
- Starting with 1 in place of the first number. For [-2] you would get a wrong result.

## An input that breaks a tempting shortcut

`nums = [-2,3,-4]`. Whoever only remembers the largest value, as with the sum, finds 3. The right answer is **24**: the second minus makes the small number large.

## What the interviewer asks next

- **Zeros?** They end every part. Begin anew after them.
- **Return the part?** Store the start of both the largest and the smallest.

## Remember this

With products, also remember the smallest value, because a minus can make it the largest.

## Similar problems to practise

- [Maximum Subarray](/problems/maximum-subarray) (medium). Sums need only the largest.
- [Subarray Product Less Than K](https://leetcode.com/problems/subarray-product-less-than-k/) (medium). Count with a sliding window.
- [Maximum Length of Subarray With Positive Product](https://leetcode.com/problems/maximum-length-of-subarray-with-positive-product/) (medium). Track lengths instead of products.
- [Maximum Product of Three Numbers](https://leetcode.com/problems/maximum-product-of-three-numbers/) (easy). Two large negatives can win.
