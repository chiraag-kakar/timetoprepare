## The problem

You are given an m × n `grid`. Each cell contains an arrow: 1 = right, 2 = left, 3 = down, 4 = up. You start in the top left corner and always follow the arrows.

You may change the arrow of a cell. This costs 1, and you may change each cell at most once. Return the smallest cost with which the arrows lead from the top left to the bottom right corner. The way does not have to be the shortest.

## Examples

### Example 1

[[example 1]]

Follow the first row to the right, then change the arrow to down (cost 1). Follow the second row to the left and change again. Then a third time. The cost is 3.

### Example 2

[[example 2]]

Right, right, down, left, left, down, right, right: the arrows already lead to the goal. The cost is 0.

## Limits

- 1 ≤ m, n ≤ 100
- Each cell is 1 (right), 2 (left), 3 (down) or 4 (up)

[[try-first]]

## Understand it first

It is about costs and not about length. Think of a city with moving walkways. If you go in their direction, it is free. If you want to go another way, you pay 1. You look for the **cheapest** way, even if it is long. So each cell has four exits: one costs 0, and three cost 1.

## The limit that decides

There are up to 10,000 cells with 4 exits each, so 40,000 connections. All costs are **0 or 1**. This small detail in the question is the hint: you do not need a tool that can sort any numbers.

## Start simple: brute force

[[cost O((m·n)²) | O(m·n)]]

Give the start the cost 0 and all others infinity. Go over the grid again and again, and improve each neighbour, until nothing changes. This is Bellman-Ford. If the arrows wind backwards, you need very many rounds.

```js
function minCost(grid) {
  const m = grid.length, n = grid[0].length, move = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const cost = grid.map(row => row.map(() => Infinity));
  cost[0][0] = 0;
  for (let changed = true; changed; ) {
    changed = false;
    for (let r = 0; r < m; r++)
      for (let c = 0; c < n; c++)
        move.forEach(([dr, dc], i) => {
          const a = r + dr, b = c + dc, x = cost[r][c] + (grid[r][c] === i + 1 ? 0 : 1);
          if (x < (cost[a]?.[b] ?? -1)) {
            cost[a][b] = x;
            changed = true;
          }
        });
  }
  return cost[m - 1][n - 1];
}
```

```py
def minCost(grid):
    m, n = len(grid), len(grid[0])
    move = [(0, 1), (0, -1), (1, 0), (-1, 0)]
    cost = [[10 ** 9] * n for _ in range(m)]
    cost[0][0] = 0
    changed = True
    while changed:
        changed = False
        for r in range(m):
            for c in range(n):
                for i, (dr, dc) in enumerate(move, 1):
                    a, b = r + dr, c + dc
                    if 0 <= a < m and 0 <= b < n:
                        x = cost[r][c] + (grid[r][c] != i)
                        if x < cost[a][b]:
                            cost[a][b] = x
                            changed = True
    return cost[-1][-1]
```

```cpp
int minCost(vector<vector<int>>& grid) {
    int m = grid.size(), n = grid[0].size();
    int dr[] = {0, 0, 1, -1}, dc[] = {1, -1, 0, 0};
    vector<vector<int>> cost(m, vector<int>(n, 1e9));
    cost[0][0] = 0;
    for (bool changed = true; changed; ) {
        changed = false;
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                for (int i = 0; i < 4; i++) {
                    int a = r + dr[i], b = c + dc[i];
                    if (a < 0 || b < 0 || a == m || b == n) continue;
                    int x = cost[r][c] + (grid[r][c] != i + 1);
                    if (x < cost[a][b]) {
                        cost[a][b] = x;
                        changed = true;
                    }
                }
    }
    return cost[m - 1][n - 1];
}
```

## A better way

[[cost O(m·n·log(m·n)) | O(m·n)]]

**Dijkstra**: a heap always gives you the cell with the smallest cost. It is correct because no cost is negative, and it is a good answer. But the heap contains only two different costs at any time, c and c + 1. Sorting them with log n for each step is unnecessary.

```js
function minCost(grid) {
  const m = grid.length, n = grid[0].length, move = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const done = grid.map(row => row.map(() => false));
  const heap = new Heap((a, b) => a[0] - b[0]);
  heap.push([0, 0, 0]);
  while (heap.size) {
    const [cost, r, c] = heap.pop();
    if (r === m - 1 && c === n - 1) return cost;
    if (done[r][c]) continue;
    done[r][c] = true;
    move.forEach(([dr, dc], i) => {
      const a = r + dr, b = c + dc;
      if (done[a]?.[b] === false) heap.push([cost + (grid[r][c] === i + 1 ? 0 : 1), a, b]);
    });
  }
}
```

```py
import heapq

def minCost(grid):
    m, n = len(grid), len(grid[0])
    move = [(0, 1), (0, -1), (1, 0), (-1, 0)]
    done = set()
    heap = [(0, 0, 0)]
    while heap:
        cost, r, c = heapq.heappop(heap)
        if r == m - 1 and c == n - 1:
            return cost
        if (r, c) in done:
            continue
        done.add((r, c))
        for i, (dr, dc) in enumerate(move, 1):
            a, b = r + dr, c + dc
            if 0 <= a < m and 0 <= b < n and (a, b) not in done:
                heapq.heappush(heap, (cost + (grid[r][c] != i), a, b))
```

```cpp
int minCost(vector<vector<int>>& grid) {
    int m = grid.size(), n = grid[0].size();
    int dr[] = {0, 0, 1, -1}, dc[] = {1, -1, 0, 0};
    vector<vector<bool>> done(m, vector<bool>(n));
    priority_queue<array<int, 3>, vector<array<int, 3>>, greater<>> heap;
    heap.push({0, 0, 0});
    while (true) {
        auto [cost, r, c] = heap.top();
        heap.pop();
        if (r == m - 1 && c == n - 1) return cost;
        if (done[r][c]) continue;
        done[r][c] = true;
        for (int i = 0; i < 4; i++) {
            int a = r + dr[i], b = c + dc[i];
            if (a < 0 || b < 0 || a == m || b == n || done[a][b]) continue;
            heap.push({cost + (grid[r][c] != i + 1), a, b});
        }
    }
}
```

## The best way: the key idea

[[cost O(m·n) | O(m·n)]]

**0-1 BFS.** Use a queue with **two ends** (a deque). If a step is free, the new cell has the same cost as the current one, so it belongs to the **front**. If it costs 1, it belongs to the **back**. In this way, the queue is always sorted, without a heap. In the JavaScript version, two lists do the same: `now` for the current cost and `later` for one more.

## The solution, step by step

1. Put the start with cost 0 into the queue.
1. Take a cell from the front. If it is done, skip it. If it is the goal, return its cost.
1. Mark it as done.
1. For each of the four neighbours: if the arrow points there, put it at the front with the same cost. Otherwise put it at the back with cost + 1.

## The full code

```js
function minCost(grid) {
  const m = grid.length, n = grid[0].length, move = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const done = grid.map(row => row.map(() => false));
  let now = [[0, 0]], cost = 0; // two lists do the work of a queue with two ends
  while (true) {
    const later = [];
    while (now.length) {
      const [r, c] = now.pop();
      if (done[r][c]) continue;
      if (r === m - 1 && c === n - 1) return cost;
      done[r][c] = true;
      move.forEach(([dr, dc], i) => {
        const a = r + dr, b = c + dc;
        if (done[a]?.[b] === false) (grid[r][c] === i + 1 ? now : later).push([a, b]);
      });
    }
    now = later; // everything free is used up, so pay 1
    cost++;
  }
}
```

```py
from collections import deque

def minCost(grid):
    m, n = len(grid), len(grid[0])
    move = [(0, 1), (0, -1), (1, 0), (-1, 0)]
    done = set()
    line = deque([(0, 0, 0)])  # cost, row, column
    while line:
        cost, r, c = line.popleft()
        if (r, c) in done:
            continue
        if r == m - 1 and c == n - 1:
            return cost
        done.add((r, c))
        for i, (dr, dc) in enumerate(move, 1):
            a, b = r + dr, c + dc
            if 0 <= a < m and 0 <= b < n and (a, b) not in done:
                if grid[r][c] == i:
                    line.appendleft((cost, a, b))  # free: to the front
                else:
                    line.append((cost + 1, a, b))  # costs 1: to the back
```

```cpp
int minCost(vector<vector<int>>& grid) {
    int m = grid.size(), n = grid[0].size();
    int dr[] = {0, 0, 1, -1}, dc[] = {1, -1, 0, 0};
    vector<vector<bool>> done(m, vector<bool>(n));
    deque<array<int, 3>> line; // cost, row, column
    line.push_back({0, 0, 0});
    while (true) {
        auto [cost, r, c] = line.front();
        line.pop_front();
        if (done[r][c]) continue;
        if (r == m - 1 && c == n - 1) return cost;
        done[r][c] = true;
        for (int i = 0; i < 4; i++) {
            int a = r + dr[i], b = c + dc[i];
            if (a < 0 || b < 0 || a == m || b == n || done[a][b]) continue;
            if (grid[r][c] == i + 1) line.push_front({cost, a, b}); // free: to the front
            else line.push_back({cost + 1, a, b}); // costs 1: to the back
        }
    }
}
```

## Walk through an example

Take [[1, 2], [4, 3]].
1. (0,0) with cost 0. The arrow points right: (0,1) to the front with 0. (1,0) to the back with 1.
1. (0,1) with cost 0. The arrow points left, that is done. Down costs 1: (1,1) to the back with 1.
1. (1,0) with cost 1. Its arrow points up. To the right costs 1: (1,1) with 2 to the back.
1. (1,1) with cost 1: the goal. Return 1.

## Why it works, and what it costs

Each cell is done once and looks at 4 neighbours, and each operation at the ends of the queue is O(1): O(m · n) time and memory.

## What stays true at every step

The costs in the queue never fall from front to back, and the first and the last differ by at most 1. A free step adds the smallest value at the front. A paid step adds the largest one at the back. So the cell at the front always has the smallest cost of all open cells. This is exactly the promise that Dijkstra needs a heap for.

## Common mistakes

- Marking a cell as done when it is put in. A cheaper way may still come. Mark it when it is **taken out**.
- Using normal BFS and counting changes. The first arrival is then the shortest way, but not the cheapest.
- Mixing up the numbers of the arrows. 3 is down and 4 is up.

## An input that breaks a tempting shortcut

`[[1,1,3],[3,2,2],[1,1,4]]`. Normal BFS reaches the bottom right after four steps, for example right, right, down, down. On this way, one arrow has to be changed, because the cell (1,2) points left. It would answer 1. The way of eight steps along the arrows costs **0**. Fewest steps and lowest cost are two different questions.

## Compare it with its neighbours

This is the middle of three steps. In [Shortest Path in Binary Matrix](/problems/shortest-path-in-binary-matrix), all costs are equal, and a normal queue is enough. Here they are 0 or 1, and you need a queue with two ends. In [Network Delay Time](/problems/network-delay-time) they can be anything that is not negative, and only a heap keeps the order. Dijkstra solves all three. The simpler tools save the factor log n, and show that you have read the limits.

## What the interviewer asks next

- **Why two ends of the queue?** Cost 0 goes to the front and cost 1 to the back, so the order stays sorted.
- **Costs from 1 to 9?** Ten buckets in a circle, or a heap.

## Remember this

Costs of 0 and 1: free steps to the front, paid ones to the back.

## Similar problems to practise

- [Shortest Path in Binary Matrix](/problems/shortest-path-in-binary-matrix) (medium). Every step costs the same.
- [Minimum Obstacle Removal to Reach Corner](https://leetcode.com/problems/minimum-obstacle-removal-to-reach-corner/) (hard). The same costs 0 and 1, told differently.
- [Network Delay Time](/problems/network-delay-time) (medium). Any cost that is not negative.
- [Swim in Rising Water](https://leetcode.com/problems/swim-in-rising-water/) (hard). The largest value on the way counts, not the sum.
