## The problem

There are `n` servers, numbered from 0 to n - 1. The list `connections` contains cables `[a, b]` between two servers, which work in both directions. At the beginning, each server can reach every other one, directly or over other servers.

A connection is **critical** if some servers can no longer reach each other after this one cable is removed. Return all critical connections in any order.

## Examples

### Example 1

[[example 1]]

0, 1 and 2 form a circle, so each cable there can be replaced by the way around. The cable from 1 to 3 is the only way to 3.

### Example 2

[[example 2]]

There is only one cable.

## Limits

- 2 ≤ n ≤ 100,000
- n - 1 ≤ connections.length ≤ 100,000
- the network is connected

[[try-first]]

## Understand it first

When is a cable **not** critical? When there is another way around it, so when it is part of a circle. So you are looking for all connections that are in no circle. In graph theory these are called **bridges**, and the picture fits: if a bridge falls, one bank is cut off from the other.

## The limit that decides

100,000 connections: removing each one and testing would be 10 billion steps.

## Start simple: brute force

[[cost O(E·(V + E)) | O(V + E)]]

Remove each cable in turn and check with a search whether everything is still connected: O(E · (V + E)). With 100,000 cables this is impossible.

```js
function criticalConnections(n, connections) {
  return connections.filter((_, skip) => {
    const seen = new Set([0]);
    for (let size = 0; size !== seen.size; ) {
      size = seen.size;
      connections.forEach(([a, b], i) => {
        if (i === skip) return;
        if (seen.has(a)) seen.add(b);
        if (seen.has(b)) seen.add(a);
      });
    }
    return seen.size < n;
  });
}
```

## The best way: the key idea

[[cost O(V + E) | O(V + E)]]

**Tarjan's algorithm** needs a single DFS. Give each node a number in the order in which you visit it. For each node, also calculate `low`: the smallest number that can be reached from this node or anything below it, **without using the cable you came on**. Now look at a cable from a node to its child. If the child cannot reach the node or anything visited before it on another way, so low[child] > order[node], then this cable is a bridge.

## The solution, step by step

1. Create a list of neighbours. Set the clock to 0.
1. visit(node, parent): raise the clock, and set order[node] = low[node] = clock.
1. For each neighbour except the parent: if it has no number yet, visit it.
1. If it was new and low[neighbour] > order[node], add the cable to the result.
1. Then set low[node] to the smaller of low[node] and low[neighbour].
1. Begin with visit(0, -1).

## The full code

```js
function criticalConnections(n, connections) {
  const near = Array.from({ length: n }, () => []);
  for (const [a, b] of connections) {
    near[a].push(b);
    near[b].push(a);
  }
  const order = new Array(n).fill(0), low = new Array(n).fill(0), out = [];
  let clock = 0;
  const visit = (node, parent) => {
    order[node] = low[node] = ++clock;
    for (const next of near[node]) {
      if (next === parent) continue;
      if (!order[next]) {
        visit(next, node);
        if (low[next] > order[node]) out.push([node, next]); // no way around
      }
      low[node] = Math.min(low[node], low[next]);
    }
  };
  visit(0, -1);
  return out;
}
```

```py
def criticalConnections(n, connections):
    near = [[] for _ in range(n)]
    for a, b in connections:
        near[a].append(b)
        near[b].append(a)
    order, low, out = [0] * n, [0] * n, []
    clock = 0

    def visit(node, parent):
        nonlocal clock
        clock += 1
        order[node] = low[node] = clock
        for other in near[node]:
            if other == parent:
                continue
            if not order[other]:
                visit(other, node)
                if low[other] > order[node]:
                    out.append([node, other])  # no way around
            low[node] = min(low[node], low[other])

    visit(0, -1)
    return out
```

```cpp
void visit(vector<vector<int>>& near, vector<int>& order, vector<int>& low, int& clock,
           int node, int parent, vector<vector<int>>& out) {
    order[node] = low[node] = ++clock;
    for (int next : near[node]) {
        if (next == parent) continue;
        if (!order[next]) {
            visit(near, order, low, clock, next, node, out);
            if (low[next] > order[node]) out.push_back({node, next}); // no way around
        }
        low[node] = min(low[node], low[next]);
    }
}

vector<vector<int>> criticalConnections(int n, vector<vector<int>>& connections) {
    vector<vector<int>> near(n), out;
    for (auto& c : connections) {
        near[c[0]].push_back(c[1]);
        near[c[1]].push_back(c[0]);
    }
    vector<int> order(n, 0), low(n, 0);
    int clock = 0;
    visit(near, order, low, clock, 0, -1, out);
    return out;
}
```

## Walk through an example

Take the cables 0–1, 1–2, 2–0, 1–3.
1. 0 gets 1, 1 gets 2, 2 gets 3.
1. From 2 you see 0, which has the number 1. So low[2] = 1.
1. Back at 1: low[2] = 1 is not larger than order[1] = 2, so 1–2 is no bridge. low[1] = 1.
1. 3 gets 4 and has no other way. low[3] = 4 > 2, so 1–3 is a bridge.

## Why it works, and what it costs

One DFS over all nodes and cables: O(V + E) time and memory. With up to 100,000 servers, the recursion can become very deep. In some languages you have to raise the limit or use your own stack.

## What stays true at every step

`low[v]` is the smallest number that can be reached from the subtree of v with **one** link back at most. If `low[child] > number[me]`, nothing below the child gets back to me or above, except through this link. So it is critical.

## Common mistakes

- Going back over the cable to the parent. Then each node would seem to have a way back, and you would find no bridges.
- Using >= in the comparison. This is the test for critical **nodes**, not for connections.

## An input that breaks a tempting shortcut

A ring of three nodes: no link is critical. Whoever does not leave out the link to the parent finds a way back everywhere, and also reports nothing for a simple line 0 - 1 - 2, although **both** links are critical there. Always test with a line and a ring.

## What the interviewer asks next

- **The servers whose failure cuts the network?** Articulation points. Nearly the same code, with a special rule for the root.
- **How do you avoid recursion 100,000 deep?** Keep your own stack with the position in each list of neighbours.

## Remember this

A connection is critical if the part below it has no other way back up.

## Similar problems to practise

- [Redundant Connection](/problems/redundant-connection) (medium). The opposite: a link you can remove.
- [Number of Connected Components in an Undirected Graph](/problems/number-of-connected-components-in-an-undirected-graph) (medium). Counts the parts after a split.
- [Minimum Number of Days to Disconnect Island](https://leetcode.com/problems/minimum-number-of-days-to-disconnect-island/) (hard). Critical cells instead of links.
- [Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree](https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/) (hard). Critical for the cheapest tree.
