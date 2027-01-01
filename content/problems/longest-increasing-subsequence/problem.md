## The problem

You are given an array `nums` of integers. Return the length of the longest **strictly increasing subsequence**.

You get a subsequence by leaving out some elements, or none, without changing the order of the others. The chosen elements do not have to be neighbours. Strictly increasing means that each one is larger than the one before, so equal numbers do not count.

As an extra task: can you do it in O(n log n)?

## Examples

### Example 1

[[example 1]]

One longest subsequence is 2, 3, 7, 101. Its length is 4.

### Example 2

[[example 2]]

0, 1, 2, 3 has the length 4.

## Limits

- 1 ≤ nums.length ≤ 2500
- -10,000 ≤ nums[i] ≤ 10,000

[[try-first]]

## Understand it first

Think about each number as the **last** element of a subsequence. The number before it must stand earlier in the array and must be smaller. If you know the best length for all earlier numbers, you take the best of the smaller ones and add 1.

## The limit that decides

2,500 values: n² passes, too. The follow-up is n log n.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

For each number, decide whether to take it or skip it: O(2ⁿ).

```js
function lengthOfLIS(nums) {
  const go = (i, last) => {
    if (i === nums.length) return 0;
    const skip = go(i + 1, last);
    return nums[i] > last ? Math.max(skip, 1 + go(i + 1, nums[i])) : skip;
  };
  return go(0, -Infinity);
}
```

```py
def lengthOfLIS(nums):
    def go(i, last):
        if i == len(nums):
            return 0
        best = go(i + 1, last)  # skip it
        if last is None or nums[i] > last:
            best = max(best, 1 + go(i + 1, nums[i]))  # take it
        return best

    return go(0, None)
```

```cpp
int go(vector<int>& nums, int i, int last) { // last: position of the last taken number, or -1
    if (i == nums.size()) return 0;
    int best = go(nums, i + 1, last); // skip it
    if (last < 0 || nums[i] > nums[last]) best = max(best, 1 + go(nums, i + 1, i)); // take it
    return best;
}

int lengthOfLIS(vector<int>& nums) { return go(nums, 0, -1); }
```

## A better way

[[cost O(n²) | O(n)]]

`best[i]` is the longest length that ends exactly at number i. For each i, look at all earlier j with a smaller number: best[i] = 1 + the largest best[j]. The answer is the largest value of all. This is O(n²) and good enough for 2,500 numbers. It is also the version you should be able to write without thinking.

```js
function lengthOfLIS(nums) {
  const best = nums.map(() => 1);
  for (let i = 0; i < nums.length; i++)
    for (let j = 0; j < i; j++)
      if (nums[j] < nums[i]) best[i] = Math.max(best[i], best[j] + 1);
  return Math.max(...best);
}
```

```py
def lengthOfLIS(nums):
    best = [1] * len(nums)  # best[i]: longest climb that ends at i
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                best[i] = max(best[i], best[j] + 1)
    return max(best, default=0)
```

```cpp
int lengthOfLIS(vector<int>& nums) {
    vector<int> best(nums.size(), 1); // best[i]: longest climb that ends at i
    int longest = 0;
    for (int i = 0; i < nums.size(); i++) {
        for (int j = 0; j < i; j++)
            if (nums[j] < nums[i]) best[i] = max(best[i], best[j] + 1);
        longest = max(longest, best[i]);
    }
    return longest;
}
```

## The best way: the key idea

[[cost O(n log n) | O(n)]]

Imagine you build several lines and remember for each length only the **smallest last number**. A small last number is best, because more numbers can still follow it. `tails[k]` is the smallest possible end of an increasing line with the length k + 1. This list is always sorted. So you can find with **binary search** where a new number belongs: it replaces the first end that is not smaller than it. If there is none, the list grows by one.

## The solution, step by step

1. Start with an empty list tails.
1. For each number x: find with binary search the first position whose value is >= x.
1. Write x to this position. If the position is at the end, the list becomes longer.
1. Return the length of tails.

## The full code

```js
function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let lo = 0, hi = tails.length; // first tail >= x
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x; // replaces a tail, or grows the list
  }
  return tails.length;
}
```

```py
from bisect import bisect_left

def lengthOfLIS(nums):
    tails = []
    for x in nums:
        i = bisect_left(tails, x)  # first tail >= x
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
```

```cpp
int lengthOfLIS(vector<int>& nums) {
    vector<int> tails;
    for (int x : nums) {
        auto it = lower_bound(tails.begin(), tails.end(), x); // first tail >= x
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}
```

## Walk through an example

Take nums = [10, 9, 2, 5, 3, 7, 101, 18].
1. 10: [10]. 9: [9]. 2: [2]. Each replaces the previous one.
1. 5: [2, 5]. 3: [2, 3], because 3 is a better end for the length 2.
1. 7: [2, 3, 7]. 101: [2, 3, 7, 101]. 18: [2, 3, 7, 18].
1. The length is 4.

## Why it works, and what it costs

There are n numbers with one binary search each: O(n log n) time. tails needs O(n) memory.

## What stays true at every step

`tails` always rises. A number replaces the first value that is not smaller. This changes no length, but makes it easier to continue. The list itself is **not** a subsequence, only its length is right.

## Common mistakes

- Believing that tails is the subsequence. It can contain a mixture that never appears in this order. Only its length is correct.
- Searching for "larger than x" in place of "at least x". This would allow equal numbers.

## An input that breaks a tempting shortcut

`nums = [3,5,1]`. At the end, `tails` contains [1,5]. These two numbers never appear in this order. The length **2** is right all the same. For the sequence itself, you also have to remember a predecessor for each number.

## What the interviewer asks next

- **Return the sequence?** Store for each value its place and its predecessor.
- **Equal values allowed?** Search for the first larger one in place of the first that is not smaller.

## Remember this

Remember the smallest end for each length. A small end leaves the most room.

## Similar problems to practise

- [Number of Longest Increasing Subsequence](https://leetcode.com/problems/number-of-longest-increasing-subsequence/) (medium). Keep a count next to each length.
- [Russian Doll Envelopes](https://leetcode.com/problems/russian-doll-envelopes/) (hard). Sort width up and height down, then LIS on height.
- [Longest String Chain](https://leetcode.com/problems/longest-string-chain/) (medium). "Fits after" means adding one letter.
- [Largest Divisible Subset](https://leetcode.com/problems/largest-divisible-subset/) (medium). "Fits after" means divisible.
- [Longest Common Subsequence](/problems/longest-common-subsequence) (medium). Two sequences instead of one.
- [Maximum Length of Pair Chain](https://leetcode.com/problems/maximum-length-of-pair-chain/) (medium). The greedy cousin.
