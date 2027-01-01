## The problem

You are given two strings, `text1` and `text2`. Return the length of their longest **common subsequence**. If there is none, return 0.

You get a subsequence by deleting some letters, or none, without changing the order of the others. For example, "ace" is a subsequence of "abcde", but "aec" is not. A common subsequence is a subsequence of both strings.

## Examples

### Example 1

[[example 1]]

"ace" is contained in both and has three letters.

### Example 2

[[example 2]]

The two texts have no letter in common.

## Limits

- 1 ≤ text1.length, text2.length ≤ 1000

[[try-first]]

## Understand it first

Look at the **last letters** of both texts. If they are equal, you can use this letter, and the question remains for the two texts without their last letter. If they are different, they cannot both be the end of the common part. So leave out the last letter of the first text, or that of the second, and take the better result. Tools that show the differences between two files work according to this idea.

## The limit that decides

1,000 letters each: a million cells.

## Start simple: brute force

[[cost O(2^(m+n)) | O(m + n)]]

Write this directly as a recursion. For different letters it calls itself twice, so the time is exponential.

```js
function longestCommonSubsequence(text1, text2) {
  const go = (i, j) => {
    if (i === text1.length || j === text2.length) return 0;
    if (text1[i] === text2[j]) return 1 + go(i + 1, j + 1);
    return Math.max(go(i + 1, j), go(i, j + 1));
  };
  return go(0, 0);
}
```

```py
def longestCommonSubsequence(text1, text2):
    def go(i, j):
        if i == len(text1) or j == len(text2):
            return 0
        if text1[i] == text2[j]:
            return 1 + go(i + 1, j + 1)
        return max(go(i + 1, j), go(i, j + 1))

    return go(0, 0)
```

```cpp
int go(string& a, string& b, int i, int j) {
    if (i == a.size() || j == b.size()) return 0;
    if (a[i] == b[j]) return 1 + go(a, b, i + 1, j + 1);
    return max(go(a, b, i + 1, j), go(a, b, i, j + 1));
}

int longestCommonSubsequence(string text1, string text2) { return go(text1, text2, 0, 0); }
```

## A better way

[[cost O(m·n) | O(m·n)]]

There are only (m + 1) · (n + 1) different questions: the first i letters of one text with the first j letters of the other. Write the answers into a table. With equal letters: the value diagonally above + 1. Otherwise: the larger of the value above and the value on the left.

```js
function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = text1[i - 1] === text2[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[m][n];
}
```

```py
def longestCommonSubsequence(text1, text2):
    a, b = len(text1), len(text2)
    best = [[0] * (b + 1) for _ in range(a + 1)]
    for i in range(1, a + 1):
        for j in range(1, b + 1):
            if text1[i - 1] == text2[j - 1]:
                best[i][j] = best[i - 1][j - 1] + 1
            else:
                best[i][j] = max(best[i - 1][j], best[i][j - 1])
    return best[a][b]
```

```cpp
int longestCommonSubsequence(string text1, string text2) {
    int a = text1.size(), b = text2.size();
    vector<vector<int>> best(a + 1, vector<int>(b + 1, 0));
    for (int i = 1; i <= a; i++)
        for (int j = 1; j <= b; j++)
            best[i][j] = text1[i - 1] == text2[j - 1] ? best[i - 1][j - 1] + 1 : max(best[i - 1][j], best[i][j - 1]);
    return best[a][b];
}
```

## The best way: the key idea

[[cost O(m·n) | O(min(m, n))]]

Each row needs only the row directly above it. So keep two rows, `above` and `row`. If you put the shorter text into the columns, the rows are as short as possible.

## The solution, step by step

1. Exchange the texts, if necessary, so that text2 is the shorter one.
1. Set above to a row of zeros.
1. For each letter of text1, begin a new row with 0.
1. For each letter of text2: if both are equal, row[j] = above[j - 1] + 1. Otherwise row[j] = the larger of above[j] and row[j - 1].
1. Set above = row. At the end, return its last value.

## The full code

```js
function longestCommonSubsequence(text1, text2) {
  if (text1.length < text2.length) [text1, text2] = [text2, text1];
  let above = new Array(text2.length + 1).fill(0);
  for (const ch of text1) {
    const row = [0];
    for (let j = 1; j <= text2.length; j++)
      row[j] = ch === text2[j - 1] ? above[j - 1] + 1 : Math.max(above[j], row[j - 1]);
    above = row;
  }
  return above[text2.length];
}
```

```py
def longestCommonSubsequence(text1, text2):
    if len(text1) < len(text2):
        text1, text2 = text2, text1
    above = [0] * (len(text2) + 1)
    for ch in text1:
        row = [0]
        for j, other in enumerate(text2, 1):
            row.append(above[j - 1] + 1 if ch == other else max(above[j], row[j - 1]))
        above = row
    return above[-1]
```

```cpp
int longestCommonSubsequence(string text1, string text2) {
    if (text1.size() < text2.size()) swap(text1, text2);
    int n = text2.size();
    vector<int> above(n + 1, 0);
    for (char ch : text1) {
        vector<int> row(n + 1, 0);
        for (int j = 1; j <= n; j++)
            row[j] = ch == text2[j - 1] ? above[j - 1] + 1 : max(above[j], row[j - 1]);
        above = row;
    }
    return above[n];
}
```

## Walk through an example

Take "abc" and "ac".
1. Letter a: equal to a, so 1. For c: the larger of 0 and 1, which is 1. Row: 0, 1, 1.
1. Letter b: no equal letter. Row: 0, 1, 1.
1. Letter c: for a, take 1 from above. For c: equal, so 1 + 1 = 2. Row: 0, 1, 2. The answer is 2.

## Why it works, and what it costs

Each pair of positions is calculated once: O(m · n) time, and O(min(m, n)) memory for the rows.

## What stays true at every step

Each cell answers the question for two beginnings. If the last letters are equal, they may be used together without losing anything. Otherwise at least one of the two is not needed.

## Common mistakes

- Using `above[j]` + 1 for equal letters. Then one letter could be used twice. It must be the diagonal value.
- Mixing up substring (without gaps) and subsequence (with gaps).

## An input that breaks a tempting shortcut

`text1 = "ab"`, `text2 = "ba"`. Both contain the same letters, but the order counts. The right answer is **1**. With only one row, you have to **save** the diagonal value before you overwrite it. Otherwise you count a letter twice.

## What the interviewer asks next

- **Return the text?** Keep the table and walk back from the corner.
- **How does git diff use this?** On lines and not on letters, with a faster method for small changes (Myers).

## Remember this

Equal: diagonal + 1. Different: the better of above and left.

## Similar problems to practise

- [Edit Distance](/problems/edit-distance) (medium). Three choices on a mismatch instead of two.
- [Longest Palindromic Subsequence](/problems/longest-palindromic-subsequence) (medium). LCS of the string and its reverse.
- [Shortest Common Supersequence](https://leetcode.com/problems/shortest-common-supersequence/) (hard). Walk the table back to build the text.
- [Distinct Subsequences](https://leetcode.com/problems/distinct-subsequences/) (hard). Count matches instead of the length.
- [Maximum Length of Repeated Subarray](https://leetcode.com/problems/maximum-length-of-repeated-subarray/) (medium). Contiguous, so reset to 0 on a mismatch.
- [Delete Operation for Two Strings](https://leetcode.com/problems/delete-operation-for-two-strings/) (medium). Both lengths minus twice the LCS.
