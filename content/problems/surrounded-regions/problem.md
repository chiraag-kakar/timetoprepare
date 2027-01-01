## The problem

A grid has the letters X and O. A group of connected O is surrounded if none of its cells lies on the border. Turn all surrounded O into X. Change the grid itself.

## Examples

### Example 1

[[example 1]]

The O at the bottom lies on the border, so it stays. The other three are surrounded.

### Example 2

[[example 2]]

Nothing to do.

## Limits

- 1 ≤ m, n ≤ 200
- Each cell is X or O

[[try-first]]

## Understand it first

“Is this group surrounded?” is an awkward question. You only know the answer when you have seen the entire group. The opposite question is easy: which O can be reached **from** the border?

## The limit that decides

The whole grid may be one group. This is why one search per cell is too slow.

## Start simple: brute force

[[cost O((m·n)²) | O(m · n)]]

From each O walk until you reach the border or run out of cells. Large groups are walked through again and again.

```py
def solve(board):
    m, n = len(board), len(board[0])
    def free(r, c):
        seen, todo = {(r, c)}, [(r, c)]
        while todo:
            a, b = todo.pop()
            if a in (0, m - 1) or b in (0, n - 1):
                return True
            for z in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if board[z[0]][z[1]] == "O" and z not in seen:
                    seen.add(z)
                    todo.append(z)
        return False
    for r, c in [(r, c) for r in range(m) for c in range(n) if board[r][c] == "O" and not free(r, c)]:
        board[r][c] = "X"
```

## The best way: the key idea

[[cost O(m · n) | O(m · n)]]

Start at all O on the border at once. Mark everything connected to them as safe. All other O are surrounded.

## The solution, step by step

1. Mark each O on the border with S and put it on a list.
1. Take a cell from the list and mark its O neighbours, too.
1. At the end, S becomes O, and everything else becomes X.

## The full code

```js
function solve(board) {
  const m = board.length, n = board[0].length, todo = [];
  const save = (r, c) => {
    if (board[r]?.[c] !== 'O') return;
    board[r][c] = 'S';
    todo.push([r, c]);
  };
  for (let r = 0; r < m; r++) { save(r, 0); save(r, n - 1); }
  for (let c = 0; c < n; c++) { save(0, c); save(m - 1, c); }
  while (todo.length) {
    const [r, c] = todo.pop();
    save(r + 1, c); save(r - 1, c); save(r, c + 1); save(r, c - 1);
  }
  for (const row of board)
    for (let c = 0; c < n; c++) row[c] = row[c] === 'S' ? 'O' : 'X';
}
```

```py
def solve(board):
    m, n, todo = len(board), len(board[0]), []

    def save(r, c):
        if 0 <= r < m and 0 <= c < n and board[r][c] == "O":
            board[r][c] = "S"
            todo.append((r, c))

    for r in range(m):
        save(r, 0)
        save(r, n - 1)
    for c in range(n):
        save(0, c)
        save(m - 1, c)
    while todo:
        r, c = todo.pop()
        save(r + 1, c)
        save(r - 1, c)
        save(r, c + 1)
        save(r, c - 1)
    for row in board:
        row[:] = ["O" if v == "S" else "X" for v in row]
```

```cpp
void solve(vector<vector<char>>& board) {
    int m = board.size(), n = board[0].size();
    vector<pair<int, int>> todo;
    auto save = [&](int r, int c) {
        if (r < 0 || c < 0 || r == m || c == n || board[r][c] != 'O') return;
        board[r][c] = 'S';
        todo.push_back({r, c});
    };
    for (int r = 0; r < m; r++) { save(r, 0); save(r, n - 1); }
    for (int c = 0; c < n; c++) { save(0, c); save(m - 1, c); }
    while (!todo.empty()) {
        auto [r, c] = todo.back();
        todo.pop_back();
        save(r + 1, c); save(r - 1, c); save(r, c + 1); save(r, c - 1);
    }
    for (auto& row : board)
        for (char& v : row) v = v == 'S' ? 'O' : 'X';
}
```

## Walk through an example

In the first example only (3, 1) is on the border. Its neighbours (2, 1), (3, 0) and (3, 2) are X. So only this O is safe.

## Why it works, and what it costs

Each cell is marked at most once: O(m · n).

## What stays true at every step

Every S is connected to the border through O cells only.

## Common mistakes

- Turning cells before you know that the group is surrounded.
- Recursion on a grid of 40,000 cells. It can break the call stack.
- Forgetting the corners or one of the four sides.

## An input that breaks a tempting shortcut

A group of three O in which only the last touches the border. If you turn cells while you walk, the first two are already X when you find the border. They should have stayed **O**.

## What the interviewer asks next

- **Without extra marks, and with union-find?** Join all border O with one invisible node. An O that is not connected to it is surrounded.
- **Where else does “from the outside” help?** In finding dead code: start from the entry points.

## Remember this

If “inside” is hard to prove, start from the outside.

## Similar problems to practise

- [Pacific Atlantic Water Flow](/problems/pacific-atlantic-water-flow) (medium). Two borders, two searches.
- [Number of Enclaves](https://leetcode.com/problems/number-of-enclaves/) (medium). Count what cannot reach the border.
- [Number of Islands](/problems/number-of-islands) (medium). Groups without a border rule.
