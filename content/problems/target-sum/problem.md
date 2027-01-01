## The problem

You have a list of numbers that are not negative. Put `+` or `-` before each of them and calculate the result. Return in how many ways the result is exactly `target`.

## Examples

### Example 1

[[example 1]]

Exactly one of the five 1s gets a minus. There are five ways to choose it.

### Example 2

[[example 2]]

Only +1 works.

## Limits

- 1 ≤ nums.length ≤ 20
- 0 ≤ nums[i] ≤ 1,000, and the sum is at most 1,000
- -1,000 ≤ target ≤ 1,000

[[try-first]]

## Understand it first

All numbers with a plus form one group, all with a minus the other. Call the sums `plus` and `minus`. Two facts are known: `plus + minus = total` and `plus - minus = target`. Add them: `2 · plus = total + target`. So `plus` is fixed.

## The limit that decides

“The sum is at most 1,000” is the limit that allows a table indexed by sums. Without it, only the list length of 20 would help.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Each number has two signs, so 2ⁿ ways. With 20 numbers that is about a million. It passes, but the next number doubles it.

```js
function findTargetSumWays(nums, target) {
  const go = (i, sum) => i === nums.length ? Number(sum === target) : go(i + 1, sum + nums[i]) + go(i + 1, sum - nums[i]);
  return go(0, 0);
}
```

```py
def findTargetSumWays(nums, target):
    def go(i, total):
        if i == len(nums):
            return int(total == target)
        return go(i + 1, total + nums[i]) + go(i + 1, total - nums[i])
    return go(0, 0)
```

## The best way: the key idea

[[cost O(n · sum) | O(sum)]]

Now the question is: in how many ways can you choose numbers with the sum `goal = (total + target) / 2`? This is the knapsack where each item is used at most once. If `total + target` is odd or the target is too far away, the answer is 0.

## The solution, step by step

1. Calculate the total and the goal. Return 0 if the goal is not possible.
1. `ways[0] = 1`.
1. For each number, go over the sums from `goal` down to the number.
1. `ways[s] += ways[s - x]`.
1. Return `ways[goal]`.

## The full code

```js
function findTargetSumWays(nums, target) {
  const total = nums.reduce((a, b) => a + b, 0), goal = (total + target) / 2;
  if (Math.abs(target) > total || !Number.isInteger(goal)) return 0;
  const ways = new Array(goal + 1).fill(0);
  ways[0] = 1;
  for (const x of nums)
    for (let s = goal; s >= x; s--) ways[s] += ways[s - x]; // backwards: each number once
  return ways[goal];
}
```

```py
def findTargetSumWays(nums, target):
    total = sum(nums)
    if abs(target) > total or (total + target) % 2:
        return 0
    goal = (total + target) // 2
    ways = [1] + [0] * goal
    for x in nums:
        for s in range(goal, x - 1, -1):  # backwards: each number once
            ways[s] += ways[s - x]
    return ways[goal]
```

```cpp
int findTargetSumWays(vector<int>& nums, int target) {
    int total = accumulate(nums.begin(), nums.end(), 0);
    if (abs(target) > total || (total + target) % 2) return 0;
    int goal = (total + target) / 2;
    vector<int> ways(goal + 1, 0);
    ways[0] = 1;
    for (int x : nums)
        for (int s = goal; s >= x; s--) ways[s] += ways[s - x]; // backwards: each number once
    return ways[goal];
}
```

## Walk through an example

Take five 1s and target 3. The total is 5, the goal is (5 + 3) / 2 = 4.
1. In how many ways can you choose four of five 1s? 5.

## Why it works, and what it costs

One addition for each pair of number and sum. 20 numbers and at most 1,000 sums: 20,000 steps in place of a million.

## What stays true at every step

After each number, `ways[s]` counts the subsets of the numbers so far with the sum s.

## Common mistakes

- Going forwards. Then a number can be used twice.
- Forgetting the odd case. Then the index is 4.5.
- Skipping zeros. A zero can have a plus or a minus, and both count.

## An input that breaks a tempting shortcut

`nums = [0, 0, 1]`, `target = 1`. If you leave out the zeros, you get 1. The right answer is **4**: each zero has two signs.

## What the interviewer asks next

- **The numbers are huge, but there are only 40?** Split them into two halves with 2²⁰ sums each, and match them with a hash map.
- **Also multiplication signs?** Then the trick is gone. Use a map from result to number of ways.

## Remember this

Two groups with a known sum and difference: one group decides everything.

## Similar problems to practise

- [Partition Equal Subset Sum](/problems/partition-equal-subset-sum) (medium). Is there any subset with half of the sum?
- [Coin Change II](/problems/coin-change-ii) (medium). Each coin as often as you like.
- [Last Stone Weight II](https://leetcode.com/problems/last-stone-weight-ii/) (medium). Make the two sides as equal as possible.
