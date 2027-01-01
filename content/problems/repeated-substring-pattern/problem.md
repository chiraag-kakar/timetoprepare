## The problem

Return `true` if `s` is made of one shorter piece that is repeated two or more times.

## Examples

### Example 1

[[example 1]]

`ab` twice.

### Example 2

[[example 2]]

No piece fits.

## Limits

- 1 ≤ s.length ≤ 10,000

[[try-first]]

## Understand it first

If `abab` is moved by 2, it lies exactly on itself. A text that consists of repeats has such a move. A text without repeats has none, except by 0 or by its full length.

## The limit that decides

The piece must divide the length. For 10,000 letters there are at most 64 such lengths.

## Start simple: brute force

[[cost O(n · √n) | O(n)]]

The length of the piece must divide n. Try each such length and compare. This is already good.

```py
def repeatedSubstringPattern(s):
    n = len(s)
    return any(n % k == 0 and s[:k] * (n // k) == s for k in range(1, n))
```

## The best way: the key idea

[[cost O(n) | O(n)]]

In `s + s`, the text `s` appears at the start and in the middle. Cut off the first and the last letter, and these two are broken. If `s` still appears, it lies on a move in between. So it repeats.

## The solution, step by step

1. Build `s + s` without its first and last letter.
1. Search for `s` in it.

## The full code

```js
function repeatedSubstringPattern(s) {
  return (s + s).slice(1, -1).includes(s);
}
```

```py
def repeatedSubstringPattern(s):
    return s in (s + s)[1:-1]
```

```cpp
bool repeatedSubstringPattern(string s) {
    return (s + s).substr(1, 2 * s.size() - 2).find(s) != string::npos;
}
```

## Walk through an example

Take `abab`.
1. Twice: `abababab`. Without the ends: `bababa`.
1. `abab` is in it, at position 1: true.

## Why it works, and what it costs

One search in a text of length 2n - 2. Built-in searches are fast on usual texts. KMP guarantees O(n).

## What stays true at every step

`s` appears in `s + s` at position k exactly if moving s by k places in a circle gives s again.

## Common mistakes

- Forgetting to cut off the ends. Then the answer is always true.
- Allowing the whole text as the piece.

## An input that breaks a tempting shortcut

`"aabaa"`. It begins and ends with `aa`, so a look at the ends suggests a pattern. The right answer is **false**.

## What the interviewer asks next

- **How would KMP do it?** Take the longest border b of the text. It repeats exactly if b > 0 and n is divisible by n - b.
- **How often does it repeat?** n divided by the first move that fits.

## Remember this

Write it twice to see all moves at once.

## Similar problems to practise

- [Find the Index of the First Occurrence](/problems/find-the-index-of-the-first-occurrence-in-a-string) (easy). The search that is used here.
- [Rotate String](/problems/rotate-string) (easy). The same doubling trick.
- [Shortest Palindrome](https://leetcode.com/problems/shortest-palindrome/) (hard). The longest border of a text.
