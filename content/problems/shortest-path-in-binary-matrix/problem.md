## The problem

You are given an n × n `grid` with 0 (free) and 1 (wall). You start in the top left corner and want to go to the bottom right corner. You may only enter free cells. In each step, you move to one of the **eight** neighbours, so also diagonally.

Return the number of **cells** on the shortest way, including the first and the last one. If there is no way, return `-1`.

## Examples

### Example 1

[[example 1]]

One diagonal step. The way consists of 2 cells.

### Example 2

[[example 2]]

Along the top and down on the right: (0,0), (0,1), (1,2), (2,2). That is 4 cells.

## Limits

- 1 ≤ n ≤ 100, the grid is n × n
- Each cell is 0 or 1

[[try-first]]

## Understand it first

Throw a stone into water. The wave reaches everything at distance 1 first, then everything at distance 2. If it touches the goal for the first time, the number of the ring is the shortest distance. This works because **every step costs the same**.

## The limit that decides

The grid has up to 10,000 cells with up to 8 neighbours each, so 80,000 steps for looking at everything once. The number of different ways, however, is astronomically large. So you may visit each **cell** once, but never each **way**.

## Start simple: brute force

[[cost O(n⁴) | O(n²)]]

Set the start to 1 and everything else to infinity. Then go over the grid again and again, and improve each cell from its neighbours, until nothing changes. This is Bellman-Ford on a grid. A long, winding way can need O(n²) rounds.

```js
function shortestPathBinaryMatrix(grid) {
  const n = grid.length, far = grid.map(row => row.map(() => Infinity));
  if (grid[0][0] === 0) far[0][0] = 1;
  for (let changed = true; changed; ) {
    changed = false;
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++)
        for (let dr = -1; dr <= 1; dr++)
          for (let dc = -1; dc <= 1; dc++) {
            const step = (far[r + dr]?.[c + dc] ?? Infinity) + 1;
            if (grid[r][c] === 0 && step < far[r][c]) {
              far[r][c] = step;
              changed = true;
            }
          }
  }
  return far[n - 1][n - 1] === Infinity ? -1 : far[n - 1][n - 1];
}
```

```py
def shortestPathBinaryMatrix(grid):
    n = len(grid)
    far = {(0, 0): 1} if grid[0][0] == 0 else {}
    changed = True
    while changed:
        changed = False
        for r in range(n):
            for c in range(n):
                if grid[r][c]:
                    continue
                for dr in (-1, 0, 1):
                    for dc in (-1, 0, 1):
                        step = far.get((r + dr, c + dc), 10 ** 9) + 1
                        if step < far.get((r, c), 10 ** 9):
                            far[r, c] = step
                            changed = True
    return far.get((n - 1, n - 1), -1)
```

```cpp
int shortestPathBinaryMatrix(vector<vector<int>>& grid) {
    int n = grid.size();
    const int INF = 1e9;
    vector<vector<int>> far(n, vector<int>(n, INF));
    if (grid[0][0] == 0) far[0][0] = 1;
    for (bool changed = true; changed; ) {
        changed = false;
        for (int r = 0; r < n; r++)
            for (int c = 0; c < n; c++)
                for (int a = max(0, r - 1); a <= min(n - 1, r + 1); a++)
                    for (int b = max(0, c - 1); b <= min(n - 1, c + 1); b++)
                        if (grid[r][c] == 0 && far[a][b] + 1 < far[r][c]) {
                            far[r][c] = far[a][b] + 1;
                            changed = true;
                        }
    }
    return far[n - 1][n - 1] == INF ? -1 : far[n - 1][n - 1];
}
```

## A better way

[[cost O(n² log n) | O(n²)]]

**Dijkstra** with a heap finds the shortest way for any costs that are not negative, so for these as well. But all costs are 1. The heap always contains only two different values, d and d + 1, in the order in which they were put in. You pay log n for sorting something that is already sorted.

```js
function shortestPathBinaryMatrix(grid) {
  const n = grid.length, done = grid.map(row => row.map(() => false));
  const heap = new Heap((a, b) => a[0] - b[0]);
  if (grid[0][0] === 0) heap.push([1, 0, 0]);
  while (heap.size) {
    const [cells, r, c] = heap.pop();
    if (r === n - 1 && c === n - 1) return cells;
    if (done[r][c]) continue;
    done[r][c] = true;
    for (let a = r - 1; a <= r + 1; a++)
      for (let b = c - 1; b <= c + 1; b++)
        if (grid[a]?.[b] === 0 && !done[a][b]) heap.push([cells + 1, a, b]);
  }
  return -1;
}
```

```py
import heapq

def shortestPathBinaryMatrix(grid):
    n = len(grid)
    done = set()
    heap = [(1, 0, 0)] if grid[0][0] == 0 else []
    while heap:
        cells, r, c = heapq.heappop(heap)
        if r == n - 1 and c == n - 1:
            return cells
        if (r, c) in done:
            continue
        done.add((r, c))
        for a in range(max(0, r - 1), min(n, r + 2)):
            for b in range(max(0, c - 1), min(n, c + 2)):
                if grid[a][b] == 0 and (a, b) not in done:
                    heapq.heappush(heap, (cells + 1, a, b))
    return -1
```

```cpp
int shortestPathBinaryMatrix(vector<vector<int>>& grid) {
    int n = grid.size();
    vector<vector<bool>> done(n, vector<bool>(n));
    priority_queue<array<int, 3>, vector<array<int, 3>>, greater<>> heap;
    if (grid[0][0] == 0) heap.push({1, 0, 0});
    while (!heap.empty()) {
        auto [cells, r, c] = heap.top();
        heap.pop();
        if (r == n - 1 && c == n - 1) return cells;
        if (done[r][c]) continue;
        done[r][c] = true;
        for (int a = max(0, r - 1); a <= min(n - 1, r + 1); a++)
            for (int b = max(0, c - 1); b <= min(n - 1, c + 1); b++)
                if (grid[a][b] == 0 && !done[a][b]) heap.push({cells + 1, a, b});
    }
    return -1;
}
```

## The best way: the key idea

[[cost O(n²) | O(n²)]]

**Breadth-first search.** Because all steps cost the same, a simple queue already gives the cells in the order of their distance. Work level by level: first all cells at distance 1, then all their new neighbours. The first time you reach the goal, no shorter way is possible.

## The solution, step by step

1. If the start or the goal is a wall, return -1.
1. Begin with the level [start] and cells = 1.
1. For each cell of the level: if it is the goal, return cells.
1. Otherwise put all free neighbours that have not been seen into the next level, and mark them **at once**.
1. Continue with the next level and cells + 1. If it is empty, return -1.

## The full code

```js
function shortestPathBinaryMatrix(grid) {
  const n = grid.length;
  if (grid[0][0] || grid[n - 1][n - 1]) return -1;
  const seen = grid.map(row => row.map(x => x === 1)); // walls count as seen
  seen[0][0] = true;
  let level = [[0, 0]], cells = 1;
  while (level.length) {
    const next = [];
    for (const [r, c] of level) {
      if (r === n - 1 && c === n - 1) return cells;
      for (let a = r - 1; a <= r + 1; a++)
        for (let b = c - 1; b <= c + 1; b++)
          if (seen[a]?.[b] === false) {
            seen[a][b] = true; // mark when it is found, not when it is visited
            next.push([a, b]);
          }
    }
    level = next;
    cells++;
  }
  return -1;
}
```

```py
def shortestPathBinaryMatrix(grid):
    n = len(grid)
    if grid[0][0] or grid[-1][-1]:
        return -1
    seen = {(0, 0)}
    level, cells = [(0, 0)], 1
    while level:
        following = []
        for r, c in level:
            if r == n - 1 and c == n - 1:
                return cells
            for a in range(max(0, r - 1), min(n, r + 2)):
                for b in range(max(0, c - 1), min(n, c + 2)):
                    if grid[a][b] == 0 and (a, b) not in seen:
                        seen.add((a, b))  # mark when it is found, not when it is visited
                        following.append((a, b))
        level = following
        cells += 1
    return -1
```

```cpp
int shortestPathBinaryMatrix(vector<vector<int>>& grid) {
    int n = grid.size();
    if (grid[0][0] || grid[n - 1][n - 1]) return -1;
    vector<vector<bool>> seen(n, vector<bool>(n));
    seen[0][0] = true;
    queue<pair<int, int>> line;
    line.push({0, 0});
    for (int cells = 1; !line.empty(); cells++)
        for (int left = line.size(); left > 0; left--) { // one whole level
            auto [r, c] = line.front();
            line.pop();
            if (r == n - 1 && c == n - 1) return cells;
            for (int a = max(0, r - 1); a <= min(n - 1, r + 1); a++)
                for (int b = max(0, c - 1); b <= min(n - 1, c + 1); b++)
                    if (grid[a][b] == 0 && !seen[a][b]) {
                        seen[a][b] = true; // mark when it is found, not when it is visited
                        line.push({a, b});
                    }
        }
    return -1;
}
```

## Walk through an example

Take [[0,0,0],[1,1,0],[1,1,0]].
1. Level 1: (0,0).
1. Level 2: (0,1). The cells (1,0) and (1,1) are walls.
1. Level 3: (0,2) and (1,2).
1. Level 4: (2,2), the goal. Return 4.

## Why it works, and what it costs

Each cell enters a level at most once and looks at 8 neighbours: O(n²) time. The marks and the levels need O(n²) memory.

## What stays true at every step

When a level begins, it holds **exactly** the free cells whose shortest way has `cells` cells. Everything nearer has been seen, and nothing farther has. So a mark that has been set never has to be improved.

## Common mistakes

- Marking a cell only when it is taken out of the queue. Until then, up to eight neighbours put it in again, and the queue explodes.
- Counting steps and not cells. The start counts as 1.
- Forgetting the case in which the grid is a single cell.
- Using only four directions.

## An input that breaks a tempting shortcut

`[[0,1,0,0,0],[0,1,0,1,0],[0,1,0,1,0],[0,0,1,1,0],[1,1,1,1,0]]`. It is tempting to fill a table once from the top left, as in Unique Paths, where you look only up and to the left. Here the only way first goes **down**, then **up** to the top row, and down again. The table says -1. The right answer is 11.

## Compare it with its neighbours

Three problems, one question: which cell is nearest?

| Cost of a step | Tool | Problem |
|---|---|---|
| always the same | queue (BFS) | this one |
| 0 or 1 | queue with two ends (0-1 BFS) | [Minimum Cost to Make a Valid Path](/problems/minimum-cost-to-make-at-least-one-valid-path-in-a-grid) |
| anything that is not negative | heap (Dijkstra) | [Network Delay Time](/problems/network-delay-time) |

Always take the simplest tool that still gives you the cells in the right order.

## What the interviewer asks next

- **Return the way?** Store for each cell where you came from.
- **Faster with a guess?** A* with the larger of the two distances to the goal. It never guesses too high.

## Remember this

All steps cost the same: a queue is enough, and the first arrival is the shortest.

## Similar problems to practise

- [Minimum Cost to Make at Least One Valid Path in a Grid](/problems/minimum-cost-to-make-at-least-one-valid-path-in-a-grid) (hard). Some steps are free, others cost 1.
- [Rotting Oranges](/problems/rotting-oranges) (medium). Many starts at the same time.
- [Path With Minimum Effort](https://leetcode.com/problems/path-with-minimum-effort/) (medium). Steps have different costs, so a heap is needed.
- [Shortest Path in a Grid with Obstacles Elimination](/problems/shortest-path-in-a-grid-with-obstacles-elimination) (hard). The state is the cell and what you have left.
