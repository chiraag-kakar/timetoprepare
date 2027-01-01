## The problem

There are `n` children standing in a line. Each child has a rating, given in the array `ratings`. You hand out candies according to two rules:

- Each child gets **at least one** candy.
- A child with a **higher rating than a direct neighbour** gets **more** candies than this neighbour.

Return the smallest total number of candies you need.

## Examples

### Example 1

[[example 1]]

Give 2, 1 and 2 candies. Both outer children have a higher rating than the one in the middle.

### Example 2

[[example 2]]

Give 1, 2 and 1 candies. The third child has the same rating as the second, and for equal ratings there is no rule. So one candy is enough.

## Limits

- 1 ≤ n ≤ 20,000
- 0 ≤ ratings[i] ≤ 20,000

[[try-first]]

## Understand it first

Each child has two neighbours, and it is confusing to think about both at the same time. So separate the two rules. Rule L: "If I am better than my **left** neighbour, I get more than they do." Rule R: the same for the **right** neighbour. Each of them alone is very easy. You only have to combine them at the end.

## The limit that decides

20,000 children: repeating until nothing changes can take n² steps.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Give everybody one candy. Then go through the line and repair each pair that breaks a rule. Repeat until nothing changes. For a long falling line, you need n rounds: O(n²).

```js
function candy(ratings) {
  const give = ratings.map(() => 1);
  for (let changed = true; changed; ) {
    changed = false;
    ratings.forEach((r, i) => {
      for (const j of [i - 1, i + 1])
        if (r > ratings[j] && give[i] <= give[j]) {
          give[i] = give[j] + 1;
          changed = true;
        }
    });
  }
  return give.reduce((a, b) => a + b, 0);
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Go through the line twice. From left to right, fulfil rule L: if the rating is higher than on the left, give one more than the left child has. From right to left, fulfil rule R in the same way. In this second pass, take the **larger** of the present value and the newly needed value. So rule L stays fulfilled.

## The solution, step by step

1. Create an array `give` filled with 1.
1. From left to right: if ratings[i] > ratings[i - 1], set give[i] = give[i - 1] + 1.
1. From right to left: if ratings[i] > ratings[i + 1], set give[i] to the larger of give[i] and give[i + 1] + 1.
1. Return the sum.

## The full code

```js
function candy(ratings) {
  const n = ratings.length, give = new Array(n).fill(1);
  for (let i = 1; i < n; i++)
    if (ratings[i] > ratings[i - 1]) give[i] = give[i - 1] + 1;
  for (let i = n - 2; i >= 0; i--)
    if (ratings[i] > ratings[i + 1]) give[i] = Math.max(give[i], give[i + 1] + 1);
  return give.reduce((a, b) => a + b, 0);
}
```

```py
def candy(ratings):
    n = len(ratings)
    give = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            give[i] = give[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            give[i] = max(give[i], give[i + 1] + 1)
    return sum(give)
```

```cpp
int candy(vector<int>& ratings) {
    int n = ratings.size();
    vector<int> give(n, 1);
    for (int i = 1; i < n; i++)
        if (ratings[i] > ratings[i - 1]) give[i] = give[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (ratings[i] > ratings[i + 1]) give[i] = max(give[i], give[i + 1] + 1);
    return accumulate(give.begin(), give.end(), 0);
}
```

## Walk through an example

Take ratings [1, 3, 2, 1].
1. Start: [1, 1, 1, 1].
1. Left to right: 3 > 1, so [1, 2, 1, 1]. The others are falling.
1. Right to left: 2 > 1, so the third gets 2. Then 3 > 2, so the second gets the larger of 2 and 3, which is 3.
1. Result: [1, 3, 2, 1], the sum is 7.

## Why it works, and what it costs

Two passes: O(n) time, and O(n) memory for the array. The solution is the smallest possible, because each value is exactly the length of the longest falling line on the left or right of the child, and fewer candies would break a rule.

## What stays true at every step

After the first pass, everybody with a better mark than their **left** neighbour has more than this neighbour. The second pass only raises values, and only as far as necessary. The maximum of both needs satisfies both rules, and with less, one would be broken. So it is the minimum.

## Common mistakes

- Overwriting in the second pass and not taking the larger value.
- Giving equal neighbours the same number. The task does not require it, and it costs more.

## An input that breaks a tempting shortcut

`ratings = [1,2,3,4,1]`. If the second pass overwrites the value and does not take the maximum, you count 9. The right answer is **11**: the child with the 4 needs more than the longer side, and that is the left one.

## What the interviewer asks next

- **With O(1) memory?** Count rising and falling stretches. The top belongs to the longer one.
- **They stand in a circle?** Begin at a child with the smallest value.

## Remember this

If there are rules for the left and the right side, handle each side in its own pass and take the maximum.

## Similar problems to practise

- [Trapping Rain Water](/problems/trapping-rain-water) (hard). Two sweeps with maximums.
- [Product of Array Except Self](/problems/product-of-array-except-self) (medium). Two sweeps with products.
- [Increasing Triplet Subsequence](https://leetcode.com/problems/increasing-triplet-subsequence/) (medium). Remember the best small values so far.
- [Wiggle Subsequence](https://leetcode.com/problems/wiggle-subsequence/) (medium). Count direction changes.
