## The problem

You are given a table `matrix` of integers with `m` rows and `n` columns. Find the longest path on which the values are **strictly increasing**, so each value is larger than the one before.

You may start at any cell. In each step you may go up, down, left or right. Diagonal steps are not allowed, and you may not leave the table. Return the number of cells on the longest such path.

## Examples

### Example 1

[[example 1]]

The path 1 → 2 → 6 → 9 has four cells.

### Example 2

[[example 2]]

The path 3 → 4 → 5 → 6 has four cells.

## Limits

- 1 ≤ m, n ≤ 200

[[try-first]]

## Understand it first

Stand on a cell and ask: "How long is the longest path that starts here?" You can only go to neighbours that are larger. If you knew their answers, yours would be easy: 1 + the best of them. The largest cell of all has no larger neighbour, so its answer is 1. Everything else builds on it.

## The limit that decides

The way must always rise, so circles are impossible and no list of visited cells is needed.

## Start simple: brute force

[[cost O(m·n·4^(m·n)) | O(m·n)]]

Start a search from each cell and try all increasing paths. The same cells are calculated again and again, on thousands of different ways: exponential time.

```js
function longestIncreasingPath(matrix) {
  const from = (r, c) => {
    let best = 1;
    for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
      if (matrix[nr]?.[nc] > matrix[r][c]) best = Math.max(best, 1 + from(nr, nc));
    return best;
  };
  return Math.max(...matrix.flatMap((row, r) => row.map((_, c) => from(r, c))));
}
```

## The best way: the key idea

[[cost O(m·n) | O(m·n)]]

The answer of a cell is always the same, no matter how you came to it. So **store it** when you calculate it for the first time. This is called memoization: recursion with a notebook. You do not even need a "visited" mark: the values must grow, so you can never come back to a cell on your path.

## The solution, step by step

1. Create a table memo filled with 0.
1. from(r, c): if memo already has a value, return it.
1. Set best = 1. For each neighbour with a larger value, best = the larger of best and 1 + from(neighbour).
1. Store best in memo and return it.
1. Call from for each cell, and return the largest result.

## The full code

```js
function longestIncreasingPath(matrix) {
  const memo = matrix.map(row => row.map(() => 0));
  const from = (r, c) => {
    if (memo[r][c]) return memo[r][c];
    let best = 1;
    for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
      if (matrix[nr]?.[nc] > matrix[r][c]) best = Math.max(best, 1 + from(nr, nc));
    return (memo[r][c] = best);
  };
  let longest = 0;
  matrix.forEach((row, r) => row.forEach((_, c) => (longest = Math.max(longest, from(r, c)))));
  return longest;
}
```

```py
from functools import cache

def longestIncreasingPath(matrix):
    m, n = len(matrix), len(matrix[0])

    @cache
    def start(r, c):
        best = 1
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < m and 0 <= nc < n and matrix[nr][nc] > matrix[r][c]:
                best = max(best, 1 + start(nr, nc))
        return best

    return max(start(r, c) for r in range(m) for c in range(n))
```

```cpp
int pathFrom(vector<vector<int>>& matrix, vector<vector<int>>& memo, int r, int c) {
    if (memo[r][c]) return memo[r][c];
    int best = 1, dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nc < 0 || nr >= (int)matrix.size() || nc >= (int)matrix[0].size()) continue;
        if (matrix[nr][nc] > matrix[r][c]) best = max(best, 1 + pathFrom(matrix, memo, nr, nc));
    }
    return memo[r][c] = best;
}

int longestIncreasingPath(vector<vector<int>>& matrix) {
    vector<vector<int>> memo(matrix.size(), vector<int>(matrix[0].size(), 0));
    int longest = 0;
    for (int r = 0; r < (int)matrix.size(); r++)
        for (int c = 0; c < (int)matrix[0].size(); c++)
            longest = max(longest, pathFrom(matrix, memo, r, c));
    return longest;
}
```

## Walk through an example

Take the rows 1 2 and 4 3.
1. from(1): the neighbours 2 and 4 are larger.
1. from(4): no larger neighbour, so 1.
1. from(2): the neighbour 3 is larger. from(3): the neighbour 4 is larger and has 1, so 2. Then from(2) = 3.
1. from(1) = 1 + max(1, 3) = 4. The path is 1, 2, 3, 4.

## Why it works, and what it costs

Each cell is calculated only once, with four neighbours: O(m · n) time and memory.

## What stays true at every step

A way only goes to **strictly** larger values, so it can never come back to a field. That is why no marks for visited fields are needed, and the answer for a field does not depend on how you got there. Only for this reason may it be stored.

## Common mistakes

- Using >= in place of >. Two equal neighbours would then call each other forever.
- Counting steps and not cells. A single cell has the length 1.

## An input that breaks a tempting shortcut

`matrix = [[7,7],[7,7]]`. If you allow equal values (`>=`), two neighbours with the same value call each other for ever. The right answer is **1**.

## What the interviewer asks next

- **Without recursion?** A topological order: begin with cells that have no larger neighbour.
- **Equal values allowed?** Then there can be circles, and the problem becomes hard.

## Remember this

If the answer of a cell depends only on the cell, calculate it once and write it down.

## Similar problems to practise

- [Longest Increasing Subsequence](/problems/longest-increasing-subsequence) (medium). The same on a line.
- [Number of Increasing Paths in a Grid](https://leetcode.com/problems/number-of-increasing-paths-in-a-grid/) (hard). Count paths instead of measuring them.
- [Parallel Courses III](https://leetcode.com/problems/parallel-courses-iii/) (hard). Longest weighted path in a graph without cycles.
- [Longest String Chain](https://leetcode.com/problems/longest-string-chain/) (medium). Nodes are words; edges add one letter.
- [Cherry Pickup](https://leetcode.com/problems/cherry-pickup/) (hard). Two walkers at once in the state.
