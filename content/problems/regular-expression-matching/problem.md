## The problem

You are given a text `s` and a pattern `p`. Return `true` if the pattern fits the **entire** text, and not only a part of it. In the pattern, two characters are special:

- `.` fits any single letter.
- `*` means: the character directly **before** it appears any number of times, also zero times.

## Examples

### Example 1

[[example 1]]

The pattern "a" describes exactly one letter, but the text has two.

### Example 2

[[example 2]]

a* means any number of a, so also two.

## Limits

- 1 ≤ s.length ≤ 20
- 1 ≤ p.length ≤ 20
- s has only lowercase letters. p has lowercase letters, "." and "*"
- Before each "*" there is a character that it can repeat

[[try-first]]

## Understand it first

The star does not stand alone. It belongs to the character before it, so read `a*` as **one** building block: "any number of a". The difficulty is that you do not know how many. Do not decide it all at once. Ask only: do I use this block for one more letter, or am I finished with it?

## The limit that decides

Both strings have at most 20 characters. This sounds harmless, but trying out everything takes exponential time: a pattern such as `a*a*a*a*a*b` against many a tries out all ways of dividing the letters among the stars. On the other hand, there are only 21 · 21 = 441 pairs of beginnings. So calculate each pair once.

## Start simple: brute force

[[cost exponential | O(m + n)]]

Recursion from the front. If a star follows, there are two ways: leave out the block, or use one letter and stay at the block. Without a star, the letter must fit and both move on. It is short and good for explaining, but the same questions are asked again and again.

```js
function isMatch(s, p) {
  const go = (i, j) => {
    if (j === p.length) return i === s.length;
    const fits = i < s.length && (p[j] === '.' || p[j] === s[i]);
    if (p[j + 1] === '*') return go(i, j + 2) || (fits && go(i + 1, j)); // none, or one more
    return fits && go(i + 1, j + 1);
  };
  return go(0, 0);
}
```

```py
def isMatch(s, p):
    def go(i, j):
        if j == len(p):
            return i == len(s)
        fits = i < len(s) and p[j] in (s[i], ".")
        if j + 1 < len(p) and p[j + 1] == "*":
            return go(i, j + 2) or (fits and go(i + 1, j))  # none, or one more
        return fits and go(i + 1, j + 1)

    return go(0, 0)
```

```cpp
bool go(string& s, string& p, int i, int j) {
    if (j == (int)p.size()) return i == (int)s.size();
    bool fits = i < (int)s.size() && (p[j] == '.' || p[j] == s[i]);
    if (j + 1 < (int)p.size() && p[j + 1] == '*') return go(s, p, i, j + 2) || (fits && go(s, p, i + 1, j)); // none, or one more
    return fits && go(s, p, i + 1, j + 1);
}

bool isMatch(string s, string p) { return go(s, p, 0, 0); }
```

## A better way

[[cost O(m·n) | O(m·n)]]

A table. **dp[i][j]** says: do the first i letters of s fit the first j characters of p?

- **No star**: the last letter must fit, and the rest before it must also fit: dp[i - 1][j - 1].
- **Star, zero times**: the block is empty. Leave out two characters of the pattern: dp[i][j - 2].
- **Star, one more time**: the last letter fits the character before the star. Take away the letter but **keep the block**: dp[i - 1][j].

```js
function isMatch(s, p) {
  const m = s.length, n = p.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(false));
  dp[0][0] = true;
  for (let i = 0; i <= m; i++) // row 0 is the empty text
    for (let j = 1; j <= n; j++) {
      const fits = k => i > 0 && (p[k] === '.' || p[k] === s[i - 1]);
      if (p[j - 1] === '*') dp[i][j] = dp[i][j - 2] || (fits(j - 2) && dp[i - 1][j]);
      else dp[i][j] = fits(j - 1) && dp[i - 1][j - 1];
    }
  return dp[m][n];
}
```

```py
def isMatch(s, p):
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for i in range(m + 1):  # row 0 is the empty text
        fits = lambda k: i > 0 and p[k] in (s[i - 1], ".")
        for j in range(1, n + 1):
            if p[j - 1] == "*":
                dp[i][j] = dp[i][j - 2] or (fits(j - 2) and dp[i - 1][j])
            else:
                dp[i][j] = fits(j - 1) and dp[i - 1][j - 1]
    return dp[m][n]
```

```cpp
bool isMatch(string s, string p) {
    int m = s.size(), n = p.size();
    vector<vector<bool>> dp(m + 1, vector<bool>(n + 1));
    dp[0][0] = true;
    for (int i = 0; i <= m; i++) // row 0 is the empty text
        for (int j = 1; j <= n; j++) {
            auto fits = [&](int k) { return i > 0 && (p[k] == '.' || p[k] == s[i - 1]); };
            if (p[j - 1] == '*') dp[i][j] = dp[i][j - 2] || (fits(j - 2) && dp[i - 1][j]);
            else dp[i][j] = fits(j - 1) && dp[i - 1][j - 1];
        }
    return dp[m][n];
}
```

## The best way: the key idea

[[cost O(m·n) | O(n)]]

Each row needs only the row **above** and values further left in its own row. So two rows are enough. The important part is the beginning: row 0 is the empty text. It fits `a*`, `a*b*` and so on, because every star may mean zero.

## The solution, step by step

1. Row 0: above[0] = true. For each star, above[j] = above[j - 2]. Everything else is false.
1. For each letter c of the text, begin a new row with false.
1. If p[j - 1] is a star: row[j] = row[j - 2], or (p[j - 2] fits c and above[j]).
1. Otherwise: p[j - 1] fits c and above[j - 1].
1. At the end, return the last value of the last row.

## The full code

```js
function isMatch(s, p) {
  const n = p.length;
  let above = [true]; // the empty text against each beginning of p
  for (let j = 1; j <= n; j++) above[j] = p[j - 1] === '*' && above[j - 2];
  for (const c of s) {
    const fits = k => p[k] === '.' || p[k] === c;
    const row = [false]; // an empty pattern fits no letters
    for (let j = 1; j <= n; j++)
      row[j] = p[j - 1] === '*'
        ? row[j - 2] || (fits(j - 2) && above[j]) // none, or one more
        : fits(j - 1) && above[j - 1];
    above = row;
  }
  return above[n];
}
```

```py
def isMatch(s, p):
    n = len(p)
    above = [True] + [False] * n  # the empty text against each beginning of p
    for j in range(2, n + 1):
        above[j] = p[j - 1] == "*" and above[j - 2]
    for c in s:
        row = [False] * (n + 1)  # an empty pattern fits no letters
        for j in range(1, n + 1):
            if p[j - 1] == "*":  # none, or one more
                row[j] = row[j - 2] or (p[j - 2] in (c, ".") and above[j])
            else:
                row[j] = p[j - 1] in (c, ".") and above[j - 1]
        above = row
    return above[n]
```

```cpp
bool isMatch(string s, string p) {
    int n = p.size();
    vector<bool> above(n + 1); // the empty text against each beginning of p
    above[0] = true;
    for (int j = 2; j <= n; j++) above[j] = p[j - 1] == '*' && above[j - 2];
    for (char c : s) {
        vector<bool> row(n + 1); // an empty pattern fits no letters
        for (int j = 1; j <= n; j++) {
            auto fits = [&](int k) { return p[k] == '.' || p[k] == c; };
            row[j] = p[j - 1] == '*'
                ? row[j - 2] || (fits(j - 2) && above[j]) // none, or one more
                : fits(j - 1) && above[j - 1];
        }
        above = row;
    }
    return above[n];
}
```

## Walk through an example

Take s = "aab" and p = "c*a*b". The columns are "", c, c*, c*a, c*a*, c*a*b.
1. Row 0 (empty): yes, no, **yes**, no, **yes**, no.
1. a: no, no, no, yes, yes, no.
1. a: no, no, no, no, yes, no. "aa" fits c*a* because of "one more".
1. b: no, no, no, no, no, **yes**. b fits b, and above on the left there was a yes.
1. The answer is true.

## Why it works, and what it costs

m · n pairs, each in O(1): O(m · n) time. Two rows: O(n) memory.

## What stays true at every step

After a letter has been handled, `above[j]` says exactly whether the text **up to here** fits the first j characters of the pattern. Nothing is guessed: the star combines two answers that have already been calculated, one from this row and one from the row above.

## Common mistakes

- Setting row 0 to false, except for the first value.
- Treating the star like a joker that stands alone, as in file names.
- Looking at p[j - 1] for "one more time". That is the star itself. The character is at p[j - 2].
- Accepting it if the pattern fits only the beginning of the text.

## An input that breaks a tempting shortcut

`s = "aab"`, `p = "c*a*b"`. If row 0 is false except for the first value, the c* at the beginning can never mean "nothing". Then the whole table stays false, although the right answer is **true**. Row 0 is not a detail. It is the place where the "zero times" begins.

## Compare it with its neighbours

[Edit Distance](/problems/edit-distance) has the same grid: two beginnings, and each cell looks at its neighbours. There row 0 is 0, 1, 2 and so on, because letters can be inserted for a price. Here it is yes or no, and only stars continue the yes. Both times, the empty row carries the meaning of "nothing". If you can explain it, you have understood the table.

## What the interviewer asks next

- **Why are real engines sometimes very slow?** Many of them try and go back. With nested stars this grows exponentially.
- **How do you avoid this in production?** Use an engine without going back (RE2), or a time limit.

## Remember this

The star has two choices: zero times (two to the left) or one more time (one up).

## Similar problems to practise

- [Edit Distance](/problems/edit-distance) (medium). The same grid with three choices.
- [Wildcard Matching](https://leetcode.com/problems/wildcard-matching/) (hard). The star stands alone and covers any stretch.
- [Distinct Subsequences](https://leetcode.com/problems/distinct-subsequences/) (hard). Count the ways in place of yes or no.
- [Interleaving String](https://leetcode.com/problems/interleaving-string/) (medium). Two beginnings decide about a third text.
