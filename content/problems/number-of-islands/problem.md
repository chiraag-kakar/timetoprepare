## The problem

You are given a grid with `m` rows and `n` columns, which is a map. Each cell is either `"1"` for land or `"0"` for water. Return the **number of islands**.

An island is a group of land cells that are connected horizontally or vertically. Cells that touch only at a corner are not connected. You may assume that there is water all around the grid.

## Examples

### Example 1

[[example 1]]

The four 1s in the upper left corner form one island. The other two 1s touch nothing except at corners, so each is an island of its own.

### Example 2

[[example 2]]

There is only water.

## Limits

- 1 ≤ m, n ≤ 300

[[try-first]]

## Understand it first

Imagine you look at the map from above, with a pen in your hand. When you see land that is not coloured yet, you say "one more island" and colour the **entire** island. After that, no cell of this island will be counted again. So the number of times you begin to colour is the answer.

## The limit that decides

90,000 cells in one island: recursion can break the stack.

## Start simple: brute force

[[cost O((m·n)²) | O(m·n)]]

Give each land cell its own number. Then copy the smaller number to neighbouring land cells again and again, until nothing changes. The number of different numbers is the answer. One round takes m · n steps, and you may need very many rounds.

```js
function numIslands(grid) {
  const m = grid.length, n = grid[0].length;
  const label = grid.map((row, r) => row.map((x, c) => (x === '1' ? r * n + c : Infinity)));
  for (let changed = true; changed; ) {
    changed = false;
    for (let r = 0; r < m; r++)
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === '0') continue;
        for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
          if (label[nr]?.[nc] < label[r][c]) {
            label[r][c] = label[nr][nc];
            changed = true;
          }
      }
  }
  return new Set(label.flat().filter(x => x !== Infinity)).size;
}
```

```py
def numIslands(grid):
    rows, cols = len(grid), len(grid[0])
    label = {(r, c): r * cols + c for r in range(rows) for c in range(cols) if grid[r][c] == "1"}
    changed = True
    while changed:
        changed = False
        for r, c in label:
            for near in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if near in label and label[near] < label[r, c]:
                    label[r, c] = label[near]
                    changed = True
    return len(set(label.values()))
```

```cpp
int numIslands(vector<vector<char>>& grid) {
    map<pair<int, int>, int> label;
    int cols = grid[0].size();
    for (int r = 0; r < grid.size(); r++)
        for (int c = 0; c < cols; c++)
            if (grid[r][c] == '1') label[{r, c}] = r * cols + c;
    bool changed = true;
    while (changed) {
        changed = false;
        for (auto& [cell, mine] : label) {
            auto [r, c] = cell;
            for (pair<int, int> near : {pair{r + 1, c}, pair{r - 1, c}, pair{r, c + 1}, pair{r, c - 1}}) {
                auto it = label.find(near);
                if (it != label.end() && it->second < mine) {
                    mine = it->second;
                    changed = true;
                }
            }
        }
    }
    set<int> islands;
    for (auto& [cell, mine] : label) islands.insert(mine);
    return islands.size();
}
```

## A better way

[[cost O(m·n) | O(m·n)]]

**Union-find**: each land cell starts as its own group. Join the groups of neighbouring land cells. Begin with the number of land cells, and subtract one for each join of two different groups. This is just as fast, and it is the better choice if land is added later, one cell at a time.

```js
function numIslands(grid) {
  const m = grid.length, n = grid[0].length;
  const parent = Array.from({ length: m * n }, (_, i) => i);
  const find = x => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  let groups = 0;
  const join = (a, b) => {
    a = find(a);
    b = find(b);
    if (a !== b) {
      parent[a] = b;
      groups--;
    }
  };
  for (let r = 0; r < m; r++)
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === '0') continue;
      groups++;
      if (r && grid[r - 1][c] === '1') join(r * n + c, (r - 1) * n + c);
      if (c && grid[r][c - 1] === '1') join(r * n + c, r * n + c - 1);
    }
  return groups;
}
```

```py
def numIslands(grid):
    rows, cols = len(grid), len(grid[0])
    parent = list(range(rows * cols))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != "1":
                continue
            count += 1
            for nr, nc in ((r - 1, c), (r, c - 1)):
                if nr >= 0 and nc >= 0 and grid[nr][nc] == "1":
                    a, b = find(r * cols + c), find(nr * cols + nc)
                    if a != b:
                        parent[a] = b
                        count -= 1
    return count
```

```cpp
int numIslands(vector<vector<char>>& grid) {
    int rows = grid.size(), cols = grid[0].size(), count = 0;
    vector<int> parent(rows * cols);
    iota(parent.begin(), parent.end(), 0);
    auto find = [&](int x) {
        while (parent[x] != x) x = parent[x] = parent[parent[x]];
        return x;
    };
    auto join = [&](int a, int b) {
        a = find(a), b = find(b);
        if (a != b) parent[a] = b, count--;
    };
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] != '1') continue;
            count++;
            if (r > 0 && grid[r - 1][c] == '1') join(r * cols + c, (r - 1) * cols + c);
            if (c > 0 && grid[r][c - 1] == '1') join(r * cols + c, r * cols + c - 1);
        }
    return count;
}
```

## The best way: the key idea

[[cost O(m·n) | O(m·n)]]

Go through all cells. When you meet a `"1"`, count one island and start a **flood**: change the cell to `"0"`, and do the same with its four neighbours, and their neighbours, until only water is around. The flood deletes the whole island from the map, so you never count it twice.

## The solution, step by step

1. Define flood(r, c): if the cell is outside the grid or is not `"1"`, return.
1. Set the cell to `"0"` and call flood for the four neighbours.
1. For each cell of the grid: if it is `"1"`, raise the counter and call flood.
1. Return the counter.

## The full code

```js
function numIslands(grid) {
  const m = grid.length, n = grid[0].length;
  const flood = (r, c) => {
    if (r < 0 || c < 0 || r >= m || c >= n || grid[r][c] !== '1') return;
    grid[r][c] = '0'; // visited
    flood(r + 1, c);
    flood(r - 1, c);
    flood(r, c + 1);
    flood(r, c - 1);
  };
  let islands = 0;
  for (let r = 0; r < m; r++)
    for (let c = 0; c < n; c++)
      if (grid[r][c] === '1') {
        islands++;
        flood(r, c);
      }
  return islands;
}
```

```py
def numIslands(grid):
    m, n = len(grid), len(grid[0])

    def flood(r, c):  # own stack, so big islands cannot hit the recursion limit
        stack = [(r, c)]
        grid[r][c] = '0'
        while stack:
            r, c = stack.pop()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == '1':
                    grid[nr][nc] = '0'  # visited
                    stack.append((nr, nc))

    islands = 0
    for r in range(m):
        for c in range(n):
            if grid[r][c] == '1':
                islands += 1
                flood(r, c)
    return islands
```

```cpp
void flood(vector<vector<char>>& grid, int r, int c) {
    if (r < 0 || c < 0 || r >= (int)grid.size() || c >= (int)grid[0].size() || grid[r][c] != '1') return;
    grid[r][c] = '0'; // visited
    flood(grid, r + 1, c);
    flood(grid, r - 1, c);
    flood(grid, r, c + 1);
    flood(grid, r, c - 1);
}

int numIslands(vector<vector<char>>& grid) {
    int islands = 0;
    for (int r = 0; r < (int)grid.size(); r++)
        for (int c = 0; c < (int)grid[0].size(); c++)
            if (grid[r][c] == '1') {
                islands++;
                flood(grid, r, c);
            }
    return islands;
}
```

## Walk through an example

Take the rows 1 1 0 and 0 0 1.
1. Cell (0, 0) is land: the counter is 1. The flood deletes (0, 0) and (0, 1).
1. Cell (0, 1) is now 0, so nothing happens.
1. Cell (1, 2) is land: the counter is 2. The flood deletes it. The answer is 2.

## Why it works, and what it costs

Each cell is changed at most once and looked at a few times: O(m · n) time. The recursion can be m · n deep if everything is land: O(m · n) memory. For very large grids, use a queue or your own stack, because the call stack may overflow.

## What stays true at every step

Whenever the loop finds an unmarked piece of land, all islands seen before have been marked completely. So this one belongs to a new island. The flood then marks all of it, and nobody counts it twice.

## Common mistakes

- Changing the cell only after visiting the neighbours. Two neighbouring cells would call each other forever.
- Comparing with the number 1, although the grid contains the text "1".
- Changing the input without asking. If it is not allowed, use a separate table of visited cells.

## An input that breaks a tempting shortcut

`grid = [["1","0"],["0","1"]]`. The two pieces only touch at a corner. Whoever also goes diagonally finds 1. The right answer is **2**. Also note: the grid contains the **texts** "1" and "0", and in JavaScript "0" counts as true.

## What the interviewer asks next

- **Land appears one cell at a time?** Union-find.
- **The grid does not fit into memory?** Read row by row and keep the groups of the last row only.

## Remember this

Count one, then flood everything that belongs to it.

## Similar problems to practise

- [Max Area of Island](/problems/max-area-of-island) (medium). The flood returns its size.
- [Surrounded Regions](/problems/surrounded-regions) (medium). Flood from the border first; whatever is left is surrounded.
- [Number of Closed Islands](https://leetcode.com/problems/number-of-closed-islands/) (medium). Remove the border islands, then count.
- [Pacific Atlantic Water Flow](/problems/pacific-atlantic-water-flow) (medium). Two searches from the edges inward; take the overlap.
- [Number of Distinct Islands](https://leetcode.com/problems/number-of-distinct-islands/) (medium). Record the shape of each flood.
- [Number of Islands II](https://leetcode.com/problems/number-of-islands-ii/) (hard). Land appears over time, so union-find is needed.
- [Making A Large Island](https://leetcode.com/problems/making-a-large-island/) (hard). Label islands with sizes, then test each water cell.
