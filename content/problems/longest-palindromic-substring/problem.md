## The problem

You are given a string `s`. Return the **longest substring** that is a palindrome, so it reads the same forwards and backwards. If there are several with the same largest length, you may return any of them.

## Examples

### Example 1

[[example 1]]

"bb" is longer than any single letter.

### Example 2

[[example 2]]

A single letter is a palindrome.

## Limits

- 1 ≤ s.length ≤ 1000

[[try-first]]

## Understand it first

This is the sister of "Palindromic Substrings". There you counted each success. Here you remember the largest one. Again, begin in the centre and go outwards, as long as the letters on both sides are equal.

## The limit that decides

1,000 letters: growing from the middle is fast enough.

## Start simple: brute force

[[cost O(n³) | O(1)]]

Check each substring and keep the longest: O(n³).

```js
function longestPalindrome(s) {
  for (let len = s.length; len > 0; len--)
    for (let i = 0; i + len <= s.length; i++) {
      const part = s.slice(i, i + len);
      if (part === [...part].reverse().join('')) return part;
    }
  return '';
}
```

## A better way

[[cost O(n²) | O(n²)]]

A table in which each entry says whether the part from i to j is a palindrome: the ends must be equal, and the inner part must be a palindrome. O(n²) time and memory.

```js
function longestPalindrome(s) {
  const n = s.length, pal = s.split('').map(() => new Array(n).fill(false));
  let best = '';
  for (let i = n - 1; i >= 0; i--)
    for (let j = i; j < n; j++) {
      pal[i][j] = s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1]);
      if (pal[i][j] && j - i + 1 > best.length) best = s.slice(i, j + 1);
    }
  return best;
}
```

## The best way: the key idea

[[cost O(n²) | O(1)]]

Expand around each of the 2n - 1 centres. When the expansion stops, lo and hi are each **one step too far**. So the palindrome goes from lo + 1 to hi - 1, and its length is hi - lo - 1. Store only the start and the length, and cut the text out once at the end.

## The solution, step by step

1. Set start = 0 and size = 0.
1. expand(lo, hi): as long as both are inside the text and the letters are equal, move both outwards.
1. If hi - lo - 1 is larger than size, store it, together with start = lo + 1.
1. Call expand(i, i) and expand(i, i + 1) for each i.
1. Return the piece of length size from start.

## The full code

```js
function longestPalindrome(s) {
  let start = 0, size = 0;
  const expand = (lo, hi) => {
    while (lo >= 0 && hi < s.length && s[lo] === s[hi]) {
      lo--;
      hi++;
    }
    if (hi - lo - 1 > size) { // the last good range is lo + 1 .. hi - 1
      size = hi - lo - 1;
      start = lo + 1;
    }
  };
  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return s.slice(start, start + size);
}
```

```py
def longestPalindrome(s):
    best = ''
    for i in range(len(s)):
        for lo, hi in ((i, i), (i, i + 1)):
            while lo >= 0 and hi < len(s) and s[lo] == s[hi]:
                lo -= 1
                hi += 1
            if hi - lo - 1 > len(best):  # the last good range is lo + 1 .. hi - 1
                best = s[lo + 1:hi]
    return best
```

```cpp
string longestPalindrome(string s) {
    int start = 0, size = 0, n = s.size();
    for (int i = 0; i < n; i++)
        for (int even = 0; even < 2; even++) {
            int lo = i, hi = i + even;
            while (lo >= 0 && hi < n && s[lo] == s[hi]) {
                lo--;
                hi++;
            }
            if (hi - lo - 1 > size) { // the last good range is lo + 1 .. hi - 1
                size = hi - lo - 1;
                start = lo + 1;
            }
        }
    return s.substr(start, size);
}
```

## Walk through an example

Take s = "cbbd".
1. The letters alone give the size 1.
1. The gap between the two b: b = b, so go outwards. c and d are different: stop with lo = 0 and hi = 3.
1. The length is 3 - 0 - 1 = 2, and the start is 1. The result is "bb".

## Why it works, and what it costs

2n - 1 centres with at most n / 2 steps each: O(n²) time, O(1) memory. There is also Manacher's algorithm with O(n), but nobody expects you to write it in an interview. It is enough to know that it exists.

## What stays true at every step

For each centre, you find the longest palindrome with this centre, because you only stop when it is not possible to go on. The best of all 2n - 1 centres is the answer.

## Common mistakes

- An error of one when you calculate the length. Remember that the loop stops one step too late.
- Cutting out and storing the text after each expansion, which creates many copies.

## An input that breaks a tempting shortcut

`s = "abcdba"`. It is tempting to search for the longest common part of the text and its reverse, "abdcba". You find "ab", which is not a palindrome at all. The right answer has length 1, for example **"a"**.

## What the interviewer asks next

- **Why 2n - 1 middles?** A palindrome of even length has its middle between two letters.
- **The letters need not stand together?** That is the subsequence. Use a table.

## Remember this

The same expansion as for counting, but remember the start and length of the largest.

## Similar problems to practise

- [Palindromic Substrings](/problems/palindromic-substrings) (medium). Count the expansions.
- [Longest Palindromic Subsequence](/problems/longest-palindromic-subsequence) (medium). Gaps are allowed, so interval DP.
- [Palindrome Partitioning](/problems/palindrome-partitioning) (medium). Backtrack over palindrome pieces.
- [Shortest Palindrome](https://leetcode.com/problems/shortest-palindrome/) (hard). Longest palindrome at the start, using KMP.
- [Valid Palindrome III](https://leetcode.com/problems/valid-palindrome-iii/) (hard). Allow k deletions.
