## The problem

Find the `k` values in a row with the largest average and return this average.

## Examples

### Example 1

[[example 1]]

12 - 5 - 6 + 50 = 51, and 51 / 4 = 12.75.

### Example 2

[[example 2]]

There is only one part.

## Limits

- 1 ≤ k ≤ n ≤ 100,000
- -10,000 ≤ value ≤ 10,000

[[try-first]]

## Understand it first

k is the same for all parts, so the largest average has the largest sum. And two neighbouring parts share almost everything: one value is new, one is gone.

## The limit that decides

The size is fixed. So no inner loop is needed.

## Start simple: brute force

[[cost O(n · k) | O(1)]]

Add up k values for each start. With n = 100,000 and k = 50,000 this is 2.5 billion additions.

```py
def findMaxAverage(nums, k):
    return max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1)) / k
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Keep the sum of the window. When it moves, add the new value and subtract the one that left.

## The solution, step by step

1. Add each value.
1. From position k on, subtract the value k places back.
1. As soon as the window is full, compare with the best.
1. Divide at the end.

## The full code

```js
function findMaxAverage(nums, k) {
  let sum = 0, best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (i >= k) sum -= nums[i - k];
    if (i >= k - 1) best = Math.max(best, sum);
  }
  return best / k;
}
```

```py
def findMaxAverage(nums, k):
    total = best = sum(nums[:k])
    for i in range(k, len(nums)):
        total += nums[i] - nums[i - k]
        best = max(best, total)
    return best / k
```

```cpp
double findMaxAverage(vector<int>& nums, int k) {
    long long sum = 0, best = LLONG_MIN;
    for (int i = 0; i < (int)nums.size(); i++) {
        sum += nums[i];
        if (i >= k) sum -= nums[i - k];
        if (i >= k - 1) best = max(best, sum);
    }
    return (double)best / k;
}
```

## Walk through an example

k = 4. First window: 1 + 12 - 5 - 6 = 2. Next: + 50 - 1 = 51. Next: + 3 - 12 = 42. Best 51: 12.75.

## Why it works, and what it costs

Two small steps per value.

## What stays true at every step

`sum` is always the sum of the last k values.

## Common mistakes

- Starting with the best at 0. All sums may be negative.
- Comparing before the window is full.
- Dividing at each step, which adds rounding errors.

## An input that breaks a tempting shortcut

`nums = [-1, -2]`, `k = 1`. With `best = 0` at the start you return 0. The right answer is **-1**.

## What the interviewer asks next

- **At least k values in place of exactly k?** Then binary search the average and use running sums (problem 644).
- **The maximum of each window in place of the sum?** You cannot subtract a maximum. Use a deque.

## Remember this

Fixed size: add one, subtract one.

## Similar problems to practise

- [Find All Anagrams in a String](/problems/find-all-anagrams-in-a-string) (medium). A fixed window with counts of letters.
- [Minimum Size Subarray Sum](/problems/minimum-size-subarray-sum) (medium). A window whose size changes.
- [Sliding Window Maximum](/problems/sliding-window-maximum) (hard). The maximum does not let you subtract.
