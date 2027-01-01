## The problem

A grid contains 1 for land and 0 for water. Land cells that touch up, down, left or right form an island. Return the number of cells of the largest island. If there is no land, return 0.

## Examples

### Example 1

[[example 1]]

The largest island has the cells (0, 1), (0, 2) and (1, 1).

### Example 2

[[example 2]]

There is no land.

## Limits

- 1 ≤ rows, columns ≤ 50
- Each cell is 0 or 1

[[try-first]]

## Understand it first

You already know how to visit one island. Now each visit must bring back how many cells it saw.

## The limit that decides

2,500 cells. The quadratic way takes up to 6 million steps and would pass. Say so, and then show the better one.

## Start simple: brute force

[[cost O((m·n)²) | O(m · n)]]

Start a walk from every land cell with a fresh memory. An island with 1,000 cells is measured 1,000 times.

```js
function maxAreaOfIsland(grid) {
  const size = (r, c, seen) => {
    const key = r * 100 + c;
    if (!grid[r]?.[c] || seen.has(key)) return 0;
    seen.add(key);
    return 1 + size(r + 1, c, seen) + size(r - 1, c, seen) + size(r, c + 1, seen) + size(r, c - 1, seen);
  };
  let best = 0;
  grid.forEach((row, r) => row.forEach((_, c) => best = Math.max(best, size(r, c, new Set()))));
  return best;
}
```

```py
def maxAreaOfIsland(grid):
    left = {(r, c) for r, row in enumerate(grid) for c, v in enumerate(row) if v}
    best = 0
    while left:
        group = {next(iter(left))}
        while True:
            more = {(r + y, c + x) for r, c in group for y, x in ((0, 1), (1, 0), (0, -1), (-1, 0))} & left - group
            if not more:
                break
            group |= more
        left -= group
        best = max(best, len(group))
    return best
```

## The best way: the key idea

[[cost O(m · n) | O(m · n)]]

When you step on a land cell, turn it into water. So it is counted once, and the island is gone when you leave. The size is the number of cells you turned.

## The solution, step by step

1. Walk over all cells.
1. On land, begin a new count. Turn the cell into water and put it on the list.
1. Take cells from the list, count them, and add their land neighbours, each turned into water.
1. Keep the largest count.

## The full code

```js
function maxAreaOfIsland(grid) {
  let best = 0;
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[0].length; c++) {
      if (!grid[r][c]) continue;
      let size = 0;
      const todo = [[r, c]];
      grid[r][c] = 0;
      while (todo.length) {
        const [a, b] = todo.pop();
        size++;
        for (const [y, x] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]])
          if (grid[y]?.[x]) {
            grid[y][x] = 0;
            todo.push([y, x]);
          }
      }
      best = Math.max(best, size);
    }
  return best;
}
```

```py
def maxAreaOfIsland(grid):
    rows, cols, best = len(grid), len(grid[0]), 0
    for r in range(rows):
        for c in range(cols):
            if not grid[r][c]:
                continue
            size, todo = 0, [(r, c)]
            grid[r][c] = 0
            while todo:
                a, b = todo.pop()
                size += 1
                for y, x in ((a - 1, b), (a + 1, b), (a, b - 1), (a, b + 1)):
                    if 0 <= y < rows and 0 <= x < cols and grid[y][x]:
                        grid[y][x] = 0
                        todo.append((y, x))
            best = max(best, size)
    return best
```

```cpp
int maxAreaOfIsland(vector<vector<int>>& grid) {
    int best = 0;
    function<int(int, int)> sink = [&](int r, int c) {
        if (r < 0 || c < 0 || r == (int)grid.size() || c == (int)grid[0].size() || !grid[r][c]) return 0;
        grid[r][c] = 0;
        return 1 + sink(r + 1, c) + sink(r - 1, c) + sink(r, c + 1) + sink(r, c - 1);
    };
    for (int r = 0; r < (int)grid.size(); r++)
        for (int c = 0; c < (int)grid[0].size(); c++) best = max(best, sink(r, c));
    return best;
}
```

## Walk through an example

Take `[[0,1,1,0],[0,1,0,0],[1,0,0,1]]`.
1. At (0, 1) a count begins. It also finds (0, 2) and (1, 1): size 3.
1. At (2, 0): size 1. At (2, 3): size 1.
1. The answer is 3.

## Why it works, and what it costs

Each cell is turned at most once, and looked at from at most four sides: O(m · n).

## What stays true at every step

All land that is left belongs to islands that were not measured yet.

## Common mistakes

- Turning a cell into water only when it leaves the list. It can then be on the list twice and is counted twice.
- Changing the input without asking. If you may not, keep a second grid of marks.

## An input that breaks a tempting shortcut

`[[1, 1], [1, 1]]`. If you mark cells only when you take them out, the corner opposite the start is added from two sides and you count 5. The right answer is **4**.

## What the interviewer asks next

- **You may turn one water cell into land.** Give each island a number and store its size. Then add up the different islands around each water cell.
- **The grid is too large for one machine?** Cut it into tiles, and join islands across the borders with union-find.

## Remember this

Sink what you have counted.

## Similar problems to practise

- [Number of Islands](/problems/number-of-islands) (medium). Count the islands, not the cells.
- [Flood Fill](/problems/flood-fill) (easy). One walk from a given cell.
- [Making A Large Island](https://leetcode.com/problems/making-a-large-island/) (hard). You may turn one water cell into land.
