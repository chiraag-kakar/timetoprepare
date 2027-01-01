## The problem

In chess, a queen attacks all fields in the same **row**, in the same **column** and on both **diagonals**. Place `n` queens on a board with n rows and n columns so that no queen attacks another one.

Return **all** different solutions. Write each solution as a list of n strings, one for each row. `Q` stands for a queen and `.` for an empty field. You may return the solutions in any order.

## Examples

### Example 1

[[example 1]]

On a board of 4 by 4 there are two solutions, and they are mirror images of each other.

### Example 2

[[example 2]]

A single queen on a single field attacks nobody.

## Limits

- 1 ≤ n ≤ 9

[[try-first]]

## Understand it first

Two queens can never stand in the same row, so there is exactly one queen in each row. This makes the problem much smaller: go down row by row, and decide only **in which column** the queen stands. If no column in a row is free, an earlier queen stands in a wrong place. Go back and move it.

## The limit that decides

n is at most 9, so up to about 360,000 attempts.

## Start simple: brute force

[[cost O(nⁿ·n²) | O(n)]]

Choose a column for each row in all possible ways, which are nⁿ boards, and check each finished board. For n = 8 these are more than 16 million boards.

```js
function solveNQueens(n) {
  const out = [];
  const go = cols => {
    if (cols.length === n) {
      const ok = cols.every((c, r) => cols.every((d, s) => r === s || (c !== d && Math.abs(c - d) !== Math.abs(r - s))));
      if (ok) out.push(cols.map(c => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) go([...cols, c]);
  };
  go([]);
  return out;
}
```

```py
from itertools import product

def solveNQueens(n):
    result = []
    for cols in product(range(n), repeat=n):  # cols[r] is the queen of row r
        safe = all(cols[a] != cols[b] and abs(cols[a] - cols[b]) != b - a
                   for a in range(n) for b in range(a + 1, n))
        if safe:
            result.append(["." * c + "Q" + "." * (n - c - 1) for c in cols])
    return result
```

```cpp
bool safe(vector<int>& cols) {
    int n = cols.size();
    for (int a = 0; a < n; a++)
        for (int b = a + 1; b < n; b++)
            if (cols[a] == cols[b] || abs(cols[a] - cols[b]) == b - a) return false;
    return true;
}

void go(vector<int>& cols, int row, vector<vector<string>>& result) {
    int n = cols.size();
    if (row == n) { // the board is full: check it now
        if (!safe(cols)) return;
        vector<string> board(n, string(n, '.'));
        for (int r = 0; r < n; r++) board[r][cols[r]] = 'Q';
        result.push_back(board);
        return;
    }
    for (int c = 0; c < n; c++) {
        cols[row] = c;
        go(cols, row + 1, result);
    }
}

vector<vector<string>> solveNQueens(int n) {
    vector<int> cols(n);
    vector<vector<string>> result;
    go(cols, 0, result);
    return result;
}
```

## A better way

[[cost O(n!·n) | O(n)]]

Check each new queen against all queens above it immediately, and go deeper only if she is safe. Most wrong boards are given up after two or three rows. The check itself still needs up to n steps.

```js
function solveNQueens(n) {
  const out = [];
  const go = cols => {
    const r = cols.length;
    if (r === n) {
      out.push(cols.map(c => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++)
      if (cols.every((d, s) => c !== d && Math.abs(c - d) !== r - s)) go([...cols, c]);
  };
  go([]);
  return out;
}
```

```py
def solveNQueens(n):
    result, cols = [], []

    def go():
        row = len(cols)
        if row == n:
            result.append(["." * c + "Q" + "." * (n - c - 1) for c in cols])
            return
        for c in range(n):
            if all(c != other and abs(c - other) != row - r for r, other in enumerate(cols)):
                cols.append(c)
                go()
                cols.pop()

    go()
    return result
```

```cpp
bool fits(vector<int>& cols, int row, int c) {
    for (int r = 0; r < row; r++)
        if (cols[r] == c || abs(cols[r] - c) == row - r) return false;
    return true;
}

void go(vector<int>& cols, int row, vector<vector<string>>& result) {
    int n = cols.size();
    if (row == n) {
        vector<string> board(n, string(n, '.'));
        for (int r = 0; r < n; r++) board[r][cols[r]] = 'Q';
        result.push_back(board);
        return;
    }
    for (int c = 0; c < n; c++)
        if (fits(cols, row, c)) {
            cols[row] = c;
            go(cols, row + 1, result);
        }
}

vector<vector<string>> solveNQueens(int n) {
    vector<int> cols(n);
    vector<vector<string>> result;
    go(cols, 0, result);
    return result;
}
```

## The best way: the key idea

[[cost O(n!) | O(n)]]

Make the check take only one step. Remember in three sets what is already attacked: the columns, the falling diagonals and the rising diagonals. How do you give a diagonal a name? On a falling diagonal (down to the right), row and column both grow by 1, so **row - col stays the same**. On a rising diagonal, one grows and the other falls, so **row + col stays the same**.

## The solution, step by step

1. Define go(row). If row equals n, turn the chosen columns into strings and save the board.
1. For each column: if col, row - col or row + col is in its set, skip it.
1. Otherwise place the queen: store the column and add the three values to the sets.
1. Call go(row + 1).
1. Remove the queen and the three values again.

## The full code

```js
function solveNQueens(n) {
  const out = [], queens = []; // queens[row] = column
  const usedCol = new Set(), usedDown = new Set(), usedUp = new Set();
  const go = row => {
    if (row === n) {
      out.push(queens.map(c => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1)));
      return;
    }
    for (let col = 0; col < n; col++) {
      if (usedCol.has(col) || usedDown.has(row - col) || usedUp.has(row + col)) continue;
      queens.push(col);
      usedCol.add(col);
      usedDown.add(row - col);
      usedUp.add(row + col);
      go(row + 1);
      queens.pop();
      usedCol.delete(col);
      usedDown.delete(row - col);
      usedUp.delete(row + col);
    }
  };
  go(0);
  return out;
}
```

```py
def solveNQueens(n):
    out, queens = [], []  # queens[row] = column
    cols, down, up = set(), set(), set()

    def go(row):
        if row == n:
            out.append(['.' * c + 'Q' + '.' * (n - c - 1) for c in queens])
            return
        for col in range(n):
            if col in cols or row - col in down or row + col in up:
                continue
            queens.append(col)
            cols.add(col)
            down.add(row - col)
            up.add(row + col)
            go(row + 1)
            queens.pop()
            cols.remove(col)
            down.remove(row - col)
            up.remove(row + col)

    go(0)
    return out
```

```cpp
void go(int n, int row, vector<string>& board, vector<bool>& cols, vector<bool>& down,
        vector<bool>& up, vector<vector<string>>& out) {
    if (row == n) {
        out.push_back(board);
        return;
    }
    for (int col = 0; col < n; col++) {
        int d = row - col + n, u = row + col;
        if (cols[col] || down[d] || up[u]) continue;
        board[row][col] = 'Q';
        cols[col] = down[d] = up[u] = true;
        go(n, row + 1, board, cols, down, up, out);
        board[row][col] = '.';
        cols[col] = down[d] = up[u] = false;
    }
}

vector<vector<string>> solveNQueens(int n) {
    vector<vector<string>> out;
    vector<string> board(n, string(n, '.'));
    vector<bool> cols(n), down(2 * n), up(2 * n);
    go(n, 0, board, cols, down, up, out);
    return out;
}
```

## Walk through an example

Take n = 4.
1. Row 0: column 0. Row 1: columns 0 and 1 are attacked, so column 2. Row 2: no column is free. Go back.
1. Row 1: column 3. Row 2: column 1. Row 3: nothing is free. Go back to row 0.
1. Row 0: column 1. Row 1: column 3. Row 2: column 0. Row 3: column 2. The first solution is found.

## Why it works, and what it costs

In each row at least one more column is excluded, so there are at most n · (n - 1) · (n - 2) ... = n! ways. The time is about O(n!), and the memory for the sets and the recursion is O(n).

## What stays true at every step

When row r begins, the rows 0 to r - 1 hold one queen each, and no two attack each other. All fields of a diagonal have the same `r - c` or the same `r + c`. So three marks are enough. When going back, exactly the marks that were set are taken away.

## Common mistakes

- Mixing up the two diagonals.
- Forgetting to remove one of the three values when you go back.
- Creating the strings at each step and not only for finished solutions.

## An input that breaks a tempting shortcut

Try n = 3. The answer is empty, although there are boards with 3 queens in different rows **and** different columns, 6 of them. Whoever forgets one of the two diagonals finds some of these. n = 2 and n = 3 are the only sizes without a solution, so they are the best tests.

## What the interviewer asks next

- **Faster checks?** Three numbers as bit sets for columns and both diagonals.
- **Only one solution for a large n?** There are direct formulas. Searching is not needed.

## Remember this

One queen per row, and three sets: col, row - col, row + col.

## Similar problems to practise

- [N-Queens II](https://leetcode.com/problems/n-queens-ii/) (hard). Only count; bitmasks are fastest.
- [Sudoku Solver](https://leetcode.com/problems/sudoku-solver/) (hard). Rows, columns and boxes instead of diagonals.
- [Valid Sudoku](/problems/valid-sudoku) (medium). Only the checking part.
- [Queens That Can Attack the King](https://leetcode.com/problems/queens-that-can-attack-the-king/) (medium). Walk out in 8 directions.
