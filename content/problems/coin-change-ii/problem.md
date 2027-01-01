## The problem

You have different kinds of coins and as many of each as you like. Return in how many ways you can pay exactly `amount`. 1 + 2 and 2 + 1 are the **same** way. For amount 0 there is one way: pay nothing.

## Examples

### Example 1

[[example 1]]

5, 2+2+1, 2+1+1+1, and five 1s.

### Example 2

[[example 2]]

With 2s alone you cannot pay 3.

## Limits

- 1 ≤ coins.length ≤ 300
- 0 ≤ amount ≤ 5,000
- The answer fits into 32 bits

[[try-first]]

## Understand it first

The danger is counting 1 + 2 and 2 + 1 as two ways. Make a rule: put the coins on the table sorted by kind. First all 1s, then all 2s, then all 5s. Then each way appears once.

## The limit that decides

`coins · amount` is at most 1.5 million. The limit on the amount tells you to use the amount as the index.

## Start simple: brute force

[[cost O(2^(amount)) | O(amount)]]

For each kind of coin: use one more, or go to the next kind for good. Right, but the same question (this kind, this rest) comes again and again.

```js
function change(amount, coins) {
  const go = (i, rest) => {
    if (rest === 0) return 1;
    if (rest < 0 || i === coins.length) return 0;
    return go(i, rest - coins[i]) + go(i + 1, rest);
  };
  return go(0, amount);
}
```

```py
def change(amount, coins):
    def go(i, rest):
        if rest == 0:
            return 1
        if rest < 0 or i == len(coins):
            return 0
        return go(i, rest - coins[i]) + go(i + 1, rest)
    return go(0, amount)
```

## The best way: the key idea

[[cost O(coins · amount) | O(amount)]]

Begin with no coins: only the amount 0 can be paid, in one way. Then allow one more kind of coin at a time. For each amount, the ways that use this coin are the ways to pay `a - coin` with the coins allowed so far.

## The solution, step by step

1. `ways[0] = 1`, all others 0.
1. For each coin, go over the amounts from `coin` upwards.
1. `ways[a] += ways[a - coin]`.
1. Return `ways[amount]`.

## The full code

```js
function change(amount, coins) {
  const ways = new Array(amount + 1).fill(0);
  ways[0] = 1;
  for (const coin of coins)
    for (let a = coin; a <= amount; a++) ways[a] += ways[a - coin];
  return ways[amount];
}
```

```py
def change(amount, coins):
    ways = [1] + [0] * amount
    for coin in coins:
        for a in range(coin, amount + 1):
            ways[a] += ways[a - coin]
    return ways[amount]
```

```cpp
int change(int amount, vector<int>& coins) {
    vector<unsigned> ways(amount + 1, 0);
    ways[0] = 1;
    for (int coin : coins)
        for (int a = coin; a <= amount; a++) ways[a] += ways[a - coin];
    return ways[amount];
}
```

## Walk through an example

Amount 5, coins 1, 2, 5.
1. Only 1s: one way for each amount: 1, 1, 1, 1, 1, 1.
1. With 2s: 1, 1, 2, 2, 3, 3.
1. With 5: amount 5 gets `ways[0] = 1` more. That makes **4**.

## Why it works, and what it costs

One addition for each pair of coin and amount. With 300 coins and 5,000 that is 1.5 million.

## What stays true at every step

After a coin is finished, `ways[a]` counts the ways to pay a with the coins allowed so far.

## Common mistakes

- Amounts in the outer loop. This counts orders.
- Forgetting `ways[0] = 1`. Then everything stays 0.
- Walking backwards. Then each coin is used at most once.

## An input that breaks a tempting shortcut

`amount = 3`, `coins = [1, 2]`. With the amounts in the outer loop you get 3: 1+1+1, 1+2, 2+1. The right answer is **2**.

## What the interviewer asks next

- **The order counts?** Turn the loops around: Combination Sum IV.
- **Each coin only once?** Walk over the amounts from large to small.
- **Return the ways themselves?** Then you need backtracking, and there can be very many.

## Remember this

Coins outside: combinations. Amounts outside: orders.

## Similar problems to practise

- [Coin Change](/problems/coin-change) (medium). The fewest coins in place of the number of ways.
- [Combination Sum IV](/problems/combination-sum-iv) (medium). The order counts: turn the loops around.
- [Partition Equal Subset Sum](/problems/partition-equal-subset-sum) (medium). Each item only once: walk backwards.
