## The problem

You have `n` nodes, numbered from 0 to n - 1, and a list `edges` of connections `[a, b]` without direction. Return `true` if these connections form a **valid tree**.

A tree is a graph with two properties: it is **connected**, so you can get from each node to every other one, and it contains **no circle**.

## Examples

### Example 1

[[example 1]]

Everything is connected, and there is no circle.

### Example 2

[[example 2]]

The nodes 1, 2 and 3 form a circle.

## Limits

- 1 ≤ n ≤ 2000
- 0 ≤ edges.length ≤ 5000

[[try-first]]

## Understand it first

How many connections does a tree need? The first node needs none. Each further node must be attached with exactly one connection. So a tree with n nodes has exactly **n - 1** connections. With fewer, something is not connected. With more, there must be a circle. This simple count already answers half of the question.

## The limit that decides

A tree with n nodes has exactly n - 1 edges. Check this first.

## Start simple: brute force

[[cost O(V·E) | O(V)]]

Take away each connection in turn and check whether the graph falls apart. In a tree, this happens for each of them. This is a complete search for each connection: O(V · E).

```js
function validTree(n, edges) {
  const reached = links => {
    const seen = new Set([0]);
    for (let size = 0; size !== seen.size; ) {
      size = seen.size;
      for (const [a, b] of links) {
        if (seen.has(a)) seen.add(b);
        if (seen.has(b)) seen.add(a);
      }
    }
    return seen.size;
  };
  return reached(edges) === n && edges.every((_, i) => reached(edges.filter((_, j) => j !== i)) < n);
}
```

## A better way

[[cost O(V + E) | O(V + E)]]

If there are not exactly n - 1 connections, return false. Otherwise start a search at node 0 and count the nodes you reach. If you reach all n, it is a tree.

```js
function validTree(n, edges) {
  if (edges.length !== n - 1) return false;
  const near = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    near[a].push(b);
    near[b].push(a);
  }
  const seen = new Set([0]);
  for (const node of seen) for (const x of near[node]) seen.add(x); // a Set also visits new items
  return seen.size === n;
}
```

## The best way: the key idea

[[cost O(V + E·α(V)) | O(V)]]

Check the number of connections first. Then use union-find: for each connection, find the groups of both ends. If they already belong to the same group, there is another way between them, so this connection **closes a circle**. Return false. If there is no circle and n - 1 connections, everything must be connected, so you do not need to check it separately.

## The solution, step by step

1. If the number of edges is not n - 1, return false.
1. Set parent[i] = i for each node.
1. For each edge, find both roots. If they are equal, return false. Otherwise join them.
1. Return true.

## The full code

```js
function validTree(n, edges) {
  if (edges.length !== n - 1) return false;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = x => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const [a, b] of edges) {
    const x = find(a), y = find(b);
    if (x === y) return false; // this link closes a loop
    parent[x] = y;
  }
  return true;
}
```

```py
def validTree(n, edges):
    if len(edges) != n - 1:
        return False
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in edges:
        x, y = find(a), find(b)
        if x == y:
            return False  # this link closes a loop
        parent[x] = y
    return True
```

```cpp
int findRoot(vector<int>& parent, int x) {
    return parent[x] == x ? x : parent[x] = findRoot(parent, parent[x]);
}

bool validTree(int n, vector<vector<int>>& edges) {
    if ((int)edges.size() != n - 1) return false;
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    for (auto& e : edges) {
        int x = findRoot(parent, e[0]), y = findRoot(parent, e[1]);
        if (x == y) return false; // this link closes a loop
        parent[x] = y;
    }
    return true;
}
```

## Walk through an example

Take n = 4 and the edges [0, 1], [1, 2], [2, 0].
1. There are 3 = n - 1 edges, so the count is fine.
1. [0, 1]: join. [1, 2]: join.
1. [2, 0]: both already have the same root. A circle. Return false. Node 3 is indeed not connected.

## Why it works, and what it costs

Each edge needs two very quick searches for the root: practically O(V + E) time, O(V) memory.

## What stays true at every step

A tree with n nodes has exactly n - 1 links and no circle. With n - 1 links, each one has to connect two groups, otherwise a node remains alone. So one of the two checks plus the number is enough.

## Common mistakes

- Checking only the number. The walk-through shows that n - 1 connections with a circle are possible.
- Checking only for circles. Two separate pieces have no circle, but they are not a tree.

## An input that breaks a tempting shortcut

`n = 4`, `edges = [[0,1],[1,2],[2,0]]`. There are 3 links, so n - 1, but they form a triangle, and node 3 stands alone. The number alone says yes. The right answer is **false**.

## What the interviewer asks next

- **Why are two checks enough?** n - 1 edges and no circle already mean that all is connected.
- **Which edge is too many?** The first that connects two nodes of the same group.

## Remember this

A tree has n - 1 connections and no circle. Then it is automatically connected.

## Similar problems to practise

- [Redundant Connection](/problems/redundant-connection) (medium). Which link creates the loop?
- [Number of Connected Components in an Undirected Graph](/problems/number-of-connected-components-in-an-undirected-graph) (medium). Only count groups.
- [Minimum Height Trees](https://leetcode.com/problems/minimum-height-trees/) (medium). It is a tree; find its centre.
- [Validate Binary Tree Nodes](https://leetcode.com/problems/validate-binary-tree-nodes/) (medium). The same check with left and right children.
