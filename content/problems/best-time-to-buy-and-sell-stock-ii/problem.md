## The problem

`prices[i]` is the price of a share on day i. On each day you may buy or sell. You can hold at most one share at a time. You may sell and buy again on the same day.

Return the largest profit that is possible.

## Examples

### Example 1

[[example 1]]

Buy at 1, sell at 5: 4. Buy at 3, sell at 6: 3. Together 7.

### Example 2

[[example 2]]

Buy at 1 and sell at 5. It is the same as earning 1 on each of four days.

## Limits

- 1 ≤ prices.length ≤ 30,000
- 0 ≤ price ≤ 10,000

[[try-first]]

## Understand it first

Draw the prices as a line. You want all the rising parts and none of the falling parts. A rise from 1 to 5 is the same as 1 to 2, 2 to 3, 3 to 4, 4 to 5. So you never need to know where a rise begins or ends.

## The limit that decides

Free trades without a limit on their number. If one of the two is missing, this greedy method is wrong.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

On each day decide between trading and waiting. Two choices per day make 2ⁿ ways.

```js
function maxProfit(prices) {
  const go = (day, has) => {
    if (day === prices.length) return 0;
    const trade = has ? prices[day] : -prices[day];
    return Math.max(go(day + 1, has), trade + go(day + 1, !has));
  };
  return go(0, false);
}
```

```py
def maxProfit(prices):
    free, has = 0, -10 ** 9
    for p in prices:
        free, has = max(free, has + p), max(has, free - p)
    return free
```

## A better way

[[cost O(n) | O(1)]]

Keep two numbers: the best money with a share and the best without. Update both each day. This works for all the harder versions, too.

## The best way: the key idea

[[cost O(n) | O(1)]]

Look at each pair of neighbouring days. If the price rises, take the difference. If it falls, take nothing. The sum is the answer.

## The solution, step by step

1. Start with 0.
1. For each day from the second on, take the price minus the price of the day before.
1. If it is positive, add it.
1. Return the sum.

## The full code

```js
function maxProfit(prices) {
  let profit = 0;
  for (let i = 1; i < prices.length; i++) profit += Math.max(0, prices[i] - prices[i - 1]);
  return profit;
}
```

```py
def maxProfit(prices):
    return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))
```

```cpp
int maxProfit(vector<int>& prices) {
    int profit = 0;
    for (size_t i = 1; i < prices.size(); i++) profit += max(0, prices[i] - prices[i - 1]);
    return profit;
}
```

## Walk through an example

Take `[7, 1, 5, 3, 6, 4]`.
1. -6: nothing. +4: take it. -2: nothing. +3: take it. -2: nothing.
1. The sum is 7.

## Why it works, and what it costs

Any trade is a sum of daily differences. The best you can do with a sum is to take all positive parts and no negative one. And you can really do it: hold the share exactly on the rising days.

## What stays true at every step

After day i, `profit` is the best result for the prices up to day i.

## Common mistakes

- Looking for the lowest and highest price. That is the version with one trade.
- Using this when a trade costs a fee. Then many small trades are not the same as one long one.

## An input that breaks a tempting shortcut

`prices = [2, 4, 1, 7]`. “Lowest to highest” gives 7 - 1 = 6. The right answer is **8**: 2 and 6.

## What the interviewer asks next

- **With a fee for each trade?** Use the two states, and subtract the fee when you sell.
- **At most k trades?** Use two states for each number of trades: O(n · k).

## Remember this

Unlimited trades: collect every daily rise.

## Similar problems to practise

- [Best Time to Buy and Sell Stock](/problems/best-time-to-buy-and-sell-stock) (easy). Only one trade.
- [With Cooldown](/problems/best-time-to-buy-and-sell-stock-with-cooldown) (medium). A pause after selling: now you need states.
- [With Transaction Fee](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-transaction-fee/) (medium). Each trade costs something.
