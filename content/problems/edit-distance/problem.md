## The problem

You are given two strings, `word1` and `word2`. You want to turn word1 into word2. In each operation you may do **one** of these things:

- insert a letter,
- delete a letter,
- replace one letter with another one.

Return the smallest number of operations. One or both strings may be empty.

## Examples

### Example 1

[[example 1]]

horse → rorse (replace h with r) → rose (delete r) → ros (delete e).

### Example 2

[[example 2]]

Five operations are needed, for example one deletion, three replacements and one insertion.

## Limits

- 0 ≤ word1.length, word2.length ≤ 500

[[try-first]]

## Understand it first

Spelling correction works like this: the suggested word is the one with the smallest distance from what you typed. Look at the last letters again. If they are equal, there is nothing to do for them. If they differ, you have three possibilities for the last operation: delete the last letter of word1, insert the last letter of word2, or replace one with the other. Take the cheapest.

## The limit that decides

500 letters each: 250,000 cells.

## Start simple: brute force

[[cost O(3^(m+n)) | O(m + n)]]

Try all three operations at each difference with recursion: exponential time.

```js
function minDistance(word1, word2) {
  const go = (i, j) => {
    if (i === word1.length) return word2.length - j;
    if (j === word2.length) return word1.length - i;
    if (word1[i] === word2[j]) return go(i + 1, j + 1);
    return 1 + Math.min(go(i + 1, j), go(i, j + 1), go(i + 1, j + 1));
  };
  return go(0, 0);
}
```

```py
def minDistance(word1, word2):
    def go(i, j):
        if i == len(word1):
            return len(word2) - j
        if j == len(word2):
            return len(word1) - i
        if word1[i] == word2[j]:
            return go(i + 1, j + 1)
        return 1 + min(go(i + 1, j), go(i, j + 1), go(i + 1, j + 1))  # delete, insert, replace

    return go(0, 0)
```

```cpp
int go(string& a, string& b, int i, int j) {
    if (i == a.size()) return b.size() - j;
    if (j == b.size()) return a.size() - i;
    if (a[i] == b[j]) return go(a, b, i + 1, j + 1);
    return 1 + min({go(a, b, i + 1, j), go(a, b, i, j + 1), go(a, b, i + 1, j + 1)}); // delete, insert, replace
}

int minDistance(string word1, string word2) { return go(word1, word2, 0, 0); }
```

## A better way

[[cost O(m·n) | O(m·n)]]

A table: dp[i][j] is the number of operations that turn the first i letters of word1 into the first j letters of word2. The first row is 0, 1, 2 and so on, because from an empty word you must insert j letters. The first column is similar: delete i letters.

```js
function minDistance(word1, word2) {
  const m = word1.length, n = word2.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = word1[i - 1] === word2[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  return dp[m][n];
}
```

```py
def minDistance(word1, word2):
    a, b = len(word1), len(word2)
    edits = [[i + j for j in range(b + 1)] for i in range(a + 1)]
    for i in range(1, a + 1):
        for j in range(1, b + 1):
            if word1[i - 1] == word2[j - 1]:
                edits[i][j] = edits[i - 1][j - 1]
            else:
                edits[i][j] = 1 + min(edits[i - 1][j], edits[i][j - 1], edits[i - 1][j - 1])
    return edits[a][b]
```

```cpp
int minDistance(string word1, string word2) {
    int a = word1.size(), b = word2.size();
    vector<vector<int>> edits(a + 1, vector<int>(b + 1));
    for (int i = 0; i <= a; i++)
        for (int j = 0; j <= b; j++) {
            if (i == 0 || j == 0) edits[i][j] = i + j;
            else if (word1[i - 1] == word2[j - 1]) edits[i][j] = edits[i - 1][j - 1];
            else edits[i][j] = 1 + min({edits[i - 1][j], edits[i][j - 1], edits[i - 1][j - 1]});
        }
    return edits[a][b];
}
```

## The best way: the key idea

[[cost O(m·n) | O(n)]]

As with the longest common subsequence, only the previous row is needed. The three neighbours have clear meanings: **above** = delete, **left** = insert, **diagonal** = replace.

## The solution, step by step

1. Set above = [0, 1, 2, ..., n].
1. For each letter i of word1, begin a new row with the value i.
1. If the two letters are equal, row[j] = above[j - 1].
1. Otherwise row[j] = 1 + the smallest of above[j], row[j - 1] and above[j - 1].
1. Set above = row. At the end, return the last value.

## The full code

```js
function minDistance(word1, word2) {
  const n = word2.length;
  let above = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= word1.length; i++) {
    const row = [i];
    for (let j = 1; j <= n; j++)
      row[j] = word1[i - 1] === word2[j - 1]
        ? above[j - 1]
        : 1 + Math.min(above[j], row[j - 1], above[j - 1]); // delete, insert, replace
    above = row;
  }
  return above[n];
}
```

```py
def minDistance(word1, word2):
    above = list(range(len(word2) + 1))
    for i, a in enumerate(word1, 1):
        row = [i]
        for j, b in enumerate(word2, 1):
            if a == b:
                row.append(above[j - 1])
            else:  # delete, insert, replace
                row.append(1 + min(above[j], row[j - 1], above[j - 1]))
        above = row
    return above[-1]
```

```cpp
int minDistance(string word1, string word2) {
    int n = word2.size();
    vector<int> above(n + 1);
    iota(above.begin(), above.end(), 0);
    for (int i = 1; i <= (int)word1.size(); i++) {
        vector<int> row(n + 1, i);
        for (int j = 1; j <= n; j++)
            row[j] = word1[i - 1] == word2[j - 1]
                ? above[j - 1]
                : 1 + min({above[j], row[j - 1], above[j - 1]}); // delete, insert, replace
        above = row;
    }
    return above[n];
}
```

## Walk through an example

Take "cat" and "at".
1. Start: 0, 1, 2.
1. c: 1, 1, 2.
1. a: 2, 1, 2. For a = a, the diagonal value 1 was taken.
1. t: 3, 2, 1. For t = t, the diagonal value 1 was taken.
1. The answer is 1: delete the c.

## Why it works, and what it costs

Each pair of positions is calculated once: O(m · n) time and O(n) memory.

## What stays true at every step

Each cell is the smallest number of steps for two beginnings. The last step was inserting, deleting, replacing, or nothing if the letters are equal. The first row and column are 0, 1, 2 and so on: only inserting or only deleting.

## Common mistakes

- Filling the first row and column with 0.
- Adding 1 also when the letters are equal.
- Being unable to explain which neighbour stands for which operation. Interviewers like to ask this.

## An input that breaks a tempting shortcut

`word1 = "abcdef"`, `word2 = "bcdefg"`. Comparing place by place finds 6 differences. The right answer is **2**: delete the a at the front and insert the g at the end.

## What the interviewer asks next

- **Only “at most k changes”?** Calculate only a strip of width 2k + 1 along the diagonal.
- **Show the changes?** Keep the table and walk back.

## Remember this

Equal: take the diagonal. Different: 1 + min(delete, insert, replace).

## Similar problems to practise

- [One Edit Distance](https://leetcode.com/problems/one-edit-distance/) (medium). At most one edit: two pointers.
- [Delete Operation for Two Strings](https://leetcode.com/problems/delete-operation-for-two-strings/) (medium). No replacing allowed.
- [Minimum ASCII Delete Sum for Two Strings](https://leetcode.com/problems/minimum-ascii-delete-sum-for-two-strings/) (medium). Deletes have different costs.
- [Regular Expression Matching](/problems/regular-expression-matching) (hard). The same grid with pattern rules.
- [Wildcard Matching](https://leetcode.com/problems/wildcard-matching/) (hard). A star covers any stretch.
- [Interleaving String](https://leetcode.com/problems/interleaving-string/) (medium). Two strings feed a third.
