## The problem

You plan to rob houses along a street. `nums[i]` is the amount of money in house i. There is only one problem: neighbouring houses share an alarm. If you rob **two houses next to each other** in the same night, the alarm goes off.

Return the largest amount of money you can take without setting off the alarm.

## Examples

### Example 1

[[example 1]]

Take the houses with 1 and 3. The sum is 4.

### Example 2

[[example 2]]

Take the houses with 2, 9 and 1. The sum is 12.

## Limits

- 1 ≤ nums.length ≤ 100
- 0 ≤ nums[i] ≤ 400

[[try-first]]

## Understand it first

Stand in front of a house and ask: take it or skip it? If you take it, you must have skipped the house before, so you add its money to the best result **up to two houses ago**. If you skip it, you keep the best result **up to the previous house**. You simply take the larger of the two.

## The limit that decides

Values are never negative, so taking is never harmful in itself.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Try both decisions at each house with recursion. This gives up to 2ⁿ ways.

```js
function rob(nums) {
  const from = i => (i >= nums.length ? 0 : Math.max(from(i + 1), nums[i] + from(i + 2)));
  return from(0);
}
```

## A better way

[[cost O(n) | O(n)]]

Create a table in which best[i] is the best result for the first houses up to i: best[i] = max(best[i - 1], best[i - 2] + nums[i]). Each house is decided once: O(n) time and memory.

```js
function rob(nums) {
  const best = [];
  nums.forEach((x, i) => (best[i] = Math.max(best[i - 1] || 0, (best[i - 2] || 0) + x)));
  return best[nums.length - 1];
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

The formula only looks back at two values. So keep only `twoBack` and `oneBack`, and move both forward at each house.

## The solution, step by step

1. Set twoBack = 0 and oneBack = 0.
1. For each house with the money x: calculate the new value max(oneBack, twoBack + x).
1. Then twoBack becomes the old oneBack, and oneBack becomes the new value.
1. Return oneBack.

## The full code

```js
function rob(nums) {
  let twoBack = 0, oneBack = 0;
  for (const x of nums) [twoBack, oneBack] = [oneBack, Math.max(oneBack, twoBack + x)];
  return oneBack;
}
```

```py
def rob(nums):
    two_back = one_back = 0
    for x in nums:
        two_back, one_back = one_back, max(one_back, two_back + x)
    return one_back
```

```cpp
int rob(vector<int>& nums) {
    int twoBack = 0, oneBack = 0;
    for (int x : nums) {
        int now = max(oneBack, twoBack + x);
        twoBack = oneBack;
        oneBack = now;
    }
    return oneBack;
}
```

## Walk through an example

Take nums = [2, 7, 9, 3, 1].
1. 2: max(0, 0 + 2) = 2.
1. 7: max(2, 0 + 7) = 7.
1. 9: max(7, 2 + 9) = 11.
1. 3: max(11, 7 + 3) = 11. Skip this house.
1. 1: max(11, 11 + 1) = 12. The answer is 12.

## Why it works, and what it costs

One pass: O(n) time and O(1) memory.

## What stays true at every step

After each house, you know two values: the best up to here and the best up to the one before. For the next one, there are only two choices: leave it out (the best up to here) or take it (the one before that, plus its money).

## Common mistakes

- Taking every second house. For [5, 1, 1, 5], the best solution is the first and the last house, with two skipped houses in between.
- Overwriting oneBack before twoBack has its old value.

## An input that breaks a tempting shortcut

`nums = [5,1,1,5]`. Every second house gives at most 6. The right answer is **10**: the first and the last one, with **two** in between left out.

## What the interviewer asks next

- **Which houses?** Keep the table and walk back.
- **At least two houses between?** Look three places back in place of two.

## Remember this

Take or skip: max(the best without me, the best before my neighbour + me).

## Similar problems to practise

- [House Robber II](/problems/house-robber-ii) (medium). Houses in a circle: solve without the first, then without the last.
- [House Robber III](/problems/house-robber-iii) (medium). On a tree: return a pair.
- [Delete and Earn](https://leetcode.com/problems/delete-and-earn/) (medium). Add equal numbers together, then it is this problem.
- [Maximum Alternating Subsequence Sum](https://leetcode.com/problems/maximum-alternating-subsequence-sum/) (medium). Two states: next is added or subtracted.
- [Paint House](https://leetcode.com/problems/paint-house/) (medium). The choice has three colours.
