## The problem

You are given an array `prices`. The number `prices[i]` is the price of one share of a stock on day `i`.

You may buy one share on one day and sell it on a **later** day. You can do this only once. Return the largest profit you can make. The profit is the selling price minus the buying price.

If the price only falls and every trade would lose money, do not trade at all and return `0`.

## Examples

### Example 1

[[example 1]]

Buy on day 1 for 1 and sell on day 4 for 6. The profit is 6 - 1 = 5. You cannot buy at 1 and sell at 7, because the 7 came before the 1.

### Example 2

[[example 2]]

The price falls every day, so any trade loses money. It is best not to trade, and the profit is 0.

## Limits

- 1 ≤ prices.length ≤ 100,000
- 0 ≤ prices[i] ≤ 10,000

[[try-first]]

## Understand it first

You need two days, and the buying day must come first. If someone tells you "you will sell today", then the best buying day is easy to name: the cheapest day **before** today. So for every possible selling day, you only need one piece of information about the past, the lowest price so far.

## The limit that decides

One trade only. That is why one minimum is enough.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Try every buying day with every later selling day, and keep the best difference. This checks each allowed trade, so it is correct. With 100,000 days there are about 5 billion trades, so it is too slow.

```js
function maxProfit(prices) {
  let best = 0;
  for (let buy = 0; buy < prices.length; buy++)
    for (let sell = buy + 1; sell < prices.length; sell++)
      best = Math.max(best, prices[sell] - prices[buy]);
  return best;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Go through the days once and pretend each day is the selling day. While walking, remember the **lowest price seen so far**. The best profit when selling today is today's price minus that lowest price. The largest of these daily results is the answer. You never have to look back, because the one number you need from the past is already in your hand.

## The solution, step by step

1. Set `lowest` to infinity and `best` to 0.
1. For each price: if it is lower than `lowest`, update `lowest`.
1. Calculate `price - lowest`, the best profit when selling today.
1. If this is more than `best`, update `best`.
1. After the last day, return `best`.

## The full code

```js
function maxProfit(prices) {
  let lowest = Infinity, best = 0;
  for (const price of prices) {
    lowest = Math.min(lowest, price);
    best = Math.max(best, price - lowest);
  }
  return best;
}
```

```py
def maxProfit(prices):
    lowest, best = float('inf'), 0
    for price in prices:
        lowest = min(lowest, price)
        best = max(best, price - lowest)
    return best
```

```cpp
int maxProfit(vector<int>& prices) {
    int lowest = INT_MAX, best = 0;
    for (int price : prices) {
        lowest = min(lowest, price);
        best = max(best, price - lowest);
    }
    return best;
}
```

## Walk through an example

Take `[7, 1, 5, 3, 6, 4]`.
1. Price 7: lowest 7, profit 0, best 0.
1. Price 1: lowest 1, profit 0, best 0.
1. Price 5: lowest 1, profit 4, best 4.
1. Price 3: lowest 1, profit 2, best 4.
1. Price 6: lowest 1, profit 5, best 5.
1. Price 4: lowest 1, profit 3, best 5. The answer is 5.

## Why it works, and what it costs

One pass with two variables: O(n) time and O(1) memory. Nothing is missed, because every trade ends on some selling day, and for each selling day you compare the very best buying day before it.

## What stays true at every step

On each day, the minimum is the cheapest price **up to today**. So the best sale of today is known at once. Because every sale happens on some day, the best of all days is the answer.

## Common mistakes

- Taking the highest price minus the lowest price of the entire array. The highest may come before the lowest, and you cannot sell before you buy.
- Starting `best` at minus infinity. Then falling prices give a negative answer, but not trading is always allowed, so start at 0.

## An input that breaks a tempting shortcut

`prices = [9,1,3]`. The largest price minus the smallest gives 8, but the 9 came **before** the 1. The right answer is **2**.

## What the interviewer asks next

- **Return the days as well?** Remember the day of the minimum, and both days at each new best.
- **As many trades as you like?** Add up every rise from one day to the next.

## Remember this

Fix the end of the pair, and carry the best possible start with you.

## Similar problems to practise

- [Best Time to Buy and Sell Stock II](/problems/best-time-to-buy-and-sell-stock-ii) (medium). Unlimited trades: add up every upward step.
- [Best Time to Buy and Sell Stock III](/problems/best-time-to-buy-and-sell-stock-iii) (hard). At most two trades: the "remember" part grows into four states.
- [Maximum Difference Between Increasing Elements](https://leetcode.com/problems/maximum-difference-between-increasing-elements/) (easy). Same scan, but return -1 when nothing increases.
- [Best Sightseeing Pair](https://leetcode.com/problems/best-sightseeing-pair/) (medium). Remember the best (value + index) so far instead of the lowest price.
