## The problem

You have different positive numbers and may use each as often as you like. Return how many **ordered** lists have the sum `target`. So 1, 3 and 3, 1 count as two.

## Examples

### Example 1

[[example 1]]

1111, 112, 121, 211, 22, 13, 31.

### Example 2

[[example 2]]

9 is too large.

## Limits

- 1 ≤ nums.length ≤ 200, all different
- 1 ≤ target ≤ 1,000
- The answer fits into 32 bits

[[try-first]]

## Understand it first

The name is misleading: these are orders, not groups. Ask for the last number of the list. If it is x, the rest of the list has the sum `target - x`.

## The limit that decides

The target is at most 1,000, so use the sum as the index.

## Start simple: brute force

[[cost O(nᵗ) | O(t)]]

Try each number as the next one. The same rests are calculated again and again.

```py
def combinationSum4(nums, target):
    return 1 if target == 0 else sum(combinationSum4(nums, target - x) for x in nums if x <= target)
```

## The best way: the key idea

[[cost O(target · n) | O(target)]]

`ways[s]` is the number of lists with the sum s. Add up `ways[s - x]` over all numbers x. The empty list has the sum 0, so `ways[0] = 1`.

## The solution, step by step

1. `ways[0] = 1`.
1. For each sum from 1 to target: go over all numbers that fit, and add `ways[sum - x]`.
1. Return `ways[target]`.

## The full code

```js
function combinationSum4(nums, target) {
  const ways = new Array(target + 1).fill(0);
  ways[0] = 1;
  for (let sum = 1; sum <= target; sum++)
    for (const x of nums) if (x <= sum) ways[sum] += ways[sum - x];
  return ways[target];
}
```

```py
def combinationSum4(nums, target):
    ways = [1] + [0] * target
    for total in range(1, target + 1):
        ways[total] = sum(ways[total - x] for x in nums if x <= total)
    return ways[target]
```

```cpp
int combinationSum4(vector<int>& nums, int target) {
    vector<unsigned> ways(target + 1, 0);
    ways[0] = 1;
    for (int sum = 1; sum <= target; sum++)
        for (int x : nums) if (x <= sum) ways[sum] += ways[sum - x];
    return ways[target];
}
```

## Walk through an example

Numbers 1, 2, 3, target 4.
1. ways: 1, 1, 2, 4.
1. For 4: ways[3] + ways[2] + ways[1] = 4 + 2 + 1 = 7.

## Why it works, and what it costs

Each sum looks at each number once.

## What stays true at every step

When you come to a sum, all smaller sums are finished.

## Common mistakes

- Numbers in the outer loop. Then you count groups.
- Numbers that get too large. In C++ the steps in between can overflow, even if the answer fits.

## An input that breaks a tempting shortcut

`nums = [1, 2]`, `target = 3`. With the numbers outside you get 2. The right answer is **3**: 111, 12, 21.

## What the interviewer asks next

- **Negative numbers?** Then lists can be endless: 1, -1, 1, -1. You need a limit on their length.
- **Count both ways in one interview.** Say why swapping the two loops changes the question. This is what the interviewer wants to hear.

## Remember this

Sums outside: the order counts.

## Similar problems to practise

- [Coin Change II](/problems/coin-change-ii) (medium). The order does not count: coins outside.
- [Climbing Stairs](/problems/climbing-stairs) (easy). The same with the numbers 1 and 2.
