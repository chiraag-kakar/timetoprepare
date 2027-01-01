## The problem

You are given a square grid `matrix` with `n` rows and `n` columns. It represents an image.

Rotate the image by 90 degrees **clockwise**. You must change the given grid directly (in place). Creating a second grid and rotating into it is not allowed. Return nothing.

## Examples

### Example 1

[[example 1]]

The first row 1, 2, 3 becomes the last column. The left column 1, 4, 7 becomes the first row, read from the bottom: 7, 4, 1.

### Example 2

[[example 2]]

A grid with one cell looks the same after turning.

## Limits

- 1 ≤ n ≤ 20
- -1000 ≤ matrix[i][j] ≤ 1000

[[try-first]]

## Understand it first

Turn a sheet of paper to the right and watch the top row: it moves to the right side. The value at row r and column c moves to row c and column n - 1 - r. Moving values one by one in the same grid is confusing, because each value lands on a place that is still occupied. It is easier to split the turn into two simple mirror movements.

## The limit that decides

The matrix must be changed in place.

## Start simple: brute force

[[cost O(n²) | O(n²)]]

Create a second grid. Copy each value from (r, c) to (c, n - 1 - r), then copy everything back. It is correct and easy to understand, but it uses O(n²) extra memory, which the question forbids.

```js
function rotate(matrix) {
  const n = matrix.length;
  const copy = matrix.map(row => [...row]);
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      matrix[c][n - 1 - r] = copy[r][c];
}
```

## The best way: the key idea

[[cost O(n²) | O(1)]]

A clockwise turn is the same as two flips. First **transpose** the grid, which means mirroring it along the diagonal from top left to bottom right, so rows become columns. Then **reverse every row**. Both flips only swap pairs of cells, so they work inside the same grid. You can check it with the formula: transposing moves (r, c) to (c, r), and reversing the row moves that to (c, n - 1 - r), exactly the place we want.

## The solution, step by step

1. For each row r, and for each column c to the right of the diagonal (c > r), swap `matrix[r][c]` with `matrix[c][r]`.
1. Reverse each row.

## The full code

```js
function rotate(matrix) {
  const n = matrix.length;
  for (let r = 0; r < n; r++)
    for (let c = r + 1; c < n; c++)
      [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
  for (const row of matrix) row.reverse();
}
```

```py
def rotate(matrix):
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    for row in matrix:
        row.reverse()
```

```cpp
void rotate(vector<vector<int>>& matrix) {
    int n = matrix.size();
    for (int r = 0; r < n; r++)
        for (int c = r + 1; c < n; c++)
            swap(matrix[r][c], matrix[c][r]);
    for (auto& row : matrix) reverse(row.begin(), row.end());
}
```

## Walk through an example

Take `[[1,2,3],[4,5,6],[7,8,9]]`.
1. Swap 2 with 4, 3 with 7, and 6 with 8. The grid is `[[1,4,7],[2,5,8],[3,6,9]]`.
1. Reverse the rows: [1,4,7] becomes [7,4,1], [2,5,8] becomes [8,5,2], [3,6,9] becomes [9,6,3].
1. The result is `[[7,4,1],[8,5,2],[9,6,3]]`, which is correct.

## Why it works, and what it costs

Each cell is touched a constant number of times, so the time is O(n²), and there is no faster way, because every value has to move. The swaps need only one temporary variable: O(1) memory.

## What stays true at every step

Transposing brings the cell (r, c) to (c, r). Reversing the row brings it to (c, n - 1 - r). That is exactly the place after a quarter turn to the right. Both steps only swap, so no value gets lost.

## Common mistakes

- Starting the inner loop at 0. Then each pair is swapped twice and ends up where it began. Start at r + 1.
- Reversing the columns and not the rows. That gives a turn to the left.

## An input that breaks a tempting shortcut

`matrix = [[1,2],[3,4]]`. If the swap runs over **all** cells and not only over those above the diagonal, each pair is swapped twice, and the matrix is as before. Only the reversal remains: [[2,1],[4,3]]. The right answer is **[[3,1],[4,2]]**.

## What the interviewer asks next

- **Turn the other way?** Mirror each row first, then swap along the diagonal.
- **A matrix that is not square?** It needs new memory, because its shape changes.

## Remember this

Clockwise = transpose, then reverse each row. Test it on a corner if you are unsure.

## Similar problems to practise

- [Set Matrix Zeroes](/problems/set-matrix-zeroes) (medium). In-place again: use the first row and column as your notes.
- [Transpose Matrix](https://leetcode.com/problems/transpose-matrix/) (easy). Only the first half of this trick.
- [Game of Life](https://leetcode.com/problems/game-of-life/) (medium). In-place update by storing the old and new state in one number.
- [Rotate Array](/problems/rotate-array) (medium). The one-row version: rotate using three reversals.
