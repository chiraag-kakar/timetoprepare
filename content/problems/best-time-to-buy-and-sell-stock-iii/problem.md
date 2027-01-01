## The problem

`prices[i]` is the price of a share on day i. You may buy and sell at most **twice**. You must sell before you buy again. Return the largest profit.

## Examples

### Example 1

[[example 1]]

Buy at 0, sell at 3, buy at 1, sell at 4: 3 + 3 = 6.

### Example 2

[[example 2]]

One trade from 1 to 5 is best: 4.

## Limits

- 1 ≤ prices.length ≤ 100,000
- 0 ≤ price ≤ 100,000

[[try-first]]

## Understand it first

You go through at most four moments: first buy, first sell, second buy, second sell. On each day you are after one of them. All you need to know is the most money you can have at each point.

## The limit that decides

“At most two” is a small, fixed number. So the states can be simple variables.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Cut the days into two parts. Find the best single trade in each.

```py
def maxProfit(prices):
    def one(p):
        return max([0] + [b - a for i, a in enumerate(p) for b in p[i:]])
    return max(one(prices[:i]) + one(prices[i:]) for i in range(len(prices) + 1))
```

## A better way

[[cost O(n) | O(n)]]

Calculate for each day the best trade that ends until then, and the best that begins from then. Two walks, two lists.

## The best way: the key idea

[[cost O(n) | O(1)]]

Keep four numbers, each the most money after this moment. Buying costs the price, selling brings it. On each day, each number either stays or follows from the one before it.

## The solution, step by step

1. `buy1`: the cheapest price so far, as a negative number.
1. `sell1`: `buy1` plus the price of today.
1. `buy2`: `sell1` minus the price of today.
1. `sell2`: `buy2` plus the price of today.
1. Return `sell2`.

## The full code

```js
function maxProfit(prices) {
  let buy1 = -Infinity, sell1 = 0, buy2 = -Infinity, sell2 = 0;
  for (const p of prices) {
    buy1 = Math.max(buy1, -p);
    sell1 = Math.max(sell1, buy1 + p);
    buy2 = Math.max(buy2, sell1 - p);
    sell2 = Math.max(sell2, buy2 + p);
  }
  return sell2;
}
```

```py
def maxProfit(prices):
    buy1 = buy2 = float("-inf")
    sell1 = sell2 = 0
    for p in prices:
        buy1 = max(buy1, -p)
        sell1 = max(sell1, buy1 + p)
        buy2 = max(buy2, sell1 - p)
        sell2 = max(sell2, buy2 + p)
    return sell2
```

```cpp
int maxProfit(vector<int>& prices) {
    int buy1 = INT_MIN / 2, sell1 = 0, buy2 = INT_MIN / 2, sell2 = 0;
    for (int p : prices) {
        buy1 = max(buy1, -p);
        sell1 = max(sell1, buy1 + p);
        buy2 = max(buy2, sell1 - p);
        sell2 = max(sell2, buy2 + p);
    }
    return sell2;
}
```

## Walk through an example

Take `[0, 3, 1, 4]`.
1. 0: buy1 0, sell1 0, buy2 0, sell2 0.
1. 3: sell1 3, buy2 0, sell2 3.
1. 1: buy2 = 3 - 1 = 2.
1. 4: sell2 = 2 + 4 = 6.

## Why it works, and what it costs

Four small steps per day. Selling and buying on the same day changes nothing, so the order of the four lines is not a problem.

## What stays true at every step

After each day, each of the four numbers is the most money possible in that state.

## Common mistakes

- Taking the two best single trades. They can overlap.
- Starting `buy` with 0. Then you buy for nothing.

## An input that breaks a tempting shortcut

`[1, 2, 4, 2, 5, 7, 2, 4, 9, 0]`. The largest rise is 1 to 9, 8. Adding a second trade after it gives nothing. The right answer is **13**: 1 to 7 and 2 to 9.

## What the interviewer asks next

- **k trades?** Two lists of length k: O(n · k).
- **k is huge?** With k ≥ n / 2 there is no limit any more: collect all rises.

## Remember this

Write down the states, and how you get from one to the next.

## Similar problems to practise

- [Best Time to Buy and Sell Stock IV](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/) (hard). k trades: 2k numbers in place of four.
- [Best Time to Buy and Sell Stock II](/problems/best-time-to-buy-and-sell-stock-ii) (medium). As many trades as you like.
- [With Cooldown](/problems/best-time-to-buy-and-sell-stock-with-cooldown) (medium). Other states, the same method.
