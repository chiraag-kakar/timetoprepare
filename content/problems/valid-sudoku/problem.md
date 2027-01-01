## The problem

You get a 9 × 9 Sudoku that is partly filled. A dot is an empty cell.

Return `true` if no rule is broken so far: no digit appears twice in the same row, in the same column, or in the same 3 × 3 box. The Sudoku does not have to be solvable. You only check what is already there.

## Examples

### Example 1

[[example 1]]

No digit appears twice in a row, a column or a box.

### Example 2

[[example 2]]

The first cell is now 8. There is already an 8 in the first column and in the first box.

## Limits

- The board is 9 × 9
- Each cell is a digit 1 to 9, or a dot

[[try-first]]

## Understand it first

There are three rules, but they all ask the same question: have I seen this digit in this group before? “Seen before” is a job for a set. What you need is a good name for each group.

## The limit that decides

The board always has 81 cells, so speed does not decide. The interviewer watches whether your three checks are one clean piece of code, or three copies.

## Start simple: brute force

[[cost O(81 · 27) | O(1)]]

For every digit, look at all other cells and check whether they share a row, a column or a box. It works, because the board is small. It looks at the same pairs again and again.

```js
function isValidSudoku(board) {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === '.') continue;
      for (let i = 0; i < 81; i++) {
        const y = Math.floor(i / 9), x = i % 9;
        if (y === r && x === c || board[y][x] !== board[r][c]) continue;
        const box = Math.floor(y / 3) === Math.floor(r / 3) && Math.floor(x / 3) === Math.floor(c / 3);
        if (y === r || x === c || box) return false;
      }
    }
  return true;
}
```

```py
def isValidSudoku(board):
    cells = [(r, c, board[r][c]) for r in range(9) for c in range(9) if board[r][c] != "."]
    for r, c, v in cells:
        for y, x, w in cells:
            if (y, x) != (r, c) and v == w:
                if y == r or x == c or (y // 3, x // 3) == (r // 3, c // 3):
                    return False
    return True
```

## The best way: the key idea

[[cost O(81) | O(81)]]

Walk over the board once. For each digit make three keys: one for its row, one for its column, one for its box. If a key is already in the set, the rule is broken. The box of a cell is `(r / 3, c / 3)`, rounded down.

## The solution, step by step

1. Make an empty set.
1. For every cell that is not a dot, build three keys.
1. If one of them is in the set, return false. Otherwise add it.
1. After the last cell, return true.

## The full code

```js
function isValidSudoku(board) {
  const seen = new Set();
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++) {
      const v = board[r][c];
      if (v === '.') continue;
      const box = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      for (const key of [`row ${r} ${v}`, `col ${c} ${v}`, `box ${box} ${v}`]) {
        if (seen.has(key)) return false;
        seen.add(key);
      }
    }
  return true;
}
```

```py
def isValidSudoku(board):
    seen = set()
    for r in range(9):
        for c in range(9):
            v = board[r][c]
            if v == ".":
                continue
            for key in (("row", r, v), ("col", c, v), ("box", r // 3, c // 3, v)):
                if key in seen:
                    return False
                seen.add(key)
    return True
```

```cpp
bool isValidSudoku(vector<vector<char>>& board) {
    bool row[9][9] = {}, col[9][9] = {}, box[9][9] = {};
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++) {
            if (board[r][c] == '.') continue;
            int v = board[r][c] - '1', b = r / 3 * 3 + c / 3;
            if (row[r][v] || col[c][v] || box[b][v]) return false;
            row[r][v] = col[c][v] = box[b][v] = true;
        }
    return true;
}
```

## Walk through an example

In the second example:
1. Cell (0, 0) is 8: the set gets “row 0 8”, “col 0 8”, “box 0 8”.
1. Later comes cell (2, 2), another 8. Its row key and column key are new.
1. Its box is also box 0. “box 0 8” is already there, so return false.

## Why it works, and what it costs

81 cells with three keys each. For a board of n × n cells this is O(n²) time and memory, and you cannot do better, because every cell must be read.

## What stays true at every step

After each cell, the set holds exactly the three keys of every digit read so far. A repeated key is a broken rule, and nothing else is.

## Common mistakes

- A key without the kind of group. “2 5” could be row 2 or column 2, and you get false alarms.
- Forgetting to round down when you compute the box.
- Trying to solve the Sudoku.

## An input that breaks a tempting shortcut

A 5 at (0, 1) and another at (1, 0) break the box rule. But put a 5 at (1, 2) and a 5 at (4, 1). With keys like `1 5` for both row 1 and column 1, you report a mistake. The right answer is **true**: they share no row, no column and no box.

## What the interviewer asks next

- **Can you do it without strings?** Yes: one number per row, column and box, whose bits say which digits were seen.
- **Now solve it.** Use the same three sets, try a digit, go on, and take it back if you get stuck.

## Remember this

When several rules ask “seen before?”, give each its own key in one set.

## Similar problems to practise

- [Sudoku Solver](https://leetcode.com/problems/sudoku-solver/) (hard). Fill the board: the same three sets, with backtracking.
- [Set Matrix Zeroes](/problems/set-matrix-zeroes) (medium). Rows and columns as keys again.
- [N-Queens](/problems/n-queens) (hard). The diagonals get keys too.
