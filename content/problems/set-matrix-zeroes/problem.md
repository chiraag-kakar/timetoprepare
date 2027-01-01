## The problem

You are given a grid of integers `matrix` with `m` rows and `n` columns.

For every cell that contains `0` **in the original grid**, set its entire row and its entire column to `0`.

Change the given grid directly (in place) and return nothing. Zeros that you write yourself must not cause further rows and columns to be cleared.

Follow-up: a copy of the grid needs O(m·n) extra memory, and two lists of rows and columns need O(m + n). Can you do it with a constant amount of extra memory?

## Examples

### Example 1

[[example 1]]

The only zero is in the centre, so the middle row and the middle column become zero. The four corners stay.

### Example 2

[[example 2]]

The zeros are in the first row, at column 0 and column 3. So the first row, the first column and the last column become zero.

## Limits

- 1 ≤ m, n ≤ 200

[[try-first]]

## Understand it first

The danger is mixing up two kinds of zeros. If you clear a row as soon as you find a zero, you create new zeros, and later you cannot tell them from the original ones. In the end almost everything is zero. So first **find out** which rows and columns must be cleared, and only then **change** the grid.

## The limit that decides

O(1) memory is the follow-up, so the first row and column must serve as notes.

## Start simple: brute force

[[cost O(m·n) | O(m·n)]]

Make a full copy of the grid. Search for zeros in the copy, and clear rows and columns in the original. The copy never changes, so there is no confusion. It needs memory for m · n numbers.

```js
function setZeroes(matrix) {
  const old = matrix.map(row => [...row]);
  old.forEach((row, r) => row.forEach((x, c) => {
    if (x !== 0) return;
    matrix[r].fill(0);
    for (const other of matrix) other[c] = 0;
  }));
}
```

## A better way

[[cost O(m·n) | O(m + n)]]

You do not need the whole copy. For each row, one yes or no is enough: must it be cleared? The same for each column. Collect the row numbers and column numbers in two sets, then go through the grid again and clear every cell whose row or column is in a set. This uses O(m + n) memory.

```js
function setZeroes(matrix) {
  const rows = new Set(), cols = new Set();
  matrix.forEach((row, r) => row.forEach((x, c) => {
    if (x === 0) {
      rows.add(r);
      cols.add(c);
    }
  }));
  matrix.forEach((row, r) => row.forEach((_, c) => {
    if (rows.has(r) || cols.has(c)) row[c] = 0;
  }));
}
```

## The best way: the key idea

[[cost O(m·n) | O(1)]]

You can write these notes **inside the grid**. Use the first cell of each row to remember "clear this row" and the first cell of each column to remember "clear this column". This is safe: if a row must be cleared, its first cell becomes 0 anyway. There is one conflict. The top-left cell belongs to both the first row and the first column. So let it stand for the first row, and use one extra variable `firstCol` for the first column.

## The solution, step by step

1. Go through all cells. If a cell in column 0 is zero, set `firstCol` to true.
1. If any other cell (r, c) is zero, write 0 into `matrix[r][0]` and into `matrix[0][c]`. These are the notes.
1. Now go through the grid again, **from the bottom row to the top and from right to left**.
1. Set a cell to 0 if the note of its row or the note of its column is 0.
1. After each row, set its first cell to 0 if `firstCol` is true.

## The full code

```js
function setZeroes(matrix) {
  const m = matrix.length, n = matrix[0].length;
  let firstCol = false;
  for (let r = 0; r < m; r++) {
    if (matrix[r][0] === 0) firstCol = true;
    for (let c = 1; c < n; c++) if (matrix[r][c] === 0) matrix[r][0] = matrix[0][c] = 0; // notes
  }
  for (let r = m - 1; r >= 0; r--) {
    for (let c = n - 1; c > 0; c--) if (matrix[r][0] === 0 || matrix[0][c] === 0) matrix[r][c] = 0;
    if (firstCol) matrix[r][0] = 0;
  }
}
```

```py
def setZeroes(matrix):
    m, n = len(matrix), len(matrix[0])
    first_col = False
    for r in range(m):
        if matrix[r][0] == 0:
            first_col = True
        for c in range(1, n):
            if matrix[r][c] == 0:
                matrix[r][0] = matrix[0][c] = 0  # notes
    for r in range(m - 1, -1, -1):
        for c in range(n - 1, 0, -1):
            if matrix[r][0] == 0 or matrix[0][c] == 0:
                matrix[r][c] = 0
        if first_col:
            matrix[r][0] = 0
```

```cpp
void setZeroes(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    bool firstCol = false;
    for (int r = 0; r < m; r++) {
        if (matrix[r][0] == 0) firstCol = true;
        for (int c = 1; c < n; c++)
            if (matrix[r][c] == 0) matrix[r][0] = matrix[0][c] = 0; // notes
    }
    for (int r = m - 1; r >= 0; r--) {
        for (int c = n - 1; c > 0; c--)
            if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
        if (firstCol) matrix[r][0] = 0;
    }
}
```

## Walk through an example

Take `[[1,1,1],[1,0,1],[1,1,1]]`.
1. The only zero is at (1, 1). Write notes: `matrix[1][0] = 0` and `matrix[0][1] = 0`. `firstCol` stays false.
1. The grid is now `[[1,0,1],[0,0,1],[1,1,1]]`.
1. Row 2: column 1 has the note 0, so (2, 1) becomes 0. Row 2 is [1, 0, 1].
1. Row 1: its own note is 0, so all its cells become 0.
1. Row 0: column 1 is 0. The result is `[[1,0,1],[0,0,0],[1,0,1]]`.

## Why it works, and what it costs

Two passes over the grid take O(m · n) time. One extra variable means O(1) memory. The second pass goes backwards because the notes live in the first row and first column. They must be read by all other cells before they are changed themselves.

## What stays true at every step

The notes in the first row and column are written completely **before** anything is set to zero. And the first row and column themselves are changed last. So a new zero is never mistaken for an old one.

## Common mistakes

- Clearing rows during the first pass. New zeros then spread everywhere.
- Doing the second pass from the top. The first row is cleared early, and its notes are destroyed.
- Forgetting the separate variable for the first column.

## An input that breaks a tempting shortcut

`matrix = [[1,1,1],[1,0,1],[1,1,1]]`. If you set the row and the column to zero as soon as you see a 0, the next cells see the new zeros and pass them on. You get [[1,0,0],[0,0,0],[0,0,0]]. The right answer is **[[1,0,1],[0,0,0],[1,0,1]]**.

## What the interviewer asks next

- **Why two extra flags?** The first row and the first column share one cell, and it cannot speak for both.
- **The matrix is nearly empty and huge?** Store only the filled cells, grouped by row and column.

## Remember this

First take notes, then make changes. And if the notes fit where they will be overwritten anyway, they are free.

## Similar problems to practise

- [Game of Life](https://leetcode.com/problems/game-of-life/) (medium). Store old and new state in one number.
- [Rotate Image](/problems/rotate-image) (medium). In-place grid moves again.
- [First Missing Positive](/problems/first-missing-positive) (hard). The array as its own notebook.
- [Find All Numbers Disappeared in an Array](https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/) (easy). Notes kept as minus signs.
