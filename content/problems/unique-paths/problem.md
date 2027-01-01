## The problem

A robot stands in the upper left corner of a grid with `m` rows and `n` columns. It wants to go to the lower right corner. In each step it can move either **one cell down** or **one cell to the right**.

Return the number of different paths it can take. The answer is at most 2 · 10⁹.

## Examples

### Example 1

[[example 1]]

In a grid with 3 rows and 7 columns there are 28 paths.

### Example 2

[[example 2]]

Right, down, down; or down, down, right; or down, right, down.

## Limits

- 1 ≤ m, n ≤ 100
- the answer is at most 2 × 10^9

[[try-first]]

## Understand it first

Think again about the last step. The robot can enter a cell only **from above** or **from the left**. So the number of paths to this cell is the sum of the paths to these two cells. In the first row there is only one path: always right. In the first column too: always down.

## The limit that decides

No obstacles, so there is even a formula.

## Start simple: brute force

[[cost O(2^(m+n)) | O(m + n)]]

Recursion over "right" and "down". The same cells are calculated again and again: exponential time.

```js
function uniquePaths(m, n) {
  const go = (r, c) => (r === 0 || c === 0 ? 1 : go(r - 1, c) + go(r, c - 1));
  return go(m - 1, n - 1);
}
```

```py
def uniquePaths(m, n):
    if m == 1 or n == 1:
        return 1
    return uniquePaths(m - 1, n) + uniquePaths(m, n - 1)
```

```cpp
int uniquePaths(int m, int n) {
    if (m == 1 || n == 1) return 1;
    return uniquePaths(m - 1, n) + uniquePaths(m, n - 1);
}
```

## A better way

[[cost O(m·n) | O(m·n)]]

Create a table with one number for each cell. Fill the first row and the first column with 1. Then calculate each cell: above + left. This is O(m · n) time and memory.

```js
function uniquePaths(m, n) {
  const paths = Array.from({ length: m }, () => new Array(n).fill(1));
  for (let r = 1; r < m; r++)
    for (let c = 1; c < n; c++) paths[r][c] = paths[r - 1][c] + paths[r][c - 1];
  return paths[m - 1][n - 1];
}
```

```py
def uniquePaths(m, n):
    paths = [[1] * n for _ in range(m)]
    for r in range(1, m):
        for c in range(1, n):
            paths[r][c] = paths[r - 1][c] + paths[r][c - 1]
    return paths[m - 1][n - 1]
```

```cpp
int uniquePaths(int m, int n) {
    vector<vector<int>> paths(m, vector<int>(n, 1));
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++) paths[r][c] = paths[r - 1][c] + paths[r][c - 1];
    return paths[m - 1][n - 1];
}
```

## The best way: the key idea

[[cost O(m·n) | O(n)]]

For a new row, you only need the row above. You can even use **one single row** and overwrite it: before you change a cell, it still contains the value from above. The cell to its left already has the new value. So the formula is simply row[c] = row[c] + row[c - 1].

## The solution, step by step

1. Create a row with n ones.
1. For each further row, for c from 1 to n - 1: add row[c - 1] to row[c].
1. Return the last value.

## The full code

```js
function uniquePaths(m, n) {
  const row = new Array(n).fill(1);
  for (let r = 1; r < m; r++)
    for (let c = 1; c < n; c++) row[c] += row[c - 1]; // above + left
  return row[n - 1];
}
```

```py
def uniquePaths(m, n):
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]  # above + left
    return row[-1]
```

```cpp
int uniquePaths(int m, int n) {
    vector<int> row(n, 1);
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++) row[c] += row[c - 1]; // above + left
    return row[n - 1];
}
```

## Walk through an example

Take m = 3 rows and n = 3 columns.
1. Row 1: 1, 1, 1.
1. Row 2: 1, 1 + 1 = 2, 1 + 2 = 3.
1. Row 3: 1, 2 + 1 = 3, 3 + 3 = 6. There are 6 paths.

## Why it works, and what it costs

Each cell is calculated once: O(m · n) time. One row needs O(n) memory. There is also a direct formula: of the m + n - 2 steps, you choose which m - 1 go down. This is the number of combinations "m + n - 2 choose m - 1".

## What stays true at every step

Each way reaches a cell from above or from the left, never both. In the row, the value is still the one from above, and the one before it is already the one from the left. So one row is enough.

## Common mistakes

- Leaving the first row or first column at 0.
- Mixing up rows and columns when they have different sizes.

## An input that breaks a tempting shortcut

`m = 3`, `n = 1`. There is only one way, straight down: **1**. With the formula, factorials quickly become larger than 2⁵³, and then JavaScript calculates inexactly. The table does not have this problem.

## What the interviewer asks next

- **The formula?** Choose which steps go down: C(m + n - 2, m - 1).
- **With obstacles?** The table stays. A blocked cell gets 0.

## Remember this

Paths to a cell = paths from above + paths from the left.

## Similar problems to practise

- [Unique Paths II](https://leetcode.com/problems/unique-paths-ii/) (medium). Blocked cells give 0.
- [Minimum Path Sum](/problems/minimum-path-sum) (medium). Min instead of sum.
- [Triangle](https://leetcode.com/problems/triangle/) (medium). A grid that is not a rectangle.
- [Dungeon Game](https://leetcode.com/problems/dungeon-game/) (hard). Work backwards from the goal.
- [Minimum Falling Path Sum](https://leetcode.com/problems/minimum-falling-path-sum/) (medium). Three possible parents.
- [Cherry Pickup II](https://leetcode.com/problems/cherry-pickup-ii/) (hard). Two walkers in the state.
