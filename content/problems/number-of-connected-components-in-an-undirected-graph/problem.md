## The problem

You have a graph with `n` nodes, numbered from 0 to n - 1. You are given an array `edges`. Each entry `[a, b]` is a connection between the nodes a and b, and it works in both directions.

Return the number of **connected components**. A component is a group of nodes in which you can get from each node to every other one, and which has no connection to nodes outside the group.

## Examples

### Example 1

[[example 1]]

The nodes 0, 1 and 2 are connected, and so are 3 and 4. These are two groups.

### Example 2

[[example 2]]

All five nodes form one chain.

## Limits

- 1 ≤ n ≤ 2000
- 1 ≤ edges.length ≤ 5000
- no repeated edges

[[try-first]]

## Understand it first

Imagine n people who do not know each other: n groups with one person each. Now two people at a time shake hands. If they come from **different** groups, the two groups become one, and the number of groups falls by one. If they already belong to the same group, nothing changes. So you only need a quick way to find out who belongs to which group.

## The limit that decides

No repeated edges, but union-find would not mind them.

## Start simple: brute force

[[cost O(V·E) | O(V)]]

Give each node its own number, and copy the smaller number along the connections until nothing changes. Up to n rounds over all the edges: O(V · E).

```js
function countComponents(n, edges) {
  const label = Array.from({ length: n }, (_, i) => i);
  for (let changed = true; changed; ) {
    changed = false;
    for (const [a, b] of edges)
      if (label[a] !== label[b]) {
        label[a] = label[b] = Math.min(label[a], label[b]);
        changed = true;
      }
  }
  return new Set(label).size;
}
```

## A better way

[[cost O(V + E) | O(V + E)]]

Build a list of neighbours. Start a search at each unvisited node, which marks its entire group. The number of searches is the answer: O(V + E). This is completely fine if you know all connections from the beginning.

```js
function countComponents(n, edges) {
  const near = Array.from({ length: n }, () => []), seen = new Set();
  for (const [a, b] of edges) {
    near[a].push(b);
    near[b].push(a);
  }
  let groups = 0;
  for (let start = 0; start < n; start++) {
    if (seen.has(start)) continue;
    groups++;
    seen.add(start);
    const stack = [start];
    while (stack.length) for (const x of near[stack.pop()]) if (!seen.has(x)) {
      seen.add(x);
      stack.push(x);
    }
  }
  return groups;
}
```

## The best way: the key idea

[[cost O(V + E·α(V)) | O(V)]]

**Union-find.** Each group has a representative, its root. Each node stores a parent, and if you follow the parents, you come to the root. For each edge, find both roots. If they differ, set one as the parent of the other and lower the counter. While you search for a root, connect all nodes on the way directly to it. This is called path compression, and it makes later searches very short.

## The solution, step by step

1. Set parent[i] = i for each node, and groups = n.
1. find(x): if parent[x] is x, return x. Otherwise set parent[x] = find(parent[x]) and return it.
1. For each edge, find the roots of both ends.
1. If they differ, set parent of one root to the other root, and lower groups.
1. Return groups.

## The full code

```js
function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = x => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  let groups = n;
  for (const [a, b] of edges) {
    const x = find(a), y = find(b);
    if (x === y) continue;
    parent[x] = y;
    groups--;
  }
  return groups;
}
```

```py
def countComponents(n, edges):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    groups = n
    for a, b in edges:
        x, y = find(a), find(b)
        if x != y:
            parent[x] = y
            groups -= 1
    return groups
```

```cpp
int findRoot(vector<int>& parent, int x) {
    return parent[x] == x ? x : parent[x] = findRoot(parent, parent[x]);
}

int countComponents(int n, vector<vector<int>>& edges) {
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    int groups = n;
    for (auto& e : edges) {
        int x = findRoot(parent, e[0]), y = findRoot(parent, e[1]);
        if (x == y) continue;
        parent[x] = y;
        groups--;
    }
    return groups;
}
```

## Walk through an example

Take n = 5 and the edges [0, 1], [1, 2], [3, 4].
1. Start: 5 groups.
1. [0, 1]: different roots, join them. 4 groups.
1. [1, 2]: different, join them. 3 groups.
1. [3, 4]: different, join them. 2 groups.

## Why it works, and what it costs

With path compression, each search takes almost constant time on average, so the total is practically O(V + E). The parents need O(V) memory. The big advantage over the search: new connections can be added at any time, and you know the new number immediately.

## What stays true at every step

The number of groups is always n minus the number of links that really connected something. A link inside a group changes nothing. So the order of the links does not matter.

## Common mistakes

- Lowering the counter for each edge, also when both ends already belong together.
- Connecting the nodes themselves and not their roots.

## An input that breaks a tempting shortcut

`n = 3`, `edges = [[0,1],[1,2],[2,0]]`. n minus the number of links gives 0. But the third link closes a circle and connects nothing. The right answer is **1**.

## What the interviewer asks next

- **Edges are added later?** Lower the counter by one each time two groups join.
- **Edges are removed?** Work backwards, if all changes are known in advance.

## Remember this

Union-find answers one question very quickly: "Do these two belong together?"

## Similar problems to practise

- [Number of Provinces](https://leetcode.com/problems/number-of-provinces/) (medium). The links come as a matrix.
- [Graph Valid Tree](/problems/graph-valid-tree) (medium). One group and no loop.
- [Number of Operations to Make Network Connected](https://leetcode.com/problems/number-of-operations-to-make-network-connected/) (medium). Groups minus one, if there are enough cables.
- [Number of Islands](/problems/number-of-islands) (medium). Groups on a grid.
