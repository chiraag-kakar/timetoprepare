## The problem

You are given an array of non-negative integers `nums` and an integer `k`.

Cut the array into exactly `k` pieces. Each piece must be a part of the array without gaps, and it must contain at least one element. Each piece has a sum. Choose the cuts so that the **largest of these sums is as small as possible**, and return this largest sum.

## Examples

### Example 1

[[example 1]]

The best cut gives [7, 2, 5] with the sum 14 and [10, 8] with the sum 18. The largest is 18. Each other cut has a larger maximum.

### Example 2

[[example 2]]

[1, 2, 3] has the sum 6 and [4, 5] has the sum 9.

## Limits

- 1 ≤ nums.length ≤ 1000
- 0 ≤ nums[i] ≤ 1,000,000
- 1 ≤ k ≤ min(50, nums.length)

[[try-first]]

## Understand it first

Imagine k workers who must read the pages of a book. The pages stay in order, and each worker gets a section. The work is finished when the busiest worker is finished. Finding the best division directly is hard. But the reversed question is easy: "If nobody may read more than 18 pages, how many workers do I need?"

## The limit that decides

The sum is at most a billion: about 30 guesses are enough.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Try each way of placing k - 1 cuts. The number of ways grows enormously.

```js
function splitArray(nums, k) {
  const go = (start, parts) => {
    if (parts === 1) return nums.slice(start).reduce((a, b) => a + b, 0);
    let best = Infinity, sum = 0;
    for (let i = start; i <= nums.length - parts; i++) {
      sum += nums[i];
      best = Math.min(best, Math.max(sum, go(i + 1, parts - 1)));
    }
    return best;
  };
  return go(0, k);
}
```

## A better way

[[cost O(n²·k) | O(n·k)]]

Dynamic programming: let best(i, j) be the best result for the first i numbers with j pieces. Try each position for the last cut. This takes about n² · k steps. It is correct, but slower and harder to write.

```js
function splitArray(nums, k) {
  const n = nums.length, prefix = [0];
  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);
  let dp = prefix.map((sum, i) => (i ? sum : 0)); // one part
  for (let parts = 2; parts <= k; parts++) {
    const next = new Array(n + 1).fill(Infinity);
    for (let i = parts; i <= n; i++)
      for (let j = parts - 1; j < i; j++)
        next[i] = Math.min(next[i], Math.max(dp[j], prefix[i] - prefix[j]));
    dp = next;
  }
  return dp[n];
}
```

## The best way: the key idea

[[cost O(n log sum) | O(1)]]

**Search for the answer with binary search.** Choose a limit for the sum. Fill the first piece as long as it stays below the limit, then begin the next one, and count the pieces. If you need at most k pieces, the limit works and perhaps a smaller one does too. If you need more, the limit is too small.

## The solution, step by step

1. The smallest possible limit is the largest single number, because each number must fit somewhere.
1. The largest possible limit is the sum of all numbers.
1. Test the middle: count how many pieces are necessary with this limit.
1. If the count is at most k, set hi = mid, otherwise lo = mid + 1.
1. When lo = hi, this is the answer.

## The full code

```js
function splitArray(nums, k) {
  const partsNeeded = limit => {
    let parts = 1, sum = 0;
    for (const x of nums) {
      if (sum + x > limit) {
        parts++;
        sum = 0;
      }
      sum += x;
    }
    return parts;
  };
  let lo = Math.max(...nums), hi = nums.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (partsNeeded(mid) <= k) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
```

```py
def splitArray(nums, k):
    def parts_needed(limit):
        parts, total = 1, 0
        for x in nums:
            if total + x > limit:
                parts += 1
                total = 0
            total += x
        return parts

    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if parts_needed(mid) <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
```

```cpp
int partsNeeded(vector<int>& nums, int limit) {
    int parts = 1, sum = 0;
    for (int x : nums) {
        if (sum + x > limit) {
            parts++;
            sum = 0;
        }
        sum += x;
    }
    return parts;
}

int splitArray(vector<int>& nums, int k) {
    int lo = *max_element(nums.begin(), nums.end());
    int hi = accumulate(nums.begin(), nums.end(), 0);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (partsNeeded(nums, mid) <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
```

## Walk through an example

Take `[7, 2, 5, 10, 8]` and k = 2. The range goes from 10 to 32.
1. Limit 21: [7, 2, 5], then [10, 8]. Two pieces: works. hi = 21.
1. Limit 15: [7, 2, 5], [10], [8]. Three pieces: too many. lo = 16.
1. Limit 18: [7, 2, 5], [10, 8]. Works. hi = 18.
1. Limit 17: [7, 2, 5], [10], [8]. Too many. lo = 18. The answer is 18.

## Why it works, and what it costs

Each test reads n numbers, and there are about log(sum) tests: O(n · log sum) time, O(1) memory. What if a limit needs fewer than k pieces? You can always cut a piece again, and the sums only get smaller. So "at most k" is the right test.

## What stays true at every step

With a larger limit, you never need more parts. So the answers to "are k parts enough?" are first only no and then only yes, and the search looks for the first yes. Filling each part as far as possible is right, because an earlier cut never makes the rest shorter.

## Common mistakes

- Starting lo at 0. A limit below the largest number is impossible.
- Counting one piece too few. Start with 1, because the first piece is already open.

## An input that breaks a tempting shortcut

`nums = [1,9]`, `k = 2`. If the search starts at 0, the check accepts the limit 1: it opens a second part for the 9 and does not notice that the 9 alone is already too large. So begin the search at the largest number. The right answer is **9**.

## What the interviewer asks next

- **With dynamic programming?** Yes, O(k · n²). It is slower, but also works for other costs.
- **Return the parts?** Cut greedily with the limit that was found.

## Remember this

"Make the largest as small as possible" is a signal: guess a limit, check it greedily, and use binary search.

## Similar problems to practise

- [Capacity To Ship Packages Within D Days](/problems/capacity-to-ship-packages-within-d-days) (medium). The same code with new words.
- [Divide Chocolate](https://leetcode.com/problems/divide-chocolate/) (hard). Maximise the minimum instead.
- [Minimized Maximum of Products Distributed to Any Store](https://leetcode.com/problems/minimized-maximum-of-products-distributed-to-any-store/) (medium). The check uses ceiling division.
- [Minimize Max Distance to Gas Station](https://leetcode.com/problems/minimize-max-distance-to-gas-station/) (hard). The answer is a decimal: loop a fixed number of times.
- [Path With Minimum Effort](https://leetcode.com/problems/path-with-minimum-effort/) (medium). The check is a graph search.
