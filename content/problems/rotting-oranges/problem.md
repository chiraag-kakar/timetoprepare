## The problem

You are given a grid. Each cell has one of three values:

- `0` is an empty cell.
- `1` is a fresh orange.
- `2` is a rotten orange.

Every minute, each fresh orange that is directly above, below, left or right of a rotten one becomes rotten as well. Return the **smallest number of minutes** until there is no fresh orange left. If this can never happen, return `-1`.

## Examples

### Example 1

[[example 1]]

The rot spreads from the upper left corner. The orange in the lower right corner is the last one, after 4 minutes.

### Example 2

[[example 2]]

The orange in the lower left corner has only empty neighbours. It never becomes rotten.

## Limits

- 1 ≤ m, n ≤ 10

[[try-first]]

## Understand it first

This is like a wave in water. If you throw several stones at the same time, a wave starts from each of them, and all the waves grow by one step per minute. Whatever a wave reaches first is counted. You need the time at which the last orange is reached.

## The limit that decides

All rotten oranges begin at the same time, so put all of them into the queue at the start.

## Start simple: brute force

[[cost O((m·n)²) | O(m·n)]]

Each minute, go through the entire grid and look for fresh oranges next to rotten ones. In the worst case there are about m · n minutes, with m · n steps each.

```js
function orangesRotting(grid) {
  for (let minute = 0; ; minute++) {
    const turning = [];
    grid.forEach((row, r) => row.forEach((x, c) => {
      const near = [grid[r + 1]?.[c], grid[r - 1]?.[c], row[c + 1], row[c - 1]];
      if (x === 1 && near.includes(2)) turning.push([r, c]);
    }));
    if (!turning.length) return grid.flat().includes(1) ? -1 : minute;
    for (const [r, c] of turning) grid[r][c] = 2;
  }
}
```

```py
def orangesRotting(grid):
    rows, cols, minutes = len(grid), len(grid[0]), 0
    while True:
        spoiled = []
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] != 1:
                    continue
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 2:
                        spoiled.append((r, c))
                        break
        if not spoiled:
            break
        for r, c in spoiled:
            grid[r][c] = 2
        minutes += 1
    return -1 if any(1 in row for row in grid) else minutes
```

```cpp
int orangesRotting(vector<vector<int>>& grid) {
    int rows = grid.size(), cols = grid[0].size(), minutes = 0;
    auto bad = [&](int r, int c) { return r >= 0 && c >= 0 && r < rows && c < cols && grid[r][c] == 2; };
    while (true) {
        vector<pair<int, int>> spoiled;
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (grid[r][c] == 1 && (bad(r + 1, c) || bad(r - 1, c) || bad(r, c + 1) || bad(r, c - 1)))
                    spoiled.push_back({r, c});
        if (spoiled.empty()) break;
        for (auto [r, c] : spoiled) grid[r][c] = 2;
        minutes++;
    }
    for (auto& row : grid)
        for (int cell : row) if (cell == 1) return -1;
    return minutes;
}
```

## The best way: the key idea

[[cost O(m·n) | O(m·n)]]

**BFS with several starting points.** BFS works in levels, and here each level is one minute. Put **all** rotten oranges into the first level. In each round, only the oranges that became rotten in the last round can infect new ones. Also count the fresh oranges, so that you know at the end whether any are left.

## The solution, step by step

1. Count the fresh oranges, and put all rotten ones into the list `level`.
1. While there are fresh oranges and the level is not empty: raise the minutes.
1. For each orange in the level, look at its four neighbours. Each fresh one becomes 2, the count of fresh ones falls by one, and it goes into the next level.
1. Continue with the next level.
1. If fresh is 0, return the minutes, otherwise -1.

## The full code

```js
function orangesRotting(grid) {
  let fresh = 0, minutes = 0, level = [];
  grid.forEach((row, r) => row.forEach((x, c) => {
    if (x === 1) fresh++;
    if (x === 2) level.push([r, c]);
  }));
  while (fresh && level.length) {
    minutes++;
    const next = [];
    for (const [r, c] of level)
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
        if (grid[nr]?.[nc] === 1) {
          grid[nr][nc] = 2;
          fresh--;
          next.push([nr, nc]);
        }
    level = next;
  }
  return fresh ? -1 : minutes;
}
```

```py
def orangesRotting(grid):
    m, n = len(grid), len(grid[0])
    level = [(r, c) for r in range(m) for c in range(n) if grid[r][c] == 2]
    fresh = sum(row.count(1) for row in grid)
    minutes = 0
    while fresh and level:
        minutes += 1
        following = []
        for r, c in level:
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    following.append((nr, nc))
        level = following
    return -1 if fresh else minutes
```

```cpp
int orangesRotting(vector<vector<int>>& grid) {
    int m = grid.size(), n = grid[0].size(), fresh = 0, minutes = 0;
    queue<pair<int, int>> q;
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) {
            if (grid[r][c] == 1) fresh++;
            if (grid[r][c] == 2) q.push({r, c});
        }
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (fresh && !q.empty()) {
        minutes++;
        for (int left = q.size(); left > 0; left--) {
            auto [r, c] = q.front();
            q.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= m || nc >= n || grid[nr][nc] != 1) continue;
                grid[nr][nc] = 2;
                fresh--;
                q.push({nr, nc});
            }
        }
    }
    return fresh ? -1 : minutes;
}
```

## Walk through an example

Take the rows 2 1 and 1 1.
1. Fresh = 3, level = [(0, 0)].
1. Minute 1: (1, 0) and (0, 1) become rotten. Fresh = 1.
1. Minute 2: (1, 1) becomes rotten. Fresh = 0. The loop ends. The answer is 2.

## Why it works, and what it costs

Each cell enters a level at most once: O(m · n) time and memory. BFS gives the shortest time for each orange, because the levels are processed in order of time.

## What stays true at every step

In round t, the queue contains exactly the oranges that rotted in minute t. All rotten ones start **together** in round 0. So each fresh one is reached by the nearest of them.

## Common mistakes

- Starting a separate search from each rotten orange. All waves run at the same time.
- Returning one minute too many. Stop when no fresh orange is left, and do not process another level.
- Forgetting the case without fresh oranges: the answer is 0.

## An input that breaks a tempting shortcut

`grid = [[0,2]]`. There is nothing fresh, so the answer is **0**. Whoever counts every round, even the last one in which nothing new rots, is one minute too high. And a fresh one that nobody reaches gives -1.

## What the interviewer asks next

- **Which orange is the last?** The last one that leaves the queue.
- **Different speeds?** Dijkstra with several starts.

## Remember this

Several sources that spread at the same time: put them all into the first level of one BFS.

## Similar problems to practise

- [01 Matrix](https://leetcode.com/problems/01-matrix/) (medium). Start from all zeroes; the distance is the answer.
- [Walls and Gates](https://leetcode.com/problems/walls-and-gates/) (medium). Start from all gates.
- [As Far from Land as Possible](https://leetcode.com/problems/as-far-from-land-as-possible/) (medium). The last level reached is the answer.
- [Map of Highest Peak](https://leetcode.com/problems/map-of-highest-peak/) (medium). Start from all water cells.
- [Shortest Bridge](https://leetcode.com/problems/shortest-bridge/) (medium). Flood one island, then BFS outward from all of it.
- [Amount of Time for Binary Tree to Be Infected](https://leetcode.com/problems/amount-of-time-for-binary-tree-to-be-infected/) (medium). The same spread on a tree with parent links.
