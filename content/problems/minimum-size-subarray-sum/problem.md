## The problem

You have an array of **positive** numbers and a number `target`.

Find the shortest unbroken part of the array whose sum is at least `target`, and return its length. If there is none, return 0.

## Examples

### Example 1

[[example 1]]

`[4, 3]` has the sum 7. No single value is large enough.

### Example 2

[[example 2]]

All values together give only 4.

## Limits

- 1 ≤ target ≤ 10^9
- 1 ≤ nums.length ≤ 100,000
- 1 ≤ nums[i] ≤ 10,000

[[try-first]]

## Understand it first

All numbers are positive. So a longer part always has a larger sum, and a shorter part a smaller one. This means that you never have to start again from zero.

## The limit that decides

All values are at least 1. That is the only reason why shrinking on the left always lowers the sum. Look for this word in every window problem.

## Start simple: brute force

[[cost O(n²) | O(1)]]

From every start, go right until the sum is enough. With many small values every start walks far.

```js
function minSubArrayLen(target, nums) {
  let best = Infinity;
  for (let i = 0; i < nums.length; i++)
    for (let j = i, sum = 0; j < nums.length; j++) {
      sum += nums[j];
      if (sum >= target) { best = Math.min(best, j - i + 1); break; }
    }
  return best === Infinity ? 0 : best;
}
```

```py
def minSubArrayLen(target, nums):
    n = len(nums)
    for size in range(1, n + 1):
        if any(sum(nums[i:i + size]) >= target for i in range(n - size + 1)):
            return size
    return 0
```

## A better way

[[cost O(n log n) | O(n)]]

Write down the running sums. They only grow. For each start you can find the first good end with binary search.

## The best way: the key idea

[[cost O(n) | O(1)]]

Move the right end forward and add the values. As soon as the sum is enough, this window is a candidate. Then try to make it shorter: take values away on the left as long as the sum stays large enough.

## The solution, step by step

1. Start with an empty window.
1. Add the next value on the right.
1. While the sum is at least the target, note the length and remove the leftmost value.
1. At the end return the best length, or 0.

## The full code

```js
function minSubArrayLen(target, nums) {
  let best = Infinity, sum = 0, left = 0;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}
```

```py
def minSubArrayLen(target, nums):
    best = len(nums) + 1
    total = left = 0
    for right, value in enumerate(nums):
        total += value
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return best if best <= len(nums) else 0
```

```cpp
int minSubArrayLen(int target, vector<int>& nums) {
    int best = INT_MAX, left = 0;
    long long sum = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        sum += nums[right];
        while (sum >= target) {
            best = min(best, right - left + 1);
            sum -= nums[left++];
        }
    }
    return best == INT_MAX ? 0 : best;
}
```

## Walk through an example

Take target 7 and `[2, 3, 1, 2, 4, 3]`.
1. 2 + 3 + 1 + 2 = 8: length 4. Remove the 2: the sum is 6.
1. Add 4: 10, length 4. Remove 3: 7, length 3. Remove 1: 6.
1. Add 3: 9, length 3. Remove 2: 7, length **2**. Remove 4: 3.
1. The answer is 2.

## Why it works, and what it costs

The inner loop looks expensive, but `left` only moves forward. Each value enters once and leaves once: at most 2n steps.

## What stays true at every step

After the inner loop, the sum is below the target. So for the current right end, every window that starts at `left` or later is too small, and all better starts were already counted.

## Common mistakes

- Using `if` in place of `while` for shrinking. One new large value can allow many removals.
- Returning the length of the array when nothing fits. The answer is 0.
- Using this with negative numbers.

## An input that breaks a tempting shortcut

`target = 3`, `nums = [1, 1, 4]`. With `if` in place of `while` you note length 3 once, remove a single 1, and end with the answer 3. The right answer is **1**.

## What the interviewer asks next

- **And with negative numbers?** The window breaks, because removing a value can raise the sum. Use running sums with a deque (problem 862).
- **The longest part with a sum of at most k?** Shrink while it is broken, and measure after shrinking.

## Remember this

At least, shortest, positive: grow, then shrink while it still holds.

## Similar problems to practise

- [Minimum Window Substring](/problems/minimum-window-substring) (hard). The same movement, with a count of letters instead of a sum.
- [Shortest Subarray with Sum at Least K](https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/) (hard). Values can be negative. Then the window fails, and a deque helps.
- [Longest Substring Without Repeating Characters](/problems/longest-substring-without-repeating-characters) (medium). The opposite goal: the longest window that is still fine.
