## The problem

You are given a sorted list `digits` with different digits from "1" to "9", as text. You may use each digit **as often as you like** to write numbers. For example, with 1, 3 and 5 you can write 13, 551 or 1351315.

You are also given an integer `n`. Return how many positive integers you can write that are **smaller than or equal to n**.

## Examples

### Example 1

[[example 1]]

The numbers with one digit are 1, 3, 5, 7, and there are 16 numbers with two digits. All are smaller than 100, so there are 20.

### Example 2

[[example 2]]

Only 7 itself. 77 is already too large.

## Limits

- 1 ≤ digits.length ≤ 9
- 1 ≤ n ≤ 10^9

[[try-first]]

## Understand it first

n can be a billion, so you cannot try each number. You must count in groups. Every number with fewer digits than n is automatically smaller. With d digits there are d ways for each place, so d · d for two places, and so on. Only the numbers with the **same length** as n need more care: there you compare from the front, digit by digit.

## The limit that decides

n up to a billion: counting one by one is too slow.

## Start simple: brute force

[[cost O(n log n) | O(1)]]

Check each number from 1 to n: far too slow for a billion.

```js
function atMostNGivenDigitSet(digits, n) {
  let count = 0;
  for (let x = 1; x <= n; x++) if ([...String(x)].every(d => digits.includes(d))) count++;
  return count;
}
```

## A better way

[[cost O(log n · d) | O(log n)]]

The general method is called **digit DP**: go through the places of n and remember only whether the number is still exactly equal to the beginning of n (tight) or is already smaller. With a notebook there are very few states. This method solves almost all problems of the kind "how many numbers up to n have a certain property?"

```js
function atMostNGivenDigitSet(digits, n) {
  const limit = String(n), memo = new Map();
  const go = (i, tight, started) => { // ways to finish from position i
    if (i === limit.length) return started ? 1 : 0;
    const key = [i, tight, started].join();
    if (memo.has(key)) return memo.get(key);
    let ways = started ? 0 : go(i + 1, false, false); // leave this place empty
    for (const d of digits)
      if (!tight || d <= limit[i]) ways += go(i + 1, tight && d === limit[i], true);
    memo.set(key, ways);
    return ways;
  };
  return go(0, true, false);
}
```

## The best way: the key idea

[[cost O(log n · d) | O(log n)]]

Count directly. First all shorter numbers: d + d² + d³ and so on. Then go through the places of n. Imagine that all previous places are equal to n. If you now choose a digit that is **smaller** than the one in n, all following places are free: d possibilities for each. If the digit of n itself is available, you can stay equal and go to the next place. Otherwise you are finished.

## The solution, step by step

1. For each length smaller than the length of n, add d to the power of this length.
1. For each place i of n: count the digits that are smaller than the digit of n.
1. Add this count · d to the power of the remaining places.
1. If the digit of n is not in the list, return the result.
1. If you come to the end, n itself can be written. Add 1.

## The full code

```js
function atMostNGivenDigitSet(digits, n) {
  const limit = String(n), len = limit.length;
  let count = 0;
  for (let size = 1; size < len; size++) count += digits.length ** size; // shorter numbers
  for (let i = 0; i < len; i++) {
    const smaller = digits.filter(d => d < limit[i]).length;
    count += smaller * digits.length ** (len - i - 1);
    if (!digits.includes(limit[i])) return count; // cannot keep matching n
  }
  return count + 1; // n itself
}
```

```py
def atMostNGivenDigitSet(digits, n):
    limit, d = str(n), len(digits)
    count = sum(d ** size for size in range(1, len(limit)))  # shorter numbers
    for i, ch in enumerate(limit):
        smaller = sum(x < ch for x in digits)
        count += smaller * d ** (len(limit) - i - 1)
        if ch not in digits:
            return count  # cannot keep matching n
    return count + 1  # n itself
```

```cpp
int atMostNGivenDigitSet(vector<string>& digits, int n) {
    string limit = to_string(n);
    int len = limit.size(), d = digits.size(), count = 0;
    vector<int> power(len + 1, 1); // power[i] = d^i
    for (int i = 1; i < len; i++) count += power[i] = power[i - 1] * d; // shorter numbers
    for (int i = 0; i < len; i++) {
        bool match = false;
        for (auto& x : digits) {
            if (x[0] < limit[i]) count += power[len - i - 1];
            if (x[0] == limit[i]) match = true;
        }
        if (!match) return count; // cannot keep matching n
    }
    return count + 1; // n itself
}
```

## Walk through an example

Take the digits 1, 3, 5 and n = 34.
1. Length 1: 3 numbers.
1. Place 1 is a 3: only 1 is smaller. 1 · 3 = 3 numbers (11, 13, 15). 3 is available, so go on.
1. Place 2 is a 4: 1 and 3 are smaller. 2 numbers (31, 33). 4 is not available, so stop.
1. Together 3 + 3 + 2 = 8.

## Why it works, and what it costs

For each of the at most 10 places of n you look at each digit: O(log n · d) time. The text of n needs O(log n) memory.

## What stays true at every step

At position i, all digits before it are **equal** to those of n. A smaller digit here makes the rest free: d possibilities for each remaining place. An equal digit goes on. If there is no equal one, no further number can follow.

## Common mistakes

- Forgetting n itself.
- Continuing after a place at which you cannot be equal to n any more.

## An input that breaks a tempting shortcut

`digits = ["1","3"]`, `n = 13`. Whoever only counts the smaller digits finds 1, 3 and 11. The number 13 itself is missing. The right answer is **4**. Whoever matches all digits of n has to add 1 at the end.

## What the interviewer asks next

- **With 0 as a digit?** Shorter numbers need care: a zero in front is no new number.
- **Between a and b?** f(b) - f(a - 1).

## Remember this

Count in groups: first the shorter numbers, then place by place, "smaller here, free afterwards".

## Similar problems to practise

- [Number of Digit One](https://leetcode.com/problems/number-of-digit-one/) (hard). Count the ones instead of the numbers.
- [Count Numbers with Unique Digits](https://leetcode.com/problems/count-numbers-with-unique-digits/) (medium). Track used digits.
- [Numbers With Repeated Digits](https://leetcode.com/problems/numbers-with-repeated-digits/) (hard). Total minus the unique ones.
- [Count of Integers](https://leetcode.com/problems/count-of-integers/) (hard). The rule is a digit sum in a range.
- [Non-negative Integers without Consecutive Ones](https://leetcode.com/problems/non-negative-integers-without-consecutive-ones/) (hard). The same in binary.
