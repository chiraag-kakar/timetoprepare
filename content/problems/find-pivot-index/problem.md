## The problem

Return the first position at which the sum of all values on its left equals the sum of all values on its right. The value itself does not count. Before the first place the sum is 0. If there is no such position, return -1.

## Examples

### Example 1

[[example 1]]

1 + 7 + 3 = 11 and 5 + 6 = 11.

### Example 2

[[example 2]]

No position fits.

## Limits

- 1 ≤ nums.length ≤ 10,000
- Values can be negative

[[try-first]]

## Understand it first

You do not need to add up the right side. If you know the total and the left side, the right side is what is left.

## The limit that decides

Negative values rule out two pointers from both ends.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Add up both sides again at each position.

```py
def pivotIndex(nums):
    return next((i for i in range(len(nums)) if sum(nums[:i]) == sum(nums[i + 1:])), -1)
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Calculate the total once. Walk from the left and carry the sum of what lies behind you.

## The solution, step by step

1. Calculate the total.
1. At each position compare `left` with `total - left - value`.
1. Then add the value to `left`.

## The full code

```js
function pivotIndex(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}
```

```py
def pivotIndex(nums):
    total, left = sum(nums), 0
    for i, x in enumerate(nums):
        if left == total - left - x:
            return i
        left += x
    return -1
```

```cpp
int pivotIndex(vector<int>& nums) {
    int total = accumulate(nums.begin(), nums.end(), 0), left = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (left == total - left - nums[i]) return i;
        left += nums[i];
    }
    return -1;
}
```

## Walk through an example

Total 28. At the 6 (position 3), left is 11, right is 28 - 11 - 6 = 11: return 3.

## Why it works, and what it costs

Two walks, two numbers.

## What stays true at every step

At position i, `left` is the sum of all values before i.

## Common mistakes

- Adding the value before comparing.
- Stopping early because the left side is too large. Values can be negative.
- Returning any position in place of the first.

## An input that breaks a tempting shortcut

`[2, 1, -1]`. The left side is empty at position 0 and counts as 0. The right side is 1 - 1 = 0. The right answer is **0**; starting at 1 misses it.

## What the interviewer asks next

- **Many questions about sums of parts?** Store all running sums once. Each answer is then one subtraction.
- **And if values change?** Fenwick tree.

## Remember this

One total saves the second walk.

## Similar problems to practise

- [Product of Array Except Self](/problems/product-of-array-except-self) (medium). Left and right, with products.
- [Subarray Sum Equals K](/problems/subarray-sum-equals-k) (medium). Running sums with a map.
