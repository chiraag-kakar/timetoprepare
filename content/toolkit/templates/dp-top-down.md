---
title: "DP top-down: recursion plus memo"
function: "cheapestPath"
---

Write the plain recursion first. If the same arguments repeat, save the answer. This one finds the cheapest path down a grid, moving right or down.

```js
function cheapestPath(grid) {
  const m = grid.length, n = grid[0].length, memo = new Map();
  const go = (r, c) => {
    if (r === m || c === n) return Infinity; // outside
    if (r === m - 1 && c === n - 1) return grid[r][c]; // goal
    const key = r * n + c;
    if (!memo.has(key)) memo.set(key, grid[r][c] + Math.min(go(r + 1, c), go(r, c + 1)));
    return memo.get(key);
  };
  return go(0, 0);
}
```

```py
from functools import cache

def cheapestPath(grid):
    m, n = len(grid), len(grid[0])

    @cache
    def go(r, c):
        if r == m or c == n:
            return float('inf')  # outside
        if r == m - 1 and c == n - 1:
            return grid[r][c]  # goal
        return grid[r][c] + min(go(r + 1, c), go(r, c + 1))

    return go(0, 0)
```

```cpp
int go(vector<vector<int>>& grid, vector<vector<int>>& memo, int r, int c) {
    int m = grid.size(), n = grid[0].size();
    if (r == m || c == n) return 1e9; // outside
    if (r == m - 1 && c == n - 1) return grid[r][c]; // goal
    int& saved = memo[r][c];
    if (saved == -1) saved = grid[r][c] + min(go(grid, memo, r + 1, c), go(grid, memo, r, c + 1));
    return saved;
}

int cheapestPath(vector<vector<int>>& grid) {
    vector<vector<int>> memo(grid.size(), vector<int>(grid[0].size(), -1));
    return go(grid, memo, 0, 0);
}
```
