## The problem

You plan to rob houses again. `nums[i]` is the money in house i. This time the houses stand **in a circle**, so the first and the last house are neighbours too. As before, two neighbouring houses must not be robbed in the same night.

Return the largest amount of money you can take without setting off the alarm.

## Examples

### Example 1

[[example 1]]

The houses with 2 and 2 are neighbours in the circle, so you cannot take both. Take 3.

### Example 2

[[example 2]]

Take 1 and 3. The sum is 4.

## Limits

- 1 ≤ nums.length ≤ 100
- 0 ≤ nums[i] ≤ 1000

[[try-first]]

## Understand it first

The only difference from the first problem is one extra rule: the first and the last house must not **both** be taken. So in each allowed solution, at least one of them is skipped. If you know that one of them is not there at all, the circle is cut open, and you have a normal street again.

## The limit that decides

The first and the last house are neighbours. That is the only new rule.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Try all combinations and also remember whether the first house was taken: O(2ⁿ).

```js
function rob(nums) {
  const n = nums.length;
  const go = (i, tookFirst) => {
    if (i >= n) return 0;
    const skip = go(i + 1, tookFirst);
    if (i === n - 1 && tookFirst && n > 1) return skip;
    return Math.max(skip, nums[i] + go(i + 2, tookFirst || i === 0));
  };
  return go(0, false);
}
```

## A better way

[[cost O(n) | O(n)]]

Solve two normal streets, each with a table: the houses without the first one, and the houses without the last one. The larger result is the answer. This takes O(n) time and memory.

```js
function rob(nums) {
  if (nums.length === 1) return nums[0];
  const row = a => {
    const best = [0, a[0]];
    for (let i = 1; i < a.length; i++) best[i + 1] = Math.max(best[i], best[i - 1] + a[i]);
    return best[a.length];
  };
  return Math.max(row(nums.slice(1)), row(nums.slice(0, -1)));
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

The same two streets, but with only two variables as in "House Robber". Write a small function `row(from, to)` for a normal street and call it twice.

## The solution, step by step

1. If there is only one house, return its money.
1. row(from, to): the solution of "House Robber" for the houses from `from` to `to - 1`.
1. Calculate row(1, n): without the first house.
1. Calculate row(0, n - 1): without the last house.
1. Return the larger one.

## The full code

```js
function rob(nums) {
  const row = (from, to) => { // houses from..to-1 in a straight row
    let twoBack = 0, oneBack = 0;
    for (let i = from; i < to; i++) [twoBack, oneBack] = [oneBack, Math.max(oneBack, twoBack + nums[i])];
    return oneBack;
  };
  if (nums.length === 1) return nums[0];
  return Math.max(row(1, nums.length), row(0, nums.length - 1));
}
```

```py
def rob(nums):
    def row(houses):
        two_back = one_back = 0
        for x in houses:
            two_back, one_back = one_back, max(one_back, two_back + x)
        return one_back

    if len(nums) == 1:
        return nums[0]
    return max(row(nums[1:]), row(nums[:-1]))
```

```cpp
int robRow(vector<int>& nums, int from, int to) { // houses from..to-1 in a straight row
    int twoBack = 0, oneBack = 0;
    for (int i = from; i < to; i++) {
        int now = max(oneBack, twoBack + nums[i]);
        twoBack = oneBack;
        oneBack = now;
    }
    return oneBack;
}

int rob(vector<int>& nums) {
    int n = nums.size();
    if (n == 1) return nums[0];
    return max(robRow(nums, 1, n), robRow(nums, 0, n - 1));
}
```

## Walk through an example

Take nums = [2, 3, 2].
1. Without the first house: [3, 2]. The best is 3.
1. Without the last house: [2, 3]. The best is 3.
1. The answer is 3.

## Why it works, and what it costs

Two passes: O(n) time and O(1) memory. Is something forgotten? Every allowed choice skips the first or the last house, or both, so it is contained in at least one of the two streets.

## What stays true at every step

The first and the last house are never robbed together. So each solution leaves out at least one of the two. Therefore it is contained in "without the first" or in "without the last", and both are the simple problem in a row.

## Common mistakes

- Forgetting the case with one house. Both streets would be empty, and you would return 0.
- Simply subtracting the smaller of the first and last house at the end. This is not correct in general.

## An input that breaks a tempting shortcut

`nums = [7]`. There is only one house. "Without the first" and "without the last" are both empty and give 0. The right answer is **7**. This case has to be treated on its own.

## What the interviewer asks next

- **Why two runs?** One without the first and one without the last house. At least one of them is not used.
- **Only one house?** Both runs would be empty, so check for it.

## Remember this

A circle with one conflict: cut it open in two ways and take the better result.

## Similar problems to practise

- [House Robber](/problems/house-robber) (medium). The straight row.
- [House Robber III](/problems/house-robber-iii) (medium). A tree.
- [Maximum Sum Circular Subarray](https://leetcode.com/problems/maximum-sum-circular-subarray/) (medium). Another circle broken into two cases.
- [Pizza With 3n Slices](https://leetcode.com/problems/pizza-with-3n-slices/) (hard). A circle with a fixed number of picks.
