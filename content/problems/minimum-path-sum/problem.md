## The problem

Each cell of a grid has a price that is not negative. Start at the top left and go to the bottom right. You may only move right or down. Return the smallest sum of prices on the way. Both the first and the last cell count.

## Examples

### Example 1

[[example 1]]

1, 3, 1, 1, 1 costs 7.

### Example 2

[[example 2]]

1, 2, 3, 6 costs 12.

## Limits

- 1 ≤ rows, columns ≤ 200
- 0 ≤ grid[r][c] ≤ 200

[[try-first]]

## Understand it first

Stand on the last cell and look back. You came from above or from the left. If you know the cheapest price for both, you are done. The same is true for every cell.

## The limit that decides

You can only go right or down. So there are no circles, and a table is enough. This one sentence decides between this method and Dijkstra.

## Start simple: brute force

[[cost O(2^(m+n)) | O(m + n)]]

Try all ways. In a grid of 20 × 20 there are more than 35 billion.

```js
function minPathSum(grid) {
  const go = (r, c) => {
    if (r < 0 || c < 0) return Infinity;
    if (r + c === 0) return grid[0][0];
    return grid[r][c] + Math.min(go(r - 1, c), go(r, c - 1));
  };
  return go(grid.length - 1, grid[0].length - 1);
}
```

```py
def minPathSum(grid):
    def go(r, c):
        if r < 0 or c < 0:
            return float("inf")
        if r + c == 0:
            return grid[0][0]
        return grid[r][c] + min(go(r - 1, c), go(r, c - 1))
    return go(len(grid) - 1, len(grid[0]) - 1)
```

## The best way: the key idea

[[cost O(m · n) | O(n)]]

Calculate the cheapest price of each cell, row by row. It is the price of the cell plus the smaller of above and left. You only need one row: before the update, `best[c]` is the value from above. `best[c - 1]` is already the value from the left.

## The solution, step by step

1. `best` has one entry per column. The first is 0, all others are infinite.
1. For each row, from left to right: `best[c] = price + min(best[c], best[c - 1])`.
1. The last entry is the answer.

## The full code

```js
function minPathSum(grid) {
  const best = new Array(grid[0].length).fill(Infinity);
  best[0] = 0;
  for (const row of grid)
    for (let c = 0; c < row.length; c++)
      best[c] = row[c] + Math.min(best[c], c ? best[c - 1] : Infinity);
  return best[best.length - 1];
}
```

```py
def minPathSum(grid):
    best = [0] + [float("inf")] * (len(grid[0]) - 1)
    for row in grid:
        for c, price in enumerate(row):
            best[c] = price + min(best[c], best[c - 1] if c else float("inf"))
    return best[-1]
```

```cpp
int minPathSum(vector<vector<int>>& grid) {
    vector<int> best(grid[0].size(), INT_MAX);
    best[0] = 0;
    for (auto& row : grid)
        for (size_t c = 0; c < row.size(); c++)
            best[c] = row[c] + min(best[c], c ? best[c - 1] : INT_MAX);
    return best.back();
}
```

## Walk through an example

Take `[[1,3,1],[1,5,1],[4,2,1]]`.
1. Row 1: 1, 4, 5.
1. Row 2: 2, 7, 6.
1. Row 3: 6, 8, **7**.

## Why it works, and what it costs

Each cell is calculated once: O(m · n). One row is stored.

## What stays true at every step

After row r, `best[c]` is the cheapest price of the cell (r, c).

## Common mistakes

- Always going to the cheaper neighbour.
- Filling the first row with 0. The first row can only be reached from the left.
- Using this when you may also go up or left. Then there is no fixed order.

## An input that breaks a tempting shortcut

`[[1, 2, 9], [3, 1, 1], [1, 1, 1]]` is fine for the greedy way, but `[[1, 1, 9], [2, 9, 9], [1, 1, 1]]` is not: it goes right to the 1 and then pays a 9, together 13 at least. The right answer is **6**: 1, 2, 1, 1, 1.

## What the interviewer asks next

- **All four directions?** Dijkstra.
- **Negative prices?** No problem here, because each cell still has only two sources. With four directions it would be one.
- **Return the way?** Walk back from the end to the cheaper source.

## Remember this

Only right and down: fill the table row by row.

## Similar problems to practise

- [Unique Paths](/problems/unique-paths) (medium). Count the ways.
- [Path With Minimum Effort](https://leetcode.com/problems/path-with-minimum-effort/) (medium). All four directions: a shortest-path problem.
- [Triangle](https://leetcode.com/problems/triangle/) (medium). The same idea in a triangle.
