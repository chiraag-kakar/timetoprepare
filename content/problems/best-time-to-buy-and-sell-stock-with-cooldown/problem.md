## The problem

You are given an array `prices`. `prices[i]` is the price of a share on day i. You may buy and sell as often as you like, but there are two rules:

- You can own **at most one share** at a time. You must sell before you buy again.
- After you sell, you have to **pause for one day**. So you cannot buy on the day directly after a sale.

Return the largest possible profit.

## Examples

### Example 1

[[example 1]]

Buy at 1, sell at 2, pause, buy at 0, sell at 2. The profit is 1 + 2 = 3.

### Example 2

[[example 2]]

With only one day you cannot make a profit.

## Limits

- 1 ≤ prices.length ≤ 5000
- 0 ≤ prices[i] ≤ 1000

[[try-first]]

## Understand it first

On each evening you are in exactly one of three **states**: you hold a share, you have sold one today, or you hold nothing and are free. For each state, remember the best amount of money you can have in it. The next day changes these three numbers according to fixed rules. This way of thinking is called a state machine, and it solves all problems of the stock family.

## The limit that decides

After a sale you must wait one day. So one state is not enough.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Each day try "do nothing" and "trade": O(2ⁿ).

```js
function maxProfit(prices) {
  const go = (day, holding) => {
    if (day >= prices.length) return 0;
    const wait = go(day + 1, holding);
    const trade = holding ? prices[day] + go(day + 2, false) : go(day + 1, true) - prices[day];
    return Math.max(wait, trade);
  };
  return go(0, false);
}
```

## A better way

[[cost O(n) | O(n)]]

Recursion with a notebook on (day, do I hold a share?). After a sale, continue with the day after tomorrow. O(n) time and memory.

```js
function maxProfit(prices) {
  const memo = new Map();
  const go = (day, holding) => {
    if (day >= prices.length) return 0;
    const key = day * 2 + (holding ? 1 : 0);
    if (memo.has(key)) return memo.get(key);
    const wait = go(day + 1, holding);
    const trade = holding ? prices[day] + go(day + 2, false) : go(day + 1, true) - prices[day];
    memo.set(key, Math.max(wait, trade));
    return memo.get(key);
  };
  return go(0, false);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Three variables are enough, with these rules for a new day with the price p. **sold** = holding + p, because you can only sell if you held a share. **holding** = the larger of the old holding and resting - p, so you keep the share or buy one, and you may buy only out of the free state. **resting** = the larger of the old resting and the old sold, because the pause is over after one day.

## The solution, step by step

1. Set holding = sold = minus infinity (not possible yet), resting = 0.
1. For each price: save the old sold as `before`.
1. sold = holding + price.
1. holding = the larger of holding and resting - price.
1. resting = the larger of resting and before.
1. Return the larger of sold and resting.

## The full code

```js
function maxProfit(prices) {
  let holding = -Infinity, sold = -Infinity, resting = 0;
  for (const price of prices) {
    const before = sold;
    sold = holding + price;
    holding = Math.max(holding, resting - price); // buy only after resting
    resting = Math.max(resting, before);
  }
  return Math.max(sold, resting);
}
```

```py
def maxProfit(prices):
    holding = sold = float('-inf')
    resting = 0
    for price in prices:
        # the right side is computed first, so all values are yesterday's
        holding, sold, resting = (
            max(holding, resting - price),  # buy only after resting
            holding + price,
            max(resting, sold),
        )
    return max(sold, resting)
```

```cpp
int maxProfit(vector<int>& prices) {
    int holding = -1e9, sold = -1e9, resting = 0;
    for (int price : prices) {
        int before = sold;
        sold = holding + price;
        holding = max(holding, resting - price); // buy only after resting
        resting = max(resting, before);
    }
    return max(sold, resting);
}
```

## Walk through an example

Take prices = [1, 2, 3, 0, 2].
1. Price 1: holding = -1, resting = 0.
1. Price 2: sold = 1, holding = -1, resting = 0.
1. Price 3: sold = 2, holding = -1, resting = 1.
1. Price 0: sold = -1, holding = 1 (1 - 0), resting = 2.
1. Price 2: sold = 1 + 2 = 3, holding = 1, resting = 2. The answer is 3.

## Why it works, and what it costs

One pass with three numbers: O(n) time and O(1) memory.

## What stays true at every step

Each day ends in exactly one of three states: a share in hand, just sold, or free. For each one, only the best value counts. You may buy only from "free", so the break is built in.

## Common mistakes

- Buying from `sold`. This ignores the pause.
- Using values of today where you need the values of yesterday. This is why `before` is saved.
- Returning holding. A share that you still own is not profit.

## An input that breaks a tempting shortcut

`prices = [1,3,2,5]`. Without the break, you would earn 5, taking every rise. The right answer is **4**. When updating, all three new values must be calculated from the **old** ones.

## What the interviewer asks next

- **A longer pause?** Look further back: store the best of each day.
- **A fee in place of a pause?** Two states are enough. Subtract the fee when selling.

## Remember this

Name the states, write one rule for each, and move all of them forward day by day.

## Similar problems to practise

- [Best Time to Buy and Sell Stock with Transaction Fee](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-transaction-fee/) (medium). Two modes, with the fee paid on selling.
- [Best Time to Buy and Sell Stock IV](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/) (hard). At most k trades: one pair of modes per trade.
- [Best Time to Buy and Sell Stock III](/problems/best-time-to-buy-and-sell-stock-iii) (hard). k = 2.
- [Paint House](https://leetcode.com/problems/paint-house/) (medium). The mode is the last colour used.
- [Maximum Number of Points with Cost](https://leetcode.com/problems/maximum-number-of-points-with-cost/) (medium). The mode is the last column.
