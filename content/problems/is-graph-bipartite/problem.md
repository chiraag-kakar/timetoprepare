## The problem

You are given an undirected graph with `n` nodes, numbered from 0 to n - 1. `graph[u]` is the list of all neighbours of node u.

A graph is **bipartite** if you can divide its nodes into two groups so that each connection goes from one group to the other. So no two connected nodes are in the same group. Return `true` if this is possible, otherwise `false`. The graph may consist of several separate parts.

## Examples

### Example 1

[[example 1]]

The nodes 0, 1 and 2 are all connected to each other. With two groups, two of them must be in the same group.

### Example 2

[[example 2]]

Put 0 and 2 into one group, 1 and 3 into the other.

## Limits

- 1 ≤ n ≤ 100
- no self-loops
- the graph may be disconnected

[[try-first]]

## Understand it first

Imagine you divide people into two teams, and two people who dislike each other must not be in the same team. Put the first person into the red team. All of their enemies must then be in the blue team. The enemies of these must be red again. You never have a real choice. Either it works out, or at some point somebody would have to be in both teams.

## The limit that decides

The graph may have several parts, so begin in each of them.

## Start simple: brute force

[[cost O(2ⱽ·E) | O(V)]]

Try all possible divisions into two groups. There are 2ⁿ of them.

```js
function isBipartite(graph) {
  for (let split = 0; split < 1 << graph.length; split++) {
    const side = x => (split >> x) & 1;
    if (graph.every((next, a) => next.every(b => side(a) !== side(b)))) return true;
  }
  return false;
}
```

## The best way: the key idea

[[cost O(V + E) | O(V)]]

Colour the nodes during a search. The first node gets colour 1. Each neighbour gets the **opposite** colour. If you find a neighbour that already has the same colour as the current node, it is impossible. Repeat this for each separate part of the graph.

## The solution, step by step

1. Create an array color filled with 0, which means "no colour yet".
1. For each node without a colour: give it colour 1 and put it on a stack.
1. Take a node from the stack and look at its neighbours.
1. If a neighbour has the same colour, return false.
1. If it has no colour, give it the opposite colour (-color) and put it on the stack.
1. If all nodes are finished, return true.

## The full code

```js
function isBipartite(graph) {
  const color = new Array(graph.length).fill(0); // 0 none, 1 and -1 are the teams
  for (let start = 0; start < graph.length; start++) {
    if (color[start]) continue;
    color[start] = 1;
    const stack = [start];
    while (stack.length) {
      const node = stack.pop();
      for (const next of graph[node]) {
        if (color[next] === color[node]) return false;
        if (!color[next]) {
          color[next] = -color[node];
          stack.push(next);
        }
      }
    }
  }
  return true;
}
```

```py
def isBipartite(graph):
    color = [0] * len(graph)  # 0 none, 1 and -1 are the teams
    for start in range(len(graph)):
        if color[start]:
            continue
        color[start] = 1
        stack = [start]
        while stack:
            node = stack.pop()
            for other in graph[node]:
                if color[other] == color[node]:
                    return False
                if not color[other]:
                    color[other] = -color[node]
                    stack.append(other)
    return True
```

```cpp
bool isBipartite(vector<vector<int>>& graph) {
    vector<int> color(graph.size(), 0); // 0 none, 1 and -1 are the teams
    for (int start = 0; start < (int)graph.size(); start++) {
        if (color[start]) continue;
        color[start] = 1;
        stack<int> st;
        st.push(start);
        while (!st.empty()) {
            int node = st.top();
            st.pop();
            for (int next : graph[node]) {
                if (color[next] == color[node]) return false;
                if (!color[next]) {
                    color[next] = -color[node];
                    st.push(next);
                }
            }
        }
    }
    return true;
}
```

## Walk through an example

Take a triangle: 0–1, 1–2, 2–0.
1. 0 gets colour 1. Its neighbours 1 and 2 get colour -1.
1. Take 2 from the stack. Its neighbour 1 has the colour -1, the same as 2. Return false.

## Why it works, and what it costs

Each node is processed once, and each connection is looked at twice: O(V + E) time. The colours and the stack need O(V) memory. A useful fact for interviews: a graph is bipartite exactly when it has no circle with an odd number of nodes.

## What stays true at every step

As soon as one node of a connected part has a colour, all others in it are forced. So there is nothing to try out. If a contradiction appears, no other choice would have avoided it.

## Common mistakes

- Starting only at node 0. A separate part of the graph would never be checked.
- Colouring neighbours that already have a colour a second time.

## An input that breaks a tempting shortcut

`graph = [[],[2,3],[1,3],[1,2]]`. Node 0 stands alone, and the triangle is in another part. If you only start at node 0, you see no contradiction. The right answer is **false**. Start at **every** node without a colour.

## What the interviewer asks next

- **Which nodes prove that it fails?** The circle with an odd length. Walk back from both ends of the bad edge.
- **Three colours?** No fast method is known. The problem is NP-complete.

## Remember this

Two groups means two colours. Give each neighbour the opposite colour and watch for a contradiction.

## Similar problems to practise

- [Possible Bipartition](https://leetcode.com/problems/possible-bipartition/) (medium). Build the graph from the dislike pairs first.
- [Divide Nodes Into the Maximum Number of Groups](https://leetcode.com/problems/divide-nodes-into-the-maximum-number-of-groups/) (hard). Check two-colouring, then BFS depth from each node.
- [Flower Planting With No Adjacent](https://leetcode.com/problems/flower-planting-with-no-adjacent/) (medium). Four colours and at most three neighbours: always possible.
- [Shortest Cycle in a Graph](https://leetcode.com/problems/shortest-cycle-in-a-graph/) (hard). BFS from each node, watching for a meeting.
