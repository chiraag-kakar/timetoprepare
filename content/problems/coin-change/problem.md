## The problem

You are given an array `coins` with the values of different coins, and a number `amount`. You have an unlimited number of each coin.

Return the **smallest number of coins** with which you can pay exactly this amount. If it is not possible, return `-1`. For the amount 0 you need 0 coins.

## Examples

### Example 1

[[example 1]]

5 + 5 + 1 = 11 needs three coins.

### Example 2

[[example 2]]

With coins of 2 you can only pay even amounts.

## Limits

- 1 ≤ coins.length ≤ 12
- 1 ≤ coins[i] ≤ 2^31 - 1
- 0 ≤ amount ≤ 10,000

[[try-first]]

## Understand it first

In daily life you would always take the largest coin that fits. With normal money this works, but not with all values. With the coins 1, 3 and 4 and the amount 6, you would take 4 + 1 + 1, but 3 + 3 needs only two coins. So you have to compare. Think about the **last coin**: if it was a 3, you had already paid 3 before in the best possible way. If it was a 4, you had paid 2 before.

## The limit that decides

The amount is at most 10,000, so use it as the index.

## Start simple: brute force

[[cost O(kⁿ) | O(n)]]

Try each coin as the next one with recursion. The same remaining amounts are calculated again and again: exponential time.

```js
function coinChange(coins, amount) {
  const fewest = left => {
    if (left === 0) return 0;
    if (left < 0) return Infinity;
    return 1 + Math.min(...coins.map(c => fewest(left - c)));
  };
  const best = fewest(amount);
  return best === Infinity ? -1 : best;
}
```

```py
def coinChange(coins, amount):
    far = float("inf")

    def go(left):
        if left == 0:
            return 0
        return min((1 + go(left - coin) for coin in coins if coin <= left), default=far)

    best = go(amount)
    return -1 if best == far else best
```

```cpp
int go(vector<int>& coins, int left) {
    if (left == 0) return 0;
    int best = 1e9;
    for (int coin : coins)
        if (coin <= left) best = min(best, 1 + go(coins, left - coin));
    return best;
}

int coinChange(vector<int>& coins, int amount) {
    int best = go(coins, amount);
    return best >= 1e9 ? -1 : best;
}
```

## A better way

[[cost O(k·n) | O(n)]]

BFS: begin with the amount 0. In each round, add each coin to all amounts reached so far. The first round in which you reach the target is the answer. Each amount is processed only once: O(k · n), for k coins and the amount n.

```js
function coinChange(coins, amount) {
  const seen = new Set([0]);
  let level = [0];
  for (let used = 0; level.length; used++) {
    if (seen.has(amount)) return used;
    const next = [];
    for (const a of level)
      for (const c of coins)
        if (a + c <= amount && !seen.has(a + c)) {
          seen.add(a + c);
          next.push(a + c);
        }
    level = next;
  }
  return -1;
}
```

```py
def coinChange(coins, amount):
    level, seen, used = [0], {0}, 0
    while level:
        if amount in level:
            return used
        used += 1
        after = []
        for total in level:
            for coin in coins:
                new = total + coin
                if new <= amount and new not in seen:
                    seen.add(new)
                    after.append(new)
        level = after
    return -1
```

```cpp
int coinChange(vector<int>& coins, int amount) {
    vector<bool> seen(amount + 1, false);
    vector<int> level = {0};
    seen[0] = true;
    for (int used = 0; !level.empty(); used++) {
        vector<int> after;
        for (int total : level) {
            if (total == amount) return used;
            for (int coin : coins) {
                if (coin > amount - total || seen[total + coin]) continue;
                seen[total + coin] = true;
                after.push_back(total + coin);
            }
        }
        level = after;
    }
    return -1;
}
```

## The best way: the key idea

[[cost O(k·n) | O(n)]]

Fill a table from small to large: `fewest[a]` is the smallest number of coins for the amount a. For each coin c that is not larger than a, the candidate is fewest[a - c] + 1. All smaller amounts are already finished when you need them.

## The solution, step by step

1. Create fewest for 0 to amount, filled with infinity, and set fewest[0] = 0.
1. For each amount a from 1 to amount, and for each coin c <= a:
1. fewest[a] = the smaller of fewest[a] and fewest[a - c] + 1.
1. If fewest[amount] is still infinity, return -1. Otherwise return it.

## The full code

```js
function coinChange(coins, amount) {
  const fewest = new Array(amount + 1).fill(Infinity);
  fewest[0] = 0;
  for (let a = 1; a <= amount; a++)
    for (const c of coins)
      if (c <= a) fewest[a] = Math.min(fewest[a], fewest[a - c] + 1);
  return fewest[amount] === Infinity ? -1 : fewest[amount];
}
```

```py
def coinChange(coins, amount):
    fewest = [0] + [float('inf')] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                fewest[a] = min(fewest[a], fewest[a - c] + 1)
    return -1 if fewest[amount] == float('inf') else fewest[amount]
```

```cpp
int coinChange(vector<int>& coins, int amount) {
    vector<int> fewest(amount + 1, amount + 1); // amount + 1 stands for "impossible"
    fewest[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a) fewest[a] = min(fewest[a], fewest[a - c] + 1);
    return fewest[amount] > amount ? -1 : fewest[amount];
}
```

## Walk through an example

Take the coins [1, 3, 4] and the amount 6.
1. 1: 1 coin. 2: 2 coins. 3: 1 coin. 4: 1 coin.
1. 5: from 4 with the coin 1: 2 coins.
1. 6: with the coin 1 from 5: 3. With the coin 3 from 3: 2. With the coin 4 from 2: 3. The best is 2.

## Why it works, and what it costs

For each amount you try each coin: O(k · amount) time, O(amount) memory.

## What stays true at every step

When the amount a is calculated, all smaller ones are finished. The last coin of a best solution is one of the coins, and the rest before it must also be best. So you only have to try out each last coin.

## Common mistakes

- Always taking the largest coin.
- Using the largest integer as "infinity" and then adding 1. In C++ and Java, the number overflows. Use amount + 1 as a safe large value.

## An input that breaks a tempting shortcut

`coins = [1,3,4]`, `amount = 6`. Always taking the largest coin gives 4 + 1 + 1, so 3. The right answer is **2**: 3 + 3. For our money, the greedy way works, for any coins it does not.

## What the interviewer asks next

- **When is “largest coin first” right?** For some sets of coins, such as 1, 2, 5, 10. Not in general.
- **Which coins?** Store the last coin of each amount and walk back.

## Remember this

Fewest coins = 1 + the best result for what was there before the last coin.

## Similar problems to practise

- [Coin Change II](/problems/coin-change-ii) (medium). Count combinations: loop over coins on the outside.
- [Combination Sum IV](/problems/combination-sum-iv) (medium). Count orders: loop over amounts on the outside.
- [Perfect Squares](https://leetcode.com/problems/perfect-squares/) (medium). The coins are 1, 4, 9 and so on.
- [Minimum Cost For Tickets](https://leetcode.com/problems/minimum-cost-for-tickets/) (medium). The coins cover days.
- [Partition Equal Subset Sum](/problems/partition-equal-subset-sum) (medium). Each item used once: loop the amount backwards.
