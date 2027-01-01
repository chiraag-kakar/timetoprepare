## The problem

You may remove any letters of `s`, but not change their order. Return the length of the longest palindrome that can be left.

## Examples

### Example 1

[[example 1]]

`bbbb`.

### Example 2

[[example 2]]

`bb`.

## Limits

- 1 ≤ s.length ≤ 1,000
- Only small letters

[[try-first]]

## Understand it first

Look only at the first and the last letter. If they are equal, both belong to a best answer, and the inside is a smaller problem. If not, at least one of them must go.

## The limit that decides

1,000 letters allow n² = a million steps, but not n³.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Each letter stays or goes: 2ⁿ ways.

```py
def longestPalindromeSubseq(s):
    @lru_cache(None)
    def go(a, b):
        if a >= b:
            return int(a == b)
        return 2 + go(a + 1, b - 1) if s[a] == s[b] else max(go(a + 1, b), go(a, b - 1))
    return go(0, len(s) - 1)
```

## The best way: the key idea

[[cost O(n²) | O(n)]]

Let `best(a, b)` be the answer for the part from a to b. Equal ends: 2 plus the inside. Different ends: the better of “without the first” and “without the last”. Fill from short parts to long ones. One row is enough if you remember the value of the inside.

## The solution, step by step

1. Go with `a` from the back to the front. One letter has the length 1.
1. For each `b` after `a`: equal letters give inside + 2. Otherwise take the larger of the two neighbours.
1. The answer is the value for the whole text.

## The full code

```js
function longestPalindromeSubseq(s) {
  const best = new Array(s.length).fill(0); // best[b] for the part a..b
  for (let a = s.length - 1; a >= 0; a--) {
    best[a] = 1;
    for (let b = a + 1, inner = 0; b < s.length; b++) {
      const below = best[b]; // the part a + 1..b
      best[b] = s[a] === s[b] ? inner + 2 : Math.max(below, best[b - 1]);
      inner = below;
    }
  }
  return best[s.length - 1];
}
```

```py
def longestPalindromeSubseq(s):
    n = len(s)
    best = [0] * n  # best[b] for the part a..b
    for a in range(n - 1, -1, -1):
        best[a], inner = 1, 0
        for b in range(a + 1, n):
            below = best[b]  # the part a + 1..b
            best[b] = inner + 2 if s[a] == s[b] else max(below, best[b - 1])
            inner = below
    return best[-1]
```

```cpp
int longestPalindromeSubseq(string s) {
    int n = s.size();
    vector<int> best(n, 0); // best[b] for the part a..b
    for (int a = n - 1; a >= 0; a--) {
        best[a] = 1;
        for (int b = a + 1, inner = 0; b < n; b++) {
            int below = best[b]; // the part a + 1..b
            best[b] = s[a] == s[b] ? inner + 2 : max(below, best[b - 1]);
            inner = below;
        }
    }
    return best[n - 1];
}
```

## Walk through an example

Take `cbbd`.
1. Part `bb`: equal ends, 0 + 2 = 2.
1. `cbb`: c and b differ: the better of `bb` (2) and `cb` (1) is 2.
1. `cbbd`: the better of `bbd` (2) and `cbb` (2) is 2.

## Why it works, and what it costs

There are about n²/2 parts, each with one step.

## What stays true at every step

When you calculate the part a to b, all parts that begin later are finished.

## Common mistakes

- Mixing it up with the substring problem.
- Filling the table row by row from the front. The inside is then not ready.
- Overwriting the value of the inside before you need it.

## An input that breaks a tempting shortcut

`"agbdba"`. If you grow from the middle as for substrings, you find `bdb` with length 3. The right answer is **5**: `abdba`.

## What the interviewer asks next

- **Return the palindrome itself.** Keep the whole table and walk back.
- **Why is it the longest common subsequence of the text and its reverse?** A palindrome reads the same in both. Showing that the lengths are equal is a nice exercise.

## Remember this

Equal ends: take both. Otherwise drop one.

## Similar problems to practise

- [Longest Palindromic Substring](/problems/longest-palindromic-substring) (medium). The letters must stand together.
- [Longest Common Subsequence](/problems/longest-common-subsequence) (medium). Compare the text with its reverse: the same answer.
- [Minimum Insertion Steps](https://leetcode.com/problems/minimum-insertion-steps-to-make-a-string-palindrome/) (hard). Length minus this answer.
