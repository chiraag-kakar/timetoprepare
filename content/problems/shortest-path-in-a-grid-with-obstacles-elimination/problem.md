## The problem

In a grid, 0 is free and 1 is a wall. Go from the top left to the bottom right, one step up, down, left or right at a time. You may break up to `k` walls. Return the smallest number of steps, or -1 if it is not possible.

## Examples

### Example 1

[[example 1]]

Break the wall at (3, 2) and go down on the right side: 6 steps. Without breaking it takes 10.

### Example 2

[[example 2]]

Two walls must be broken, but only one may be.

## Limits

- 1 ≤ m, n ≤ 40
- 1 ≤ k ≤ m · n

[[try-first]]

## Understand it first

In a usual search, a place that you have visited is finished. Here this is wrong: you may come back later, by a longer way, but with more walls left to break. So “where am I” does not describe your situation. “Where am I and how many can I still break” does.

## The limit that decides

40 × 40 places and k: at most 1,600 · 1,600 states in theory, and after the shortcut for a large k, 1,600 · 78.

## Start simple: brute force

[[cost O(3^(m·n)) | O(m · n)]]

Try all ways. This explodes even on small grids.

```py
def shortestPath(grid, k):
    m, n = len(grid), len(grid[0])
    now, steps, seen = {(0, 0, k)}, 0, set()
    while now:
        if any(r == m - 1 and c == n - 1 for r, c, _ in now):
            return steps
        seen |= now
        after = set()
        for r, c, left in now:
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= y < m and 0 <= x < n and left - grid[y][x] >= 0:
                    after.add((y, x, left - grid[y][x]))
        now, steps = after - seen, steps + 1
    return -1
```

## The best way: the key idea

[[cost O(m · n · k) | O(m · n)]]

Search breadth first over pairs of place and walls left. Visit a place again only if you now have **more** left than at any visit before. Otherwise the earlier visit was at least as good in both things.

## The solution, step by step

1. Start at (0, 0) with k.
1. From each state look at the four neighbours. A wall costs one.
1. Go there only if what is left is more than the best seen there.
1. The first time you take out the goal, return the steps.

## The full code

```js
function shortestPath(grid, k) {
  const m = grid.length, n = grid[0].length;
  const most = grid.map(row => row.map(() => -1)); // walls left at the best visit
  most[0][0] = k;
  let now = [[0, 0, k]];
  for (let steps = 0; now.length; steps++) {
    const after = [];
    for (const [r, c, left] of now) {
      if (r === m - 1 && c === n - 1) return steps;
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (grid[y]?.[x] === undefined) continue;
        const rest = left - grid[y][x];
        if (rest <= most[y][x]) continue;
        most[y][x] = rest;
        after.push([y, x, rest]);
      }
    }
    now = after;
  }
  return -1;
}
```

```py
def shortestPath(grid, k):
    m, n = len(grid), len(grid[0])
    most = [[-1] * n for _ in range(m)]  # walls left at the best visit
    most[0][0] = k
    queue = deque([(0, 0, k, 0)])
    while queue:
        r, c, left, steps = queue.popleft()
        if r == m - 1 and c == n - 1:
            return steps
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < m and 0 <= x < n:
                rest = left - grid[y][x]
                if rest > most[y][x]:
                    most[y][x] = rest
                    queue.append((y, x, rest, steps + 1))
    return -1
```

```cpp
int shortestPath(vector<vector<int>>& grid, int k) {
    int m = grid.size(), n = grid[0].size();
    vector<vector<int>> most(m, vector<int>(n, -1)); // walls left at the best visit
    most[0][0] = k;
    queue<array<int, 4>> todo;
    todo.push({0, 0, k, 0});
    while (!todo.empty()) {
        auto [r, c, left, steps] = todo.front();
        todo.pop();
        if (r == m - 1 && c == n - 1) return steps;
        int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
        for (int d = 0; d < 4; d++) {
            int y = r + dy[d], x = c + dx[d];
            if (y < 0 || x < 0 || y == m || x == n) continue;
            int rest = left - grid[y][x];
            if (rest <= most[y][x]) continue;
            most[y][x] = rest;
            todo.push({y, x, rest, steps + 1});
        }
    }
    return -1;
}
```

## Walk through an example

In the first example: the way on top reaches (2, 2) after 4 steps with 1 left. Break (3, 2): 5 steps, 0 left. The goal comes after 6.

## Why it works, and what it costs

Each place can be visited at most k + 1 times, each time with more left. So at most m · n · (k + 1) states.

## What stays true at every step

The states leave the queue in the order of their steps. `most` holds the largest rest seen so far for each place.

## Common mistakes

- Marking only the place as visited.
- Using “fewer walls broken” as the order of the queue. The order must be the number of steps.
- With k ≥ m + n - 2 the direct way always works: return m + n - 2 at once.

## An input that breaks a tempting shortcut

`[[0,0,1,1],[1,0,1,0]]` with k = 1. If you mark only places, the way that broke the wall at (1, 0) may be the first at (1, 1), with nothing left. It blocks the way that still has one, and you return -1. The right answer is **4**.

## What the interviewer asks next

- **Breaking costs time?** Then the steps are no longer equal: Dijkstra over the same states.
- **Keys and doors?** The state holds the set of keys, as bits.

## Remember this

A budget belongs into the state.

## Similar problems to practise

- [Shortest Path in Binary Matrix](/problems/shortest-path-in-binary-matrix) (medium). Without breaking walls.
- [Shortest Path Visiting All Nodes](https://leetcode.com/problems/shortest-path-visiting-all-nodes/) (hard). The state holds which nodes were visited.
- [Cheapest Flights Within K Stops](/problems/cheapest-flights-within-k-stops) (medium). A budget of stops.
