## The problem

A message of capital letters was turned into digits with this table: A = "1", B = "2", C = "3", and so on up to Z = "26". The digits were written one after the other without spaces.

You are given a string `s` that consists only of digits. In how many ways can it be turned back into letters? For example, "11106" can be read as 1 1 10 6 or as 11 10 6. It cannot be read as 1 11 06, because "06" is not a valid code: no code begins with 0. If there is no way at all, return 0.

## Examples

### Example 1

[[example 1]]

1 2 is "AB", and 12 is "L".

### Example 2

[[example 2]]

2 2 6 is "BBF", 22 6 is "VF", and 2 26 is "BZ".

## Limits

- 1 ≤ s.length ≤ 100
- the answer fits in 32 bits

[[try-first]]

## Understand it first

This is "Climbing Stairs" with conditions. In each step you take one digit or two digits. But a step is only allowed if it gives a letter: one digit must not be 0, and two digits must be between 10 and 26. Think about the last letter: did it use one digit or two?

## The limit that decides

0 has no letter of its own. This rule causes most mistakes.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Recursion: at each position, take one digit or two digits and continue with the rest: up to O(2ⁿ).

```js
function numDecodings(s) {
  const ways = i => {
    if (i === s.length) return 1;
    if (s[i] === '0') return 0;
    let total = ways(i + 1);
    if (i + 1 < s.length && Number(s.slice(i, i + 2)) <= 26) total += ways(i + 2);
    return total;
  };
  return ways(0);
}
```

## A better way

[[cost O(n) | O(n)]]

Store in a table how many ways there are from each position to the end. Each position is calculated once: O(n) time and memory.

```js
function numDecodings(s) {
  const ways = new Array(s.length + 1).fill(0);
  ways[s.length] = 1;
  for (let i = s.length - 1; i >= 0; i--) {
    if (s[i] === '0') continue;
    ways[i] = ways[i + 1];
    if (i + 1 < s.length && Number(s.slice(i, i + 2)) <= 26) ways[i] += ways[i + 2];
  }
  return ways[0];
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Go from left to right. The number of ways for the text up to here is the sum of two parts: if the last digit alone is valid, all ways **up to one digit before**; if the last two digits are valid, all ways **up to two digits before**. So two variables are enough.

## The solution, step by step

1. Set oneBack = 1 (one way to read an empty text) and twoBack = 0.
1. For each digit, start with now = 0.
1. If the digit is not 0, add oneBack.
1. If it forms a number from 10 to 26 with the previous digit, add twoBack.
1. Move the variables on. Return oneBack at the end.

## The full code

```js
function numDecodings(s) {
  let twoBack = 0, oneBack = 1; // one way to decode nothing
  for (let i = 0; i < s.length; i++) {
    let now = 0;
    if (s[i] !== '0') now += oneBack;
    const pair = i ? Number(s.slice(i - 1, i + 1)) : 0;
    if (pair >= 10 && pair <= 26) now += twoBack;
    [twoBack, oneBack] = [oneBack, now];
  }
  return oneBack;
}
```

```py
def numDecodings(s):
    two_back, one_back = 0, 1  # one way to decode nothing
    for i, ch in enumerate(s):
        now = one_back if ch != '0' else 0
        if i and 10 <= int(s[i - 1:i + 1]) <= 26:
            now += two_back
        two_back, one_back = one_back, now
    return one_back
```

```cpp
int numDecodings(string s) {
    int twoBack = 0, oneBack = 1; // one way to decode nothing
    for (int i = 0; i < (int)s.size(); i++) {
        int now = s[i] != '0' ? oneBack : 0;
        int pair = i ? (s[i - 1] - '0') * 10 + (s[i] - '0') : 0;
        if (pair >= 10 && pair <= 26) now += twoBack;
        twoBack = oneBack;
        oneBack = now;
    }
    return oneBack;
}
```

## Walk through an example

Take s = "226".
1. 2: alone it is valid: 1 way.
1. 2: alone 1, together 22 adds 1: 2 ways.
1. 6: alone 2, together 26 adds 1: 3 ways.

## Why it works, and what it costs

One pass: O(n) time and O(1) memory.

## What stays true at every step

The number for the text up to here is made of two cases: the last digit alone (if it is not 0) and the last two together (if they lie between 10 and 26). The two never overlap, because the last letter is a different one.

## Common mistakes

- Treating 0 as a normal digit. A 0 is only possible as part of 10 or 20. "30" has 0 ways.
- Accepting pairs such as "06", because the number 6 is smaller than 26. The pair must be at least 10.

## An input that breaks a tempting shortcut

`s = "06"`. 06 is **not** the same as 6. If you only check whether the number is at most 26, you count it. The right answer is **0**. Also test "10" (one way) and "30" (none).

## What the interviewer asks next

- **With * for any digit?** Multiply by the number of possible digits, for one and for two places.
- **List all texts?** Backtracking. There can be very many.

## Remember this

One digit or two digits: add the ways for each case that is allowed.

## Similar problems to practise

- [Decode Ways II](https://leetcode.com/problems/decode-ways-ii/) (hard). A star stands for any digit, so multiply the options.
- [Climbing Stairs](/problems/climbing-stairs) (easy). The version with no rules.
- [Restore IP Addresses](https://leetcode.com/problems/restore-ip-addresses/) (medium). Steps of 1 to 3 digits, but list the answers.
- [Number of Ways to Separate Numbers](https://leetcode.com/problems/number-of-ways-to-separate-numbers/) (hard). The previous length matters too.
