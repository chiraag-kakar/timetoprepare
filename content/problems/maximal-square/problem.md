## The problem

You are given a table `matrix` with `m` rows and `n` columns. Each cell contains the text `"0"` or `"1"`. Find the largest **square** that consists only of `"1"`, and return its **area**. If there is no `"1"`, the answer is 0.

## Examples

### Example 1

[[example 1]]

In the rows 2 and 3, there are squares with the side length 2. The area is 4.

### Example 2

[[example 2]]

Each 1 stands alone, so the area is 1.

## Limits

- 1 ≤ m, n ≤ 300

[[try-first]]

## Understand it first

Take a cell as the **lower right corner** of a square. How large can the square be? If a square with side 3 ends here, then squares with side 2 must end directly above, on the left, and diagonally above to the left. If even one of these three is smaller, there is a gap somewhere. So the weakest of the three neighbours decides.

## The limit that decides

The cells are 0 and 1, so each cell can store a length.

## Start simple: brute force

[[cost O((m·n)·min(m,n)²) | O(1)]]

From each cell, let a square grow and check all its cells each time. This is far too slow for 300 by 300.

```js
function maximalSquare(matrix) {
  const m = matrix.length, n = matrix[0].length;
  let best = 0;
  const full = (r, c, side) => {
    for (let i = r; i < r + side; i++)
      for (let j = c; j < c + side; j++) if (matrix[i][j] !== '1') return false;
    return true;
  };
  for (let r = 0; r < m; r++)
    for (let c = 0; c < n; c++)
      for (let side = best + 1; r + side <= m && c + side <= n && full(r, c, side); side++) best = side;
  return best * best;
}
```

## A better way

[[cost O(m·n) | O(m·n)]]

Create a table in which side[r][c] is the side length of the largest square that ends at this cell. If the cell is "1": 1 + the smallest of the three neighbours. If it is "0": 0. This takes O(m · n) time and memory.

```js
function maximalSquare(matrix) {
  const side = matrix.map(row => row.map(Number));
  for (let r = 1; r < side.length; r++)
    for (let c = 1; c < side[0].length; c++)
      if (side[r][c]) side[r][c] = 1 + Math.min(side[r - 1][c], side[r][c - 1], side[r - 1][c - 1]);
  return Math.max(...side.flat()) ** 2;
}
```

## The best way: the key idea

[[cost O(m·n) | O(n)]]

Only the row above is needed, so one single row is enough. While you overwrite it, you must keep the old value of the cell to the left, because it is the diagonal neighbour of the next cell. This is what the variable `diagonal` is for.

## The solution, step by step

1. Create a row `side` with n + 1 zeros. The additional zero on the left makes special cases unnecessary.
1. For each row of the matrix, set diagonal = 0.
1. For each column: save the old value as `above`.
1. If the cell is "1", side[c] = 1 + the smallest of above, side[c - 1] and diagonal. Otherwise 0.
1. Update best, and set diagonal = above for the next column.
1. Return best · best.

## The full code

```js
function maximalSquare(matrix) {
  const n = matrix[0].length, side = new Array(n + 1).fill(0);
  let best = 0;
  for (const row of matrix) {
    let diagonal = 0;
    for (let c = 1; c <= n; c++) {
      const above = side[c];
      side[c] = row[c - 1] === '1' ? 1 + Math.min(above, side[c - 1], diagonal) : 0;
      best = Math.max(best, side[c]);
      diagonal = above;
    }
  }
  return best * best;
}
```

```py
def maximalSquare(matrix):
    n = len(matrix[0])
    side = [0] * (n + 1)
    best = 0
    for row in matrix:
        diagonal = 0
        for c in range(1, n + 1):
            above = side[c]
            side[c] = 1 + min(above, side[c - 1], diagonal) if row[c - 1] == '1' else 0
            best = max(best, side[c])
            diagonal = above
    return best * best
```

```cpp
int maximalSquare(vector<vector<char>>& matrix) {
    int n = matrix[0].size(), best = 0;
    vector<int> side(n + 1, 0);
    for (auto& row : matrix) {
        int diagonal = 0;
        for (int c = 1; c <= n; c++) {
            int above = side[c];
            side[c] = row[c - 1] == '1' ? 1 + min({above, side[c - 1], diagonal}) : 0;
            best = max(best, side[c]);
            diagonal = above;
        }
    }
    return best * best;
}
```

## Walk through an example

Take the rows 1 1 and 1 1.
1. Row 1: 1, 1.
1. Row 2, column 1: above 1, left 0, diagonal 0, so 1.
1. Row 2, column 2: above 1, left 1, diagonal 1, so 1 + 1 = 2.
1. best = 2, and the area is 4.

## Why it works, and what it costs

Each cell is calculated once: O(m · n) time, O(n) memory.

## What stays true at every step

Each value is the side of the largest square whose **lower right** corner is here. It can only be larger by 1 than the smallest of its three neighbours, because it is limited by all three.

## Common mistakes

- Returning the side length and not the area.
- Comparing with the number 1, although the cells contain text.
- Using the largest neighbour and not the smallest.

## An input that breaks a tempting shortcut

`matrix = [["0","1"],["1","1"]]`. If you take the maximum of the neighbours instead of the minimum, the zero is ignored, and you find 4. The right answer is **1**. And return the **area**, not the side.

## What the interviewer asks next

- **The largest rectangle?** A histogram for each row, with a stack.
- **How many squares in total?** Add up all entries of the table.

## Remember this

A square is only as large as its weakest neighbour allows: 1 + min(above, left, diagonal).

## Similar problems to practise

- [Count Square Submatrices with All Ones](https://leetcode.com/problems/count-square-submatrices-with-all-ones/) (medium). Add up all the side values.
- [Maximal Rectangle](https://leetcode.com/problems/maximal-rectangle/) (hard). Rectangles need the histogram stack.
- [Largest 1-Bordered Square](https://leetcode.com/problems/largest-1-bordered-square/) (medium). Only the border must be ones: use run lengths.
- [Largest Plus Sign](https://leetcode.com/problems/largest-plus-sign/) (medium). Run lengths in four directions.
