## The problem

You are given a string `s`. Return the number of substrings that are **palindromes**. A palindrome reads the same forwards and backwards, such as "aba" or "abba". A single letter is also a palindrome. A substring is a part of the text without gaps.

Substrings that start or end at different places are counted separately, even if they contain the same letters.

## Examples

### Example 1

[[example 1]]

Only the three single letters "a", "b" and "c".

### Example 2

[[example 2]]

Three times "a", twice "aa" and once "aaa".

## Limits

- 1 ≤ s.length ≤ 1000

[[try-first]]

## Understand it first

Every palindrome has a **centre**, and the letters on both sides of it are mirror images. If you take away the outer letters of a palindrome, a smaller palindrome remains. So you can also go the other way: start in the centre, and let it grow as long as the outer letters are equal.

## The limit that decides

1,000 letters: n² is a million.

## Start simple: brute force

[[cost O(n³) | O(1)]]

Take each substring and check it: O(n²) substrings with up to n steps each: O(n³).

```js
function countSubstrings(s) {
  let count = 0;
  for (let i = 0; i < s.length; i++)
    for (let j = i + 1; j <= s.length; j++) {
      const part = s.slice(i, j);
      if (part === [...part].reverse().join('')) count++;
    }
  return count;
}
```

## A better way

[[cost O(n²) | O(n²)]]

A table: the substring from i to j is a palindrome if its first and last letter are equal and the part between them is a palindrome. If you fill the table from short to long, you need O(n²) time, but also O(n²) memory.

```js
function countSubstrings(s) {
  const n = s.length, pal = Array.from({ length: n }, () => new Array(n).fill(false));
  let count = 0;
  for (let i = n - 1; i >= 0; i--)
    for (let j = i; j < n; j++) {
      pal[i][j] = s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1]);
      if (pal[i][j]) count++;
    }
  return count;
}
```

## The best way: the key idea

[[cost O(n²) | O(1)]]

Go through all possible centres and expand each one to both sides. Each successful step is one more palindrome. There are two kinds of centres: **a letter** (for odd lengths such as "aba") and **the gap between two letters** (for even lengths such as "abba"). Together there are 2n - 1.

## The solution, step by step

1. expand(lo, hi): while both positions are inside the text and the letters are equal, raise the counter, and move lo to the left and hi to the right.
1. For each i: call expand(i, i) and expand(i, i + 1).
1. Return the counter.

## The full code

```js
function countSubstrings(s) {
  let count = 0;
  const expand = (lo, hi) => {
    while (lo >= 0 && hi < s.length && s[lo] === s[hi]) {
      count++;
      lo--;
      hi++;
    }
  };
  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return count;
}
```

```py
def countSubstrings(s):
    count = 0
    for i in range(len(s)):
        for lo, hi in ((i, i), (i, i + 1)):
            while lo >= 0 and hi < len(s) and s[lo] == s[hi]:
                count += 1
                lo -= 1
                hi += 1
    return count
```

```cpp
int countSubstrings(string s) {
    int count = 0, n = s.size();
    for (int i = 0; i < n; i++)
        for (int even = 0; even < 2; even++)
            for (int lo = i, hi = i + even; lo >= 0 && hi < n && s[lo] == s[hi]; lo--, hi++) count++;
    return count;
}
```

## Walk through an example

Take s = "aaa".
1. Centre 0: "a". Nothing further on the left. Gap 0–1: "aa". Count 2.
1. Centre 1: "a", then "aaa". Gap 1–2: "aa". Count 5.
1. Centre 2: "a". Count 6.

## Why it works, and what it costs

There are 2n - 1 centres, and each can expand up to n / 2 times: O(n²) time and O(1) memory.

## What stays true at every step

Every palindrome has exactly one centre: a letter or the gap between two. Starting from it, each successful step outwards is one more palindrome. At the first mismatch, no wider one is possible.

## Common mistakes

- Forgetting the centres between two letters. Then all palindromes with an even length are missing.
- Checking the letters before the borders.

## An input that breaks a tempting shortcut

`s = "aa"`. If you only use letters as centres, you find 2. The right answer is **3**, because "aa" has its centre in the **gap**.

## What the interviewer asks next

- **In O(n)?** Manacher’s algorithm. Know that it exists. Hardly anybody asks for the code.
- **Only different ones?** A palindromic tree, or a set of hashes.

## Remember this

Palindromes grow from the centre. There are two kinds of centres: a letter and a gap.

## Similar problems to practise

- [Longest Palindromic Substring](/problems/longest-palindromic-substring) (medium). Keep the longest instead of the count.
- [Palindrome Partitioning](/problems/palindrome-partitioning) (medium). Cut the string into such parts.
- [Longest Palindromic Subsequence](/problems/longest-palindromic-subsequence) (medium). Letters may be skipped.
- [Count Binary Substrings](https://leetcode.com/problems/count-binary-substrings/) (easy). Another count around a centre.
