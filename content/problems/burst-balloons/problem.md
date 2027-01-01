## The problem

There are `n` balloons in a row. On each one is a number, given in the array `nums`. You burst **all** of them, one after the other.

When you burst balloon i, you get `nums[left] · nums[i] · nums[right]` coins. left and right are the balloons that are neighbours of i **at this moment**. After that, left and right become neighbours. If there is no neighbour on one side, it counts as a balloon with the number 1.

Return the largest number of coins you can get.

## Examples

### Example 1

[[example 1]]

Burst 1, then 5, then 3, then 8: 3·1·5 + 3·5·8 + 1·3·8 + 1·8·1 = 15 + 120 + 24 + 8 = 167.

### Example 2

[[example 2]]

Burst 1 first: 1·1·5 = 5. Then 5: 1·5·1 = 5. Together 10.

## Limits

- 1 ≤ n ≤ 300
- 0 ≤ nums[i] ≤ 100

[[try-first]]

## Understand it first

The difficulty is that each burst changes the neighbours of the others. If you decide which balloon bursts **first**, the left and the right part move together and depend on each other. So turn the question around: which balloon bursts **last**? While it is still there, it separates the left part from the right part like a wall. Now the two parts are independent.

## The limit that decides

300 balloons: n³ is 27 million.

## Start simple: brute force

[[cost O(n!) | O(n)]]

Try all orders: O(n!).

```js
function maxCoins(nums) {
  if (!nums.length) return 0;
  return Math.max(...nums.map((x, i) =>
    (nums[i - 1] ?? 1) * x * (nums[i + 1] ?? 1) + maxCoins(nums.filter((_, j) => j !== i))));
}
```

## A better way

[[cost O(n³) | O(n²)]]

Recursion with a notebook: go(left, right) is the best result for all balloons strictly between left and right. Try each of them as the last one. O(n³) time.

```js
function maxCoins(nums) {
  const a = [1, ...nums, 1], memo = new Map();
  const go = (left, right) => { // balloons strictly between left and right
    const key = left * a.length + right;
    if (memo.has(key)) return memo.get(key);
    let best = 0;
    for (let last = left + 1; last < right; last++)
      best = Math.max(best, a[left] * a[last] * a[right] + go(left, last) + go(last, right));
    memo.set(key, best);
    return best;
  };
  return go(0, a.length - 1);
}
```

## The best way: the key idea

[[cost O(n³) | O(n²)]]

The same calculation as a table. Add a 1 at both ends of the array. If `last` is the last balloon between left and right, all others between them are already gone. So its neighbours are exactly left and right. The result is: best(left, last) + a[left] · a[last] · a[right] + best(last, right). Fill the table from short ranges to long ones, because the long ones need the short ones.

## The solution, step by step

1. Create a = [1, ...nums, 1] and a table dp with 0.
1. For each distance gap from 2 on, and for each left: right = left + gap.
1. For each last between left and right, calculate the sum of the three parts, and store the largest in dp[left][right].
1. Return dp[0][last index].

## The full code

```js
function maxCoins(nums) {
  const a = [1, ...nums, 1], n = a.length;
  const dp = a.map(() => new Array(n).fill(0)); // balloons strictly between left and right
  for (let gap = 2; gap < n; gap++)
    for (let left = 0; left + gap < n; left++) {
      const right = left + gap;
      for (let last = left + 1; last < right; last++)
        dp[left][right] = Math.max(
          dp[left][right],
          dp[left][last] + a[left] * a[last] * a[right] + dp[last][right]
        );
    }
  return dp[0][n - 1];
}
```

```py
def maxCoins(nums):
    a = [1] + nums + [1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]  # balloons strictly between left and right
    for gap in range(2, n):
        for left in range(n - gap):
            right = left + gap
            dp[left][right] = max(
                dp[left][last] + a[left] * a[last] * a[right] + dp[last][right]
                for last in range(left + 1, right)
            )
    return dp[0][-1]
```

```cpp
int maxCoins(vector<int>& nums) {
    vector<int> a{1};
    a.insert(a.end(), nums.begin(), nums.end());
    a.push_back(1);
    int n = a.size();
    vector<vector<int>> dp(n, vector<int>(n, 0)); // balloons strictly between left and right
    for (int gap = 2; gap < n; gap++)
        for (int left = 0; left + gap < n; left++) {
            int right = left + gap;
            for (int last = left + 1; last < right; last++)
                dp[left][right] = max(dp[left][right],
                    dp[left][last] + a[left] * a[last] * a[right] + dp[last][right]);
        }
    return dp[0][n - 1];
}
```

## Walk through an example

Take nums = [1, 5], so a = [1, 1, 5, 1].
1. Only balloon 1 between a[0] and a[2]: 1 · 1 · 5 = 5.
1. Only balloon 5 between a[1] and a[3]: 1 · 5 · 1 = 5.
1. Both: if 1 is last: 5 + 1 · 1 · 1 = 6. If 5 is last: 5 + 1 · 5 · 1 = 10. The answer is 10.

## Why it works, and what it costs

There are about n² ranges with up to n possibilities each: O(n³) time and O(n²) memory. For 300 balloons these are a few million steps.

## What stays true at every step

Think of the balloon k that bursts **last** between l and r. At this moment, everything between is gone, and its neighbours are exactly l and r. So the two sides do not influence each other. If you think of the **first** one, both sides are still connected, and the table does not work.

## Common mistakes

- Choosing the balloon that bursts first. The parts would not be independent.
- Filling the table row by row in the wrong order, so that you read values that do not exist yet.

## An input that breaks a tempting shortcut

`nums = [2,4,3,4]`. Always bursting the balloon that brings the least at the moment, or always the smallest, sounds sensible. With "always the smallest first" you get 76. The right answer is **92**.

## What the interviewer asks next

- **Why ask for the last balloon?** Its neighbours are then fixed. If you ask for the first, both sides depend on each other.
- **Where else?** Joining stones, multiplying matrices: always “the last cut”.

## Remember this

If the parts depend on each other, choose the last step and not the first.

## Similar problems to practise

- [Minimum Cost to Merge Stones](https://leetcode.com/problems/minimum-cost-to-merge-stones/) (hard). Merge neighbours; prefix sums give the cost.
- [Minimum Cost to Cut a Stick](https://leetcode.com/problems/minimum-cost-to-cut-a-stick/) (hard). Choose the first cut; sort the cut points.
- [Minimum Score Triangulation of Polygon](https://leetcode.com/problems/minimum-score-triangulation-of-polygon/) (medium). Choose the third corner.
- [Remove Boxes](https://leetcode.com/problems/remove-boxes/) (hard). Needs a third number in the state.
- [Strange Printer](https://leetcode.com/problems/strange-printer/) (hard). Merge equal ends.
- [Predict the Winner](https://leetcode.com/problems/predict-the-winner/) (medium). Two players take from the ends of a range.
