## The problem

There was a tree with n nodes, named 1 to n: everything was connected and there was no circle. Then one extra edge was added.

You get the list of all n edges. Return an edge that can be removed so that the rest is a tree again. If there are several, return the one that comes last in the list.

## Examples

### Example 1

[[example 1]]

1, 2 and 3 form a triangle. Each edge could go. The last one is `[2, 3]`.

### Example 2

[[example 2]]

The circle is 1, 2, 3, 4. Its last edge in the list is `[1, 4]`. The edge `[1, 5]` is needed.

## Limits

- 3 ≤ n ≤ 1,000, and there are n edges
- If several answers fit, return the last one in the list

[[try-first]]

## Understand it first

Add the edges one by one and watch the groups of friends. An edge between two groups joins them. An edge **inside** a group is useless: the two could already reach each other. It closes the circle.

## The limit that decides

Exactly n edges on n nodes: so there is exactly one circle.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Try to leave out each edge, starting from the back, and check whether all nodes are still connected.

```js
function findRedundantConnection(edges) {
  const n = edges.length;
  for (let skip = n - 1; skip >= 0; skip--) {
    const seen = new Set([1]);
    for (let size = 0; size !== seen.size; ) {
      size = seen.size;
      edges.forEach(([a, b], i) => {
        if (i !== skip && (seen.has(a) || seen.has(b))) seen.add(a).add(b);
      });
    }
    if (seen.size === n) return edges[skip];
  }
}
```

```py
def findRedundantConnection(edges):
    n = len(edges)
    for skip in range(n - 1, -1, -1):
        seen, size = {1}, 0
        while size != len(seen):
            size = len(seen)
            for i, (a, b) in enumerate(edges):
                if i != skip and (a in seen or b in seen):
                    seen |= {a, b}
        if len(seen) == n:
            return edges[skip]
```

## The best way: the key idea

[[cost O(n · α(n)) | O(n)]]

Union-find answers “are these two in the same group?” almost at once. Go through the list. The first edge whose ends are already in the same group is the answer. It is also the last edge of the circle in the list, because all the others came before.

## The solution, step by step

1. Each node begins as its own boss.
1. For each edge, find the bosses of both ends.
1. Same boss: return this edge.
1. Otherwise, one boss gets the other as its boss.

## The full code

```js
function findRedundantConnection(edges) {
  const boss = Array.from({ length: edges.length + 1 }, (_, i) => i);
  const find = x => {
    while (boss[x] !== x) x = boss[x] = boss[boss[x]];
    return x;
  };
  for (const [a, b] of edges) {
    const x = find(a), y = find(b);
    if (x === y) return [a, b];
    boss[x] = y;
  }
}
```

```py
def findRedundantConnection(edges):
    boss = list(range(len(edges) + 1))

    def find(x):
        while boss[x] != x:
            boss[x] = boss[boss[x]]
            x = boss[x]
        return x

    for a, b in edges:
        x, y = find(a), find(b)
        if x == y:
            return [a, b]
        boss[x] = y
```

```cpp
vector<int> findRedundantConnection(vector<vector<int>>& edges) {
    vector<int> boss(edges.size() + 1);
    iota(boss.begin(), boss.end(), 0);
    auto find = [&](int x) {
        while (boss[x] != x) x = boss[x] = boss[boss[x]];
        return x;
    };
    for (auto& e : edges) {
        int x = find(e[0]), y = find(e[1]);
        if (x == y) return e;
        boss[x] = y;
    }
    return {};
}
```

## Walk through an example

Take `[[1,2],[2,3],[3,4],[1,4],[1,5]]`.
1. 1-2, 2-3 and 3-4 join everything up to 4.
1. 1-4: both have the same boss. Return `[1, 4]`.

## Why it works, and what it costs

Each edge needs two searches. With shortened ways, each takes almost constant time (α grows so slowly that it stays below 5).

## What stays true at every step

Before each edge, two nodes have the same boss exactly if the edges so far connect them.

## Common mistakes

- Joining `a` and `b` in place of their bosses. This tears groups apart.
- An array with n places. The names go from 1 to n, so you need n + 1.
- Looking for the circle first and then for its last edge. It works, but needs more code.

## An input that breaks a tempting shortcut

`[[1,2],[2,3],[3,4],[1,4],[1,5]]`. “Return the last edge of the list” gives `[1, 5]`. But then 5 is alone. The right answer is **[1, 4]**.

## What the interviewer asks next

- **The edges have a direction?** Then a node may also have two parents. You must look at both cases (problem 685).
- **Edges also disappear over time?** Union-find cannot split groups. Work backwards in time, or use another structure.

## Remember this

Edge inside a group: circle.

## Similar problems to practise

- [Number of Connected Components](/problems/number-of-connected-components-in-an-undirected-graph) (medium). Count the groups.
- [Graph Valid Tree](/problems/graph-valid-tree) (medium). No circle, and everything connected.
- [Redundant Connection II](https://leetcode.com/problems/redundant-connection-ii/) (hard). The edges have a direction.
