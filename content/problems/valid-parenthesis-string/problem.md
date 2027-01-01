## The problem

The text has `(`, `)` and `*`. Each star may count as `(`, as `)`, or as nothing. Return `true` if you can choose the stars so that all brackets fit.

## Examples

### Example 1

[[example 1]]

The star becomes an opening bracket.

### Example 2

[[example 2]]

The open bracket at the end can never be closed.

## Limits

- 1 ≤ s.length ≤ 100

[[try-first]]

## Understand it first

Without stars, one counter for the open brackets is enough. With stars you do not know the counter. But you know which values it can have.

## The limit that decides

100 characters: O(n²) or even O(n³) would pass. The step to O(n) shows that you understood why the set has no gap.

## Start simple: brute force

[[cost O(3ⁿ) | O(n)]]

Each star has three meanings. With 30 stars this is 200 trillion ways.

```py
def checkValidString(s):
    possible = {0}
    for c in s:
        step = {"(": (1,), ")": (-1,), "*": (-1, 0, 1)}[c]
        possible = {n + d for n in possible for d in step if n + d >= 0}
    return 0 in possible
```

## A better way

[[cost O(n²) | O(n)]]

Keep a set with all possible counters. Each character moves every value by one, and a star makes up to three values out of one.

## The best way: the key idea

[[cost O(n) | O(1)]]

This set never has a gap: 2, 3, 4, for example. So two numbers describe it: the smallest and the largest.

## The solution, step by step

1. `(`: both go up. `)`: both go down. `*`: the smallest goes down, the largest goes up.
1. If the largest is below 0, there are too many closing brackets: false.
1. The smallest is never below 0, because such choices are not allowed.
1. At the end, 0 must be possible: `low === 0`.

## The full code

```js
function checkValidString(s) {
  let low = 0, high = 0; // open brackets: at least, at most
  for (const c of s) {
    low += c === '(' ? 1 : -1;
    high += c === ')' ? -1 : 1;
    if (high < 0) return false;
    low = Math.max(low, 0);
  }
  return low === 0;
}
```

```py
def checkValidString(s):
    low = high = 0  # open brackets: at least, at most
    for c in s:
        low += 1 if c == "(" else -1
        high += -1 if c == ")" else 1
        if high < 0:
            return False
        low = max(low, 0)
    return low == 0
```

```cpp
bool checkValidString(string s) {
    int low = 0, high = 0; // open brackets: at least, at most
    for (char c : s) {
        low += c == '(' ? 1 : -1;
        high += c == ')' ? -1 : 1;
        if (high < 0) return false;
        low = max(low, 0);
    }
    return low == 0;
}
```

## Walk through an example

Take `(*))`.
1. `(`: 1 to 1. `*`: 0 to 2. `)`: -1 to 1, so 0 to 1. `)`: -1 to 0, so 0 to 0.
1. 0 is possible: true.

## Why it works, and what it costs

One walk and two numbers.

## What stays true at every step

The possible numbers of open brackets are exactly `low` to `high`.

## Common mistakes

- Deciding for each star at once.
- Only counting: `*(` has one star and one open bracket, but the order is wrong.
- Forgetting to raise `low` to 0.

## An input that breaks a tempting shortcut

`"*("`. Counting says: one open, one star, fine. The right answer is **false**, because the star stands before the bracket.

## What the interviewer asks next

- **Return the text with the chosen stars.** Use two stacks, one with open brackets and one with stars, and match positions.
- **Three kinds of brackets?** Then a range is not enough. Use dynamic programming over parts.

## Remember this

If you cannot decide, keep the range of possibilities.

## Similar problems to practise

- [Valid Parentheses](/problems/valid-parentheses) (easy). Three kinds of brackets, no stars.
- [Minimum Remove to Make Valid Parentheses](/problems/minimum-remove-to-make-valid-parentheses) (medium). Repair in place of check.
