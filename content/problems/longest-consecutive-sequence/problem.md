## The problem

You are given an array of integers `nums` in no particular order.

Find the longest run of consecutive numbers that you can build from the values in the array, and return its length. Consecutive means that each number is exactly one larger than the one before, like 4, 5, 6, 7. The numbers of the run may stand anywhere in the array and in any order.

Your algorithm must run in O(n) time. This means you are not allowed to sort.

## Examples

### Example 1

[[example 1]]

The numbers 1, 2, 3 and 4 are all in the array, so there is a run of length 4. 100 and 200 are alone.

### Example 2

[[example 2]]

All numbers from 0 to 8 are present, which is a run of length 9. The second 0 does not make it longer.

## Limits

- 0 ≤ nums.length ≤ 100,000
- -10^9 ≤ nums[i] ≤ 10^9

[[try-first]]

## Understand it first

A run is like a chain of houses with consecutive numbers. If you stand at house 1, you ask "is there a house 2? a house 3?" until the answer is no. For this you only need to know which numbers exist, not where they are. That is a question for a set.

## The limit that decides

O(n) is asked for, and that rules out sorting.

## Start simple: brute force

[[cost O(n³) | O(1)]]

Start from each number and look for number + 1 in the array, then number + 2, and so on. Each search reads the entire array, and there may be many searches for each start. That can reach O(n³).

```js
function longestConsecutive(nums) {
  let best = 0;
  for (const start of nums) {
    let end = start;
    while (nums.includes(end + 1)) end++;
    best = Math.max(best, end - start + 1);
  }
  return best;
}
```

```py
def longestConsecutive(nums):
    best = 0
    for start in nums:
        end = start
        while end + 1 in nums:  # scans the whole list
            end += 1
        best = max(best, end - start + 1)
    return best
```

```cpp
int longestConsecutive(vector<int>& nums) {
    int best = 0;
    for (int start : nums) {
        int end = start;
        while (find(nums.begin(), nums.end(), end + 1) != nums.end()) end++; // scans the whole list
        best = max(best, end - start + 1);
    }
    return best;
}
```

## A better way

[[cost O(n log n) | O(n)]]

Sort the array. Now consecutive numbers stand next to each other, and one walk counts the runs. Equal neighbours are skipped, a step of exactly one makes the run longer, and anything else starts a new run. This works well, but sorting costs O(n log n), and the question asks for O(n).

```js
function longestConsecutive(nums) {
  if (!nums.length) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  let best = 1, run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === sorted[i - 1]) continue;
    run = sorted[i] === sorted[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}
```

```py
def longestConsecutive(nums):
    best = run = 0
    last = None
    for x in sorted(nums):
        if x == last:
            continue
        run = run + 1 if last is not None and x == last + 1 else 1
        best = max(best, run)
        last = x
    return best
```

```cpp
int longestConsecutive(vector<int>& nums) {
    if (nums.empty()) return 0;
    sort(nums.begin(), nums.end());
    int best = 1, run = 1;
    for (int i = 1; i < nums.size(); i++) {
        if (nums[i] == nums[i - 1]) continue;
        run = nums[i] == nums[i - 1] + 1 ? run + 1 : 1;
        best = max(best, run);
    }
    return best;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Put all numbers in a **set**, so that "does this number exist?" takes one step. Then use one rule: **count only from the beginning of a run**. A number begins a run exactly when number - 1 does not exist. If it does exist, skip the number, because the run will be counted when you reach its true beginning.

## The solution, step by step

1. Put all numbers in a set. Duplicates disappear by themselves.
1. For each number in the set: if number - 1 is also in the set, skip it.
1. Otherwise it starts a run. Count upwards: while end + 1 is in the set, move `end` forward.
1. The length is end - start + 1. Keep the largest length.

## The full code

```js
function longestConsecutive(nums) {
  const values = new Set(nums);
  let best = 0;
  for (const start of values) {
    if (values.has(start - 1)) continue; // not the start of a run
    let end = start;
    while (values.has(end + 1)) end++;
    best = Math.max(best, end - start + 1);
  }
  return best;
}
```

```py
def longestConsecutive(nums):
    values = set(nums)
    best = 0
    for start in values:
        if start - 1 in values:
            continue  # not the start of a run
        end = start
        while end + 1 in values:
            end += 1
        best = max(best, end - start + 1)
    return best
```

```cpp
int longestConsecutive(vector<int>& nums) {
    unordered_set<int> values(nums.begin(), nums.end());
    int best = 0;
    for (int start : values) {
        if (values.count(start - 1)) continue; // not the start of a run
        int end = start;
        while (values.count(end + 1)) end++;
        best = max(best, end - start + 1);
    }
    return best;
}
```

## Walk through an example

Take `[100, 4, 200, 1, 3, 2]`.
1. 100: 99 does not exist, so it is a start. 101 does not exist. Length 1.
1. 4: 3 exists, so skip it.
1. 200: a start with length 1.
1. 1: 0 does not exist, so it is a start. 2, 3 and 4 exist, 5 does not. Length 4.
1. 3 and 2: both have a smaller neighbour, so skip them. The answer is 4.

## Why it works, and what it costs

It looks like a loop inside a loop, but it is O(n). The inner counting runs only from the start of a run, and each number belongs to one run only. So each number is counted once in the inner loop and visited once in the outer loop, about 2n steps together. The set needs O(n) memory.

## What stays true at every step

You only count from numbers without a left neighbour, so from the **beginning** of a run. Each run has exactly one beginning. So the inner loop visits each number only once over the whole program, although it stands inside another loop.

## Common mistakes

- Leaving out the "does number - 1 exist?" check. The answer stays correct, but for 1, 2, 3, ..., n you would count from every number, and the time becomes O(n²).
- Forgetting the empty array. The answer is then 0.

## An input that breaks a tempting shortcut

`nums = [0,1,1,2]`. After sorting, the 1 appears twice. If you start again whenever the next number is not one larger, you find 2. The right answer is **3**. A set solves this by itself.

## What the interviewer asks next

- **Why is the inner loop not n²?** It starts only at numbers without a predecessor, so each number is walked over once.
- **Numbers arrive one by one?** Keep the length at both ends of each run, and join neighbours.

## Remember this

Do the expensive work only at the true start of each chain, and every item is paid for once.

## Similar problems to practise

- [Longest Harmonious Subsequence](https://leetcode.com/problems/longest-harmonious-subsequence/) (easy). Look up value + 1 in a count map.
- [Contains Duplicate](/problems/contains-duplicate) (easy). The plain "have I seen this" set.
- [Binary Tree Longest Consecutive Sequence](https://leetcode.com/problems/binary-tree-longest-consecutive-sequence/) (medium). The run follows tree edges, so carry its length down.
- [Split Array into Consecutive Subsequences](https://leetcode.com/problems/split-array-into-consecutive-subsequences/) (medium). Greedily extend runs with two maps.
- [Hand of Straights](https://leetcode.com/problems/hand-of-straights/) (medium). Several runs of a fixed length.
