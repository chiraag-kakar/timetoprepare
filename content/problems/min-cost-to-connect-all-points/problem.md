## The problem

You are given an array `points`. Each entry `[x, y]` is a point in the plane, and all points are different.

You can connect any two points. The connection costs the **Manhattan distance**, which is the distance you walk in a city with streets at right angles: `|x1 - x2| + |y1 - y2|`.

Connect the points so that there is a way from each point to every other one, directly or over other points. Return the smallest possible total cost.

## Examples

### Example 1

[[example 1]]

Four connections with the costs 4, 3, 4 and 9 connect all five points.

### Example 2

[[example 2]]

The cheapest two connections cost 12 and 6, together 18.

## Limits

- 1 ≤ points.length ≤ 1000
- all points are different

[[try-first]]

## Understand it first

Imagine houses that need electricity. A house does not have to be connected directly to every other one, it only has to be somewhere in the network. The cheapest network never contains a circle, because you could remove one cable from the circle. This is called a **minimum spanning tree**. It has exactly n - 1 connections.

## The limit that decides

1,000 points give 500,000 possible edges. So Prim without a heap is ideal.

## Start simple: brute force

[[cost O(n³) | O(n)]]

Start with one point. In each step, compare all points inside the network with all points outside, and take the shortest connection. Each step costs O(n²), so the total is O(n³).

```js
function minCostConnectPoints(points) {
  const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  const inside = [points[0]], outside = points.slice(1);
  let total = 0;
  while (outside.length) {
    let best = Infinity, pick = 0;
    for (const a of inside)
      outside.forEach((b, i) => {
        if (dist(a, b) < best) [best, pick] = [dist(a, b), i];
      });
    total += best;
    inside.push(...outside.splice(pick, 1));
  }
  return total;
}
```

## A better way

[[cost O(n² log n) | O(n²)]]

**Kruskal**: write down all possible connections and sort them by cost. Take them one by one, but skip each connection whose ends are already in the same group (union-find). With n points there are about n² / 2 connections, and sorting them takes O(n² log n) time and O(n²) memory.

```js
function minCostConnectPoints(points) {
  const links = [];
  points.forEach((a, i) => points.slice(0, i).forEach((b, j) =>
    links.push([Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), i, j])));
  links.sort((a, b) => a[0] - b[0]);
  const parent = points.map((_, i) => i);
  const find = x => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  let total = 0;
  for (const [cost, i, j] of links)
    if (find(i) !== find(j)) {
      parent[find(i)] = find(j);
      total += cost;
    }
  return total;
}
```

## The best way: the key idea

[[cost O(n²) | O(n)]]

**Prim**: let one network grow, but do not compare everything again in each step. For each point outside, remember only the cost of its **cheapest connection to the network** in `link`. Take the point with the smallest link into the network. Then only the new point can offer better connections, so compare each outside point once with it.

## The solution, step by step

1. Set link to infinity for all points, and link[0] = 0.
1. Repeat n times: choose the point outside the network with the smallest link.
1. Put it into the network and add its link to the total.
1. For each point still outside, calculate the distance to the new point, and lower link if it is smaller.
1. Return the total.

## The full code

```js
function minCostConnectPoints(points) {
  const n = points.length;
  const link = new Array(n).fill(Infinity); // cheapest link into the group
  const inside = new Array(n).fill(false);
  link[0] = 0;
  let total = 0;
  for (let step = 0; step < n; step++) {
    let pick = -1;
    for (let i = 0; i < n; i++)
      if (!inside[i] && (pick < 0 || link[i] < link[pick])) pick = i;
    inside[pick] = true;
    total += link[pick];
    for (let i = 0; i < n; i++) {
      const d = Math.abs(points[i][0] - points[pick][0]) + Math.abs(points[i][1] - points[pick][1]);
      if (!inside[i]) link[i] = Math.min(link[i], d);
    }
  }
  return total;
}
```

```py
def minCostConnectPoints(points):
    link = {i: float('inf') for i in range(len(points))}  # cheapest link into the group
    link[0] = 0
    total = 0
    while link:
        pick = min(link, key=link.get)
        total += link.pop(pick)
        x, y = points[pick]
        for i in link:
            link[i] = min(link[i], abs(points[i][0] - x) + abs(points[i][1] - y))
    return total
```

```cpp
int minCostConnectPoints(vector<vector<int>>& points) {
    int n = points.size(), total = 0;
    vector<int> link(n, INT_MAX); // cheapest link into the group
    vector<bool> inside(n, false);
    link[0] = 0;
    for (int step = 0; step < n; step++) {
        int pick = -1;
        for (int i = 0; i < n; i++)
            if (!inside[i] && (pick < 0 || link[i] < link[pick])) pick = i;
        inside[pick] = true;
        total += link[pick];
        for (int i = 0; i < n; i++)
            if (!inside[i])
                link[i] = min(link[i], abs(points[i][0] - points[pick][0]) + abs(points[i][1] - points[pick][1]));
    }
    return total;
}
```

## Walk through an example

Take the points A (0, 0), B (2, 2), C (5, 2).
1. Take A with the cost 0. Links: B = 4, C = 7.
1. Take B with the cost 4. The distance from C to B is 3, so the link of C falls to 3.
1. Take C with the cost 3. The total is 7.

## Why it works, and what it costs

There are n steps with two passes over the points: O(n²) time and only O(n) memory. This is the best choice here, because every pair of points is a possible connection.

## What stays true at every step

The points are divided into "connected" and "outside". The cheapest link between the two groups is certainly part of a best solution: if you left it out, you would need another one across the same border, and it is not cheaper.

## Common mistakes

- Adding the distance from the starting point, as in Dijkstra. Here only the length of the **single connection** counts.
- Creating all pairs for a million points. Kruskal is good when there are few connections.

## An input that breaks a tempting shortcut

`points = [[0,0],[2,0],[-3,0],[2,9]]`. If you always go from the **last** point to its nearest one, a single way is created, here with the cost 21. The right answer is **14**, because a link may begin at any connected point.

## What the interviewer asks next

- **Many points and few edges?** Kruskal with union-find.
- **For a million points?** Only near neighbours can matter. Use a Delaunay triangulation.

## Remember this

Connect everything as cheaply as possible: always add the nearest point that is still outside.

## Similar problems to practise

- [Connecting Cities With Minimum Cost](https://leetcode.com/problems/connecting-cities-with-minimum-cost/) (medium). Links are given as a list, so use Kruskal.
- [Optimize Water Distribution in a Village](https://leetcode.com/problems/optimize-water-distribution-in-a-village/) (hard). Add a fake node that stands for "dig a well here".
- [Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree](https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/) (hard). Rebuild with and without each edge.
- [Number of Operations to Make Network Connected](https://leetcode.com/problems/number-of-operations-to-make-network-connected/) (medium). Only count groups and spare cables.
