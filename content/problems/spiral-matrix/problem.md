## The problem

You are given a grid `matrix` with `m` rows and `n` columns.

Return a list of all its elements in **spiral order**. Start at the top-left corner and walk right along the top row, then down the right side, then left along the bottom row, then up the left side. Then continue with the next inner ring in the same way, until every element has been visited exactly once.

## Examples

### Example 1

[[example 1]]

The outer ring is 1, 2, 3, 6, 9, 8, 7, 4. Then only the centre, 5, is left.

### Example 2

[[example 2]]

With a single row, the spiral is just that row from left to right.

## Limits

- 1 ≤ m, n ≤ 10

[[try-first]]

## Understand it first

Think of peeling an onion or mowing a lawn from the outside in. After you walk along one side, that side is finished, and the field that is left is a slightly smaller rectangle. So you only have to remember the borders of the remaining rectangle.

## The limit that decides

Only 10 by 10: the borders are the difficulty, not the speed.

## Start simple: brute force

[[cost O(m·n) | O(m·n)]]

Simulate the walk. Keep the current position and direction, and mark each visited cell in a second grid. When the next cell is outside or already visited, turn right. This is correct, but the grid of marks needs O(m · n) extra memory.

```js
function spiralOrder(matrix) {
  const m = matrix.length, n = matrix[0].length, out = [];
  const seen = matrix.map(row => row.map(() => false));
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  let r = 0, c = 0, d = 0;
  for (let i = 0; i < m * n; i++) {
    out.push(matrix[r][c]);
    seen[r][c] = true;
    const nr = r + dirs[d][0], nc = c + dirs[d][1];
    if (nr < 0 || nc < 0 || nr >= m || nc >= n || seen[nr][nc]) d = (d + 1) % 4;
    r += dirs[d][0];
    c += dirs[d][1];
  }
  return out;
}
```

## The best way: the key idea

[[cost O(m·n) | O(1)]]

Replace the marks with **four borders**: `top`, `bottom`, `left` and `right`. They describe the rectangle that has not been visited yet. Walk along one side, then move that border one step inward. When the borders cross, nothing is left.

## The solution, step by step

1. Start with top = 0, bottom = last row, left = 0, right = last column.
1. While top ≤ bottom and left ≤ right, repeat the next four steps.
1. Walk the top row from left to right. Then move `top` down.
1. Walk the right column from top to bottom. Then move `right` to the left.
1. If a row is still left (top ≤ bottom), walk the bottom row from right to left. Then move `bottom` up.
1. If a column is still left (left ≤ right), walk the left column from bottom to top. Then move `left` to the right.

## The full code

```js
function spiralOrder(matrix) {
  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
  const out = [];
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) out.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) out.push(matrix[r][left]);
      left++;
    }
  }
  return out;
}
```

```py
def spiralOrder(matrix):
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    out = []
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(matrix[r][left])
            left += 1
    return out
```

```cpp
vector<int> spiralOrder(vector<vector<int>>& matrix) {
    int top = 0, bottom = matrix.size() - 1, left = 0, right = matrix[0].size() - 1;
    vector<int> out;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) out.push_back(matrix[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) out.push_back(matrix[r][right]);
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--) out.push_back(matrix[bottom][c]);
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--) out.push_back(matrix[r][left]);
            left++;
        }
    }
    return out;
}
```

## Walk through an example

Take `[[1,2,3],[4,5,6],[7,8,9]]`.
1. Top row: 1, 2, 3. top = 1.
1. Right column from row 1: 6, 9. right = 1.
1. Bottom row from column 1 to 0: 8, 7. bottom = 1.
1. Left column from row 1 to 1: 4. left = 1.
1. The rectangle is now only the cell (1, 1). Top row: 5. top = 2, so the loop ends.

## Why it works, and what it costs

Every element is added exactly once, so the time is O(m · n). Besides the result, only four numbers are stored: O(1) memory.

## What stays true at every step

Everything outside the four walls has been written exactly once, everything inside not yet. Each side moves its wall inwards directly after it was walked. The end is reached when two walls pass each other.

## Common mistakes

- Leaving out the two checks before the bottom row and the left column. When only a single row remains, it would be read to the right and then again to the left.
- Moving a border before you have walked its side.

## An input that breaks a tempting shortcut

`matrix = [[1,2,3]]`. There is only one row. If you walk to the left without checking again whether a row is still there, you read it a second time backwards. The right answer is **[1,2,3]**. Always test with one row **and** one column.

## What the interviewer asks next

- **Fill a matrix in a spiral?** The same four borders, and write in place of reading.
- **Where do most mistakes happen?** With a single row or column left. Check the borders before the way back.

## Remember this

Keep the borders of what is left, and move a border inward after you finish its side.

## Similar problems to practise

- [Spiral Matrix II](https://leetcode.com/problems/spiral-matrix-ii/) (medium). Write 1..n² in spiral order instead of reading.
- [Diagonal Traverse](https://leetcode.com/problems/diagonal-traverse/) (medium). Same bookkeeping, with two alternating diagonal directions.
- [Rotate Image](/problems/rotate-image) (medium). Process the same rings, but move values instead of printing.
- [Robot Bounded In Circle](https://leetcode.com/problems/robot-bounded-in-circle/) (medium). Simulate a direction vector and turns without a grid.
