## The problem

You are given a table `heights` with `m` rows and `n` columns. It describes an island, and each cell contains the height of the land. The **Pacific** touches the upper and the left edge of the island. The **Atlantic** touches the lower and the right edge.

When it rains, water flows from a cell to a neighbour above, below, left or right, if the neighbour is **not higher**. From a cell at an edge, it can flow into the ocean there.

Return the coordinates `[row, column]` of all cells from which water can reach **both** oceans, in any order.

## Examples

### Example 1

[[example 1]]

From the 5 in the middle, for example, water can flow over 3, 3 and 2 up to the Pacific, and over 3 and 1 to the Atlantic.

### Example 2

[[example 2]]

The single cell touches both oceans.

## Limits

- 1 ≤ m, n ≤ 200

[[try-first]]

## Understand it first

The natural way would be to stand on each cell and follow the water down. But then you would walk the same slopes many times. It is easier to turn the question around: start at the ocean and walk **uphill**. Every cell that you can reach from the ocean by climbing is a cell from which water flows down to this ocean.

## The limit that decides

40,000 cells: one search for each would be up to 1.6 billion steps.

## Start simple: brute force

[[cost O((m·n)²) | O(m·n)]]

Start a search downhill from each cell and check whether it reaches both oceans: m · n searches with up to m · n steps each.

```js
function pacificAtlantic(heights) {
  const m = heights.length, n = heights[0].length, out = [];
  for (let r = 0; r < m; r++)
    for (let c = 0; c < n; c++) {
      const seen = new Set([r * n + c]), stack = [[r, c]];
      let pacific = false, atlantic = false;
      while (stack.length) {
        const [y, x] = stack.pop();
        if (y === 0 || x === 0) pacific = true;
        if (y === m - 1 || x === n - 1) atlantic = true;
        for (const [a, b] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]])
          if (heights[a]?.[b] <= heights[y][x] && !seen.has(a * n + b)) {
            seen.add(a * n + b);
            stack.push([a, b]);
          }
      }
      if (pacific && atlantic) out.push([r, c]);
    }
  return out;
}
```

## The best way: the key idea

[[cost O(m·n) | O(m·n)]]

Only two searches are needed. The first one starts with all cells at the Pacific and climbs. The second one starts with all cells at the Atlantic and climbs. When you climb, you may enter a neighbour if it is **equal or higher**. The answer is every cell that both searches have marked.

## The solution, step by step

1. Collect the cells of the upper and the left edge for the Pacific, and those of the lower and right edge for the Atlantic.
1. climb(starts): mark the starting cells and put them on a stack.
1. While the stack is not empty: take a cell. Mark each unmarked neighbour that is equal or higher, and put it on the stack.
1. Run it for both oceans. Return the cells with both marks.

## The full code

```js
function pacificAtlantic(heights) {
  const m = heights.length, n = heights[0].length;
  const climb = starts => {
    const seen = heights.map(row => row.map(() => false));
    for (const [r, c] of starts) seen[r][c] = true;
    const stack = [...starts];
    while (stack.length) {
      const [r, c] = stack.pop();
      for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
        if (heights[a]?.[b] >= heights[r][c] && !seen[a][b]) {
          seen[a][b] = true;
          stack.push([a, b]);
        }
    }
    return seen;
  };
  const top = [], bottom = [];
  for (let r = 0; r < m; r++) {
    top.push([r, 0]);
    bottom.push([r, n - 1]);
  }
  for (let c = 0; c < n; c++) {
    top.push([0, c]);
    bottom.push([m - 1, c]);
  }
  const pacific = climb(top), atlantic = climb(bottom), out = [];
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (pacific[r][c] && atlantic[r][c]) out.push([r, c]);
  return out;
}
```

```py
def pacificAtlantic(heights):
    m, n = len(heights), len(heights[0])

    def climb(starts):
        seen, stack = set(starts), list(starts)
        while stack:
            r, c = stack.pop()
            for a, b in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if (0 <= a < m and 0 <= b < n and (a, b) not in seen
                        and heights[a][b] >= heights[r][c]):
                    seen.add((a, b))
                    stack.append((a, b))
        return seen

    pacific = climb([(r, 0) for r in range(m)] + [(0, c) for c in range(n)])
    atlantic = climb([(r, n - 1) for r in range(m)] + [(m - 1, c) for c in range(n)])
    return [list(cell) for cell in pacific & atlantic]
```

```cpp
void climb(vector<vector<int>>& h, vector<vector<bool>>& seen, int r, int c) {
    seen[r][c] = true;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int d = 0; d < 4; d++) {
        int a = r + dr[d], b = c + dc[d];
        if (a < 0 || b < 0 || a >= (int)h.size() || b >= (int)h[0].size()) continue;
        if (!seen[a][b] && h[a][b] >= h[r][c]) climb(h, seen, a, b);
    }
}

vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
    int m = heights.size(), n = heights[0].size();
    vector<vector<bool>> pacific(m, vector<bool>(n, false)), atlantic = pacific;
    for (int r = 0; r < m; r++) {
        climb(heights, pacific, r, 0);
        climb(heights, atlantic, r, n - 1);
    }
    for (int c = 0; c < n; c++) {
        climb(heights, pacific, 0, c);
        climb(heights, atlantic, m - 1, c);
    }
    vector<vector<int>> out;
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) if (pacific[r][c] && atlantic[r][c]) out.push_back({r, c});
    return out;
}
```

## Walk through an example

Take the rows 1 2 and 4 3.
1. Pacific edge: 1, 2 and 4 are marked at once. From 2 you can climb to 3. All cells are marked.
1. Atlantic edge: 4, 3 and 2 are marked at once. The neighbour 1 is lower, so it is not marked.
1. Both marks: the cells of 2, 4 and 3.

## Why it works, and what it costs

Each search visits each cell at most once: O(m · n) time and memory.

## What stays true at every step

If you climb from the sea, each step goes to a cell that is as high or higher. Backwards, water flows along exactly this way to the sea. So the marks of one sea are exactly the cells from which it can be reached.

## Common mistakes

- Using the wrong direction in the comparison. When you walk uphill, the neighbour must be equal or higher.
- Using the same table of marks for both oceans.
- Forgetting that a corner cell can belong to both edges.

## An input that breaks a tempting shortcut

`heights = [[1,1,1],[1,1,1],[1,1,1]]`. Water also flows between cells of **equal** height. If you only climb to strictly higher ones, the middle is missing. The right answer contains all nine cells: **[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]]**.

## What the interviewer asks next

- **Only one ocean?** One search from its border.
- **How long does the water need?** Breadth first, and count the steps.

## Remember this

If many starting points have the same goal, start at the goal and go backwards.

## Similar problems to practise

- [Surrounded Regions](/problems/surrounded-regions) (medium). Start from the border.
- [Number of Enclaves](https://leetcode.com/problems/number-of-enclaves/) (medium). Remove what the border can reach.
- [01 Matrix](https://leetcode.com/problems/01-matrix/) (medium). Start from all goals at once.
- [Walls and Gates](https://leetcode.com/problems/walls-and-gates/) (medium). Start from the gates, not the rooms.
