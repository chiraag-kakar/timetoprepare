## The problem

Write a function `myAtoi(s)` that reads an integer from the beginning of a text, without using your language's own conversion function. Follow these steps exactly:

- Skip any spaces at the beginning.
- If the next character is `-` or `+`, it gives the sign. If there is neither, the number is positive.
- Read digits until you meet a character that is not a digit, or the text ends. Leading zeros do not matter. If there was no digit at all, the result is `0`.
- If the number does not fit into a signed 32-bit integer, use the nearest limit: `-2^31` (which is -2147483648) if it is too small, or `2^31 - 1` (which is 2147483647) if it is too large.

Return the resulting integer. Everything after the digits is ignored.

## Examples

### Example 1

[[example 1]]

There are no spaces and no sign. The digits 4 and 2 are read, giving 42.

### Example 2

[[example 2]]

Three spaces are skipped, then the minus sign is read, then the digits 042. The leading zero does not matter, so the result is -42.

## Limits

- 0 ≤ s.length ≤ 200
- s contains letters, digits, spaces, `+`, `-` and `.`

[[try-first]]

## Understand it first

This problem has no clever trick. It tests whether you can follow a list of rules carefully and handle strange input. Think of a person reading a form from left to right with one finger: first they pass over spaces, then look for a sign, then read digits, and stop at the first thing that does not belong.

## The limit that decides

At most 200 characters: speed does not matter, only the special cases do.

## Start simple: brute force

[[cost O(n) | O(n)]]

You can describe the beginning of the text with a regular expression, "spaces, maybe a sign, then digits", convert the matching piece and limit the result. It is short, but it uses the ready-made conversion that the question wants you to write, so an interviewer will ask for the manual way.

```js
function myAtoi(s) {
  const match = s.match(/^ *([+-]?\d+)/);
  const value = match ? Number(match[1]) : 0;
  return Math.min(2 ** 31 - 1, Math.max(-(2 ** 31), value));
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Move one index `i` through the text in three stages: spaces, sign, digits. Build the number one digit at a time with `value = value * 10 + digit`. Multiplying by 10 moves all earlier digits one place to the left, which makes room for the new one. Check the limits **after each digit**, so the number never grows out of control.

## The solution, step by step

1. Move `i` forward as long as there is a space.
1. If there is a `+` or `-`, remember the sign and move `i` one step.
1. While the character at `i` is a digit, update `value = value * 10 + digit` and move on.
1. If the signed value passes one of the two limits, return that limit immediately.
1. At the first character that is not a digit, stop and return sign times value.

## The full code

```js
function myAtoi(s) {
  let i = 0, sign = 1, value = 0;
  while (s[i] === ' ') i++;
  if (s[i] === '+' || s[i] === '-') sign = s[i++] === '-' ? -1 : 1;
  while (s[i] >= '0' && s[i] <= '9') {
    value = value * 10 + Number(s[i++]);
    if (sign * value >= 2 ** 31 - 1) return 2 ** 31 - 1;
    if (sign * value <= -(2 ** 31)) return -(2 ** 31);
  }
  return value === 0 ? 0 : sign * value;
}
```

```py
def myAtoi(s):
    i, n, sign, value = 0, len(s), 1, 0
    while i < n and s[i] == ' ':
        i += 1
    if i < n and s[i] in '+-':
        sign = -1 if s[i] == '-' else 1
        i += 1
    while i < n and '0' <= s[i] <= '9':
        value = value * 10 + int(s[i])
        i += 1
    return max(-2 ** 31, min(2 ** 31 - 1, sign * value))
```

```cpp
int myAtoi(string s) {
    int i = 0, n = s.size(), sign = 1;
    long long value = 0;
    while (i < n && s[i] == ' ') i++;
    if (i < n && (s[i] == '+' || s[i] == '-')) sign = s[i++] == '-' ? -1 : 1;
    while (i < n && isdigit(s[i])) {
        value = value * 10 + (s[i++] - '0');
        if (sign * value >= INT_MAX) return INT_MAX;
        if (sign * value <= INT_MIN) return INT_MIN;
    }
    return sign * value;
}
```

## Walk through an example

Take `"  -42abc"`.
1. Skip two spaces. `i` now points at the minus sign.
1. Read the sign: negative. Move on.
1. Read 4: value = 0 * 10 + 4 = 4.
1. Read 2: value = 4 * 10 + 2 = 42.
1. Read a: not a digit, so stop. The result is -42.

## Why it works, and what it costs

Each character is read at most once, so the time is O(n). Only the index, the sign and the value are stored, so the memory is O(1).

## What stays true at every step

The index only moves forward, and each stage ends at the first character that does not belong to it. So a sign is accepted only directly before the digits, and spaces only at the very beginning.

## Common mistakes

- Allowing two signs. For `"+-12"` the sign is +, then comes a minus, which is not a digit. The result is 0.
- Skipping spaces after the sign. `"- 5"` gives 0, because spaces are only allowed at the very beginning.
- Overflow in C++ or Java. An `int` cannot hold the value that you want to compare. Use a 64-bit type, or check before multiplying whether the value is already larger than the limit divided by 10.

## An input that breaks a tempting shortcut

`s = "+-12"`. If you skip signs in a **loop**, you read -12. Only one sign is allowed, and after it comes no digit. The right answer is **0**. Also test "  -042", "3.14" and a number with 20 digits.

## What the interviewer asks next

- **How do you detect overflow without larger numbers?** Before multiplying, compare with 214,748,364, and then look at the last digit.
- **How would you structure it for more formats?** As a small state machine: spaces, sign, digits, end.

## Remember this

Read in stages, build the number with "times ten plus digit", and check the limit at each step.

## Similar problems to practise

- [Reverse Integer](https://leetcode.com/problems/reverse-integer/) (medium). Same overflow care, digit by digit.
- [Roman to Integer](https://leetcode.com/problems/roman-to-integer/) (easy). Subtract a symbol when a larger one follows.
- [Integer to Roman](https://leetcode.com/problems/integer-to-roman/) (medium). Greedy from the largest symbol.
- [Palindrome Number](/problems/palindrome-number) (easy). Reverse only half of the digits.
- [Valid Number](https://leetcode.com/problems/valid-number/) (hard). More rules: a small state machine.
- [Compare Version Numbers](https://leetcode.com/problems/compare-version-numbers/) (medium). Parse two texts side by side.
