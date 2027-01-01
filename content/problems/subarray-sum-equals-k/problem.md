## The problem

You are given an array of integers `nums` and an integer `k`. Return the **number** of subarrays whose sum is exactly `k`.

A subarray is a piece of the array without gaps: some elements that stand directly next to each other. It must contain at least one element. Two subarrays at different positions count separately, even if they contain the same numbers. The numbers may be negative or zero.

## Examples

### Example 1

[[example 1]]

The pieces [1, 1] at positions 0 to 1 and at positions 1 to 2 both have the sum 2.

### Example 2

[[example 2]]

[1, 2] has the sum 3, and so has [3] alone.

## Limits

- 1 ≤ nums.length ≤ 20,000
- -1000 ≤ nums[i] ≤ 1000
- -10^7 ≤ k ≤ 10^7

[[try-first]]

## Understand it first

Imagine a car's distance counter. To know how far you drove between two cities, you do not drive the road again. You subtract the counter value at the first city from the value at the second. In the same way, the sum of a piece is the **running total at its end minus the running total just before its beginning**.

## The limit that decides

Values can be negative, so a sliding window fails.

## Start simple: brute force

[[cost O(n³) | O(1)]]

Choose every start and every end, and add up everything between them. That is three nested loops, O(n³), and it adds the same numbers again and again.

```js
function subarraySum(nums, k) {
  let count = 0;
  for (let i = 0; i < nums.length; i++)
    for (let j = i; j < nums.length; j++) {
      let sum = 0;
      for (let t = i; t <= j; t++) sum += nums[t];
      if (sum === k) count++;
    }
  return count;
}
```

```py
def subarraySum(nums, k):
    count = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums) + 1):
            if sum(nums[i:j]) == k:
                count += 1
    return count
```

```cpp
int subarraySum(vector<int>& nums, int k) {
    int count = 0;
    for (int i = 0; i < nums.size(); i++)
        for (int j = i; j < nums.size(); j++) {
            int sum = 0;
            for (int m = i; m <= j; m++) sum += nums[m];
            if (sum == k) count++;
        }
    return count;
}
```

## A better way

[[cost O(n²) | O(1)]]

Fix the start and move the end one step at a time, while adding only the new number to a running sum. Each time the sum equals k, count one. This saves one loop and gives O(n²), which is about 200 million steps for 20,000 numbers.

```js
function subarraySum(nums, k) {
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (sum === k) count++;
    }
  }
  return count;
}
```

```py
def subarraySum(nums, k):
    count = 0
    for i in range(len(nums)):
        total = 0
        for x in nums[i:]:
            total += x
            count += total == k
    return count
```

```cpp
int subarraySum(vector<int>& nums, int k) {
    int count = 0;
    for (int i = 0; i < nums.size(); i++) {
        int sum = 0;
        for (int j = i; j < nums.size(); j++) {
            sum += nums[j];
            if (sum == k) count++;
        }
    }
    return count;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Let `total` be the sum of everything up to the current position. A piece ending here has the sum k exactly when `total - earlier total = k`, so when the earlier total was `total - k`. So the question becomes: **how often have I already seen the total `total - k`?** Keep a map that counts how often each running total has appeared. One lookup tells you how many pieces end at this position.

## The solution, step by step

1. Create a map with one entry: total 0 has been seen once. It stands for the empty start before the first element.
1. Go through the numbers and add each one to `total`.
1. Look up `total - k` in the map and add its count to the result.
1. Then add the current `total` to the map.

## The full code

```js
function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]); // running total -> times seen
  let total = 0, count = 0;
  for (const x of nums) {
    total += x;
    count += seen.get(total - k) || 0;
    seen.set(total, (seen.get(total) || 0) + 1);
  }
  return count;
}
```

```py
from collections import defaultdict

def subarraySum(nums, k):
    seen = defaultdict(int, {0: 1})  # running total -> times seen
    total = count = 0
    for x in nums:
        total += x
        count += seen[total - k]
        seen[total] += 1
    return count
```

```cpp
int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> seen{{0, 1}}; // running total -> times seen
    int total = 0, count = 0;
    for (int x : nums) {
        total += x;
        auto it = seen.find(total - k);
        if (it != seen.end()) count += it->second;
        seen[total]++;
    }
    return count;
}
```

## Walk through an example

Take `[1, 2, 3]` and k = 3. The map starts as {0: 1}.
1. Number 1: total 1. Look up 1 - 3 = -2: not there. Map {0: 1, 1: 1}.
1. Number 2: total 3. Look up 3 - 3 = 0: seen once, so count = 1. This is the piece [1, 2]. Map {0: 1, 1: 1, 3: 1}.
1. Number 3: total 6. Look up 6 - 3 = 3: seen once, so count = 2. This is the piece [3].
1. The answer is 2.

## Why it works, and what it costs

One pass with one lookup and one update per number is O(n) time. The map may hold up to n + 1 totals, so the memory is O(n). A sliding window does not work here: with negative numbers a longer piece can have a smaller sum, so you would not know which side to move.

## What stays true at every step

At each place, the map knows how often each running total appeared **before**. Every earlier total of `total - k` is the beginning of a part that ends here with the sum k. The entry for 0 stands for the empty beginning.

## Common mistakes

- Forgetting the first entry {0: 1}. Then you miss all pieces that begin at index 0.
- Storing the total before looking up. With k = 0, each position would then count an empty piece.
- Storing only whether a total was seen. You need how often.

## An input that breaks a tempting shortcut

`nums = [1,-1,0]`, `k = 0`. A moving window needs positive numbers. With negative ones, it does not know whether it should grow or shrink. The right answer is **3**. Without the entry `0 → 1` at the start, you also miss all parts that begin at the front.

## What the interviewer asks next

- **The longest such part?** Store the first position of each sum in place of its count.
- **The sum divisible by k?** Use the remainders as keys.

## Remember this

The sum of a piece = total now minus total before. So look for the earlier total you need.

## Similar problems to practise

- [Contiguous Array](https://leetcode.com/problems/contiguous-array/) (medium). Turn 0 into -1, then find the longest subarray with sum 0.
- [Subarray Sums Divisible by K](https://leetcode.com/problems/subarray-sums-divisible-by-k/) (medium). Key the map by total mod k.
- [Continuous Subarray Sum](https://leetcode.com/problems/continuous-subarray-sum/) (medium). Mod again, but store the earliest index and need length 2.
- [Path Sum III](/problems/path-sum-iii) (medium). The same map carried down a tree path and undone on the way back.
- [Maximum Size Subarray Sum Equals k](https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/) (medium). Store the first index of each total instead of a count.
- [Number of Submatrices That Sum to Target](https://leetcode.com/problems/number-of-submatrices-that-sum-to-target/) (hard). Fix two rows, then solve this on column sums.
