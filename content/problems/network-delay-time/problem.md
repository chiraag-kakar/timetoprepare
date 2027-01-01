## The problem

A network has `n` nodes, numbered from 1 to n. You are given a list `times`. Each entry `[u, v, w]` is a connection **from u to v**, only in this direction, on which a signal needs the time w.

You send a signal from node `k`. It spreads along all connections at the same time. Return the time at which **all** nodes have received the signal. If at least one node never receives it, return `-1`.

## Examples

### Example 1

[[example 1]]

The signal starts at node 2. The nodes 1 and 3 receive it after 1, and node 4 after 2.

### Example 2

[[example 2]]

The only connection goes from 1 to 2. From node 2 you cannot reach node 1.

## Limits

- 1 ≤ n ≤ 100
- 1 ≤ times.length ≤ 6000
- 0 ≤ w ≤ 100

[[try-first]]

## Understand it first

The signal reaches each node first on the **shortest way** to it. So you need the shortest time from k to each node, and the largest of these times is the answer: that is when the last node receives the signal. The question is how you find all shortest ways without trying all of them.

## The limit that decides

No negative times, so Dijkstra is allowed.

## Start simple: brute force

[[cost O(V·E) | O(V)]]

**Bellman-Ford**: begin with 0 for k and infinity for all others. Go through all connections n - 1 times, and improve a time whenever a connection offers a shorter way: O(V · E). It is slower, but it also works with negative times.

```js
function networkDelayTime(times, n, k) {
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  for (let round = 1; round < n; round++)
    for (const [a, b, t] of times) dist[b] = Math.min(dist[b], dist[a] + t);
  const last = Math.max(...dist.slice(1));
  return last === Infinity ? -1 : last;
}
```

```py
def networkDelayTime(times, n, k):
    far = float("inf")
    dist = [far] * (n + 1)
    dist[k] = 0
    for _ in range(n - 1):
        for a, b, w in times:
            dist[b] = min(dist[b], dist[a] + w)
    longest = max(dist[1:])
    return -1 if longest == far else longest
```

```cpp
int networkDelayTime(vector<vector<int>>& times, int n, int k) {
    const int FAR = 1e9;
    vector<int> dist(n + 1, FAR);
    dist[k] = 0;
    for (int round = 1; round < n; round++)
        for (auto& t : times) dist[t[1]] = min(dist[t[1]], dist[t[0]] + t[2]);
    int longest = *max_element(dist.begin() + 1, dist.end());
    return longest >= FAR ? -1 : longest;
}
```

## A better way

[[cost O(V²) | O(V²)]]

**Dijkstra** without a heap: among all unfinished nodes, look for the one with the smallest time, make it final, and improve its neighbours. The search costs O(V) for each node: O(V²). This is good if there are very many connections.

```js
function networkDelayTime(times, n, k) {
  const next = Array.from({ length: n + 1 }, () => []);
  for (const [a, b, t] of times) next[a].push([b, t]);
  const dist = new Array(n + 1).fill(Infinity), done = new Set();
  dist[k] = 0;
  while (done.size < n) {
    let node = 0;
    for (let x = 1; x <= n; x++) if (!done.has(x) && dist[x] < dist[node]) node = x;
    if (!node) return -1; // the rest cannot be reached
    done.add(node);
    for (const [b, t] of next[node]) dist[b] = Math.min(dist[b], dist[node] + t);
  }
  return Math.max(...dist.slice(1));
}
```

```py
def networkDelayTime(times, n, k):
    far = float("inf")
    links = [[] for _ in range(n + 1)]
    for a, b, w in times:
        links[a].append((b, w))
    dist, done = [far] * (n + 1), [False] * (n + 1)
    dist[k] = 0
    for _ in range(n):
        node = min((x for x in range(1, n + 1) if not done[x]), key=lambda x: dist[x])
        if dist[node] == far:
            return -1
        done[node] = True
        for other, w in links[node]:
            dist[other] = min(dist[other], dist[node] + w)
    return max(dist[1:])
```

```cpp
int networkDelayTime(vector<vector<int>>& times, int n, int k) {
    const int FAR = 1e9;
    vector<vector<pair<int, int>>> links(n + 1);
    for (auto& t : times) links[t[0]].push_back({t[1], t[2]});
    vector<int> dist(n + 1, FAR);
    vector<bool> done(n + 1, false);
    dist[k] = 0;
    for (int round = 0; round < n; round++) {
        int node = 0; // dist[0] stays FAR
        for (int x = 1; x <= n; x++) if (!done[x] && dist[x] < dist[node]) node = x;
        if (node == 0) return -1;
        done[node] = true;
        for (auto [other, w] : links[node]) dist[other] = min(dist[other], dist[node] + w);
    }
    return *max_element(dist.begin() + 1, dist.end());
}
```

## The best way: the key idea

[[cost O(E log E) | O(V + E)]]

Dijkstra with a **min heap**. The heap always gives you the arrival with the smallest time. Why is this time final? Every other way to this node would have to go over a node that the signal reaches later, and since no time is negative, it could not be faster. So each node needs to be processed only once, the first time it comes out of the heap.

## The solution, step by step

1. Create a list of outgoing connections for each node.
1. Put (0, k) into the heap.
1. Take the smallest entry (time, node). If the node is already done, skip it.
1. Mark it as done and remember its time as `last`.
1. For each connection to a node that is not done, put (time + w, node) into the heap.
1. If all n nodes are done, return last. Otherwise return -1.

## The full code

```js
function networkDelayTime(times, n, k) {
  const next = Array.from({ length: n + 1 }, () => []);
  for (const [a, b, t] of times) next[a].push([b, t]);
  const done = new Set();
  const heap = new Heap((x, y) => x[0] - y[0]);
  heap.push([0, k]);
  let last = 0;
  while (heap.size) {
    const [time, node] = heap.pop();
    if (done.has(node)) continue; // an older, slower entry
    done.add(node);
    last = time;
    for (const [b, t] of next[node]) if (!done.has(b)) heap.push([time + t, b]);
  }
  return done.size === n ? last : -1;
}
```

```py
import heapq
from collections import defaultdict

def networkDelayTime(times, n, k):
    following = defaultdict(list)
    for a, b, t in times:
        following[a].append((b, t))
    done = set()
    heap = [(0, k)]
    last = 0
    while heap:
        time, node = heapq.heappop(heap)
        if node in done:
            continue  # an older, slower entry
        done.add(node)
        last = time
        for b, t in following[node]:
            if b not in done:
                heapq.heappush(heap, (time + t, b))
    return last if len(done) == n else -1
```

```cpp
int networkDelayTime(vector<vector<int>>& times, int n, int k) {
    vector<vector<pair<int, int>>> next(n + 1);
    for (auto& e : times) next[e[0]].push_back({e[1], e[2]});
    vector<bool> done(n + 1, false);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap; // time, node
    heap.push({0, k});
    int last = 0, reached = 0;
    while (!heap.empty()) {
        auto [time, node] = heap.top();
        heap.pop();
        if (done[node]) continue; // an older, slower entry
        done[node] = true;
        reached++;
        last = time;
        for (auto [b, t] : next[node]) if (!done[b]) heap.push({time + t, b});
    }
    return reached == n ? last : -1;
}
```

## Walk through an example

Take the connections 1→2 (4), 1→3 (1), 3→2 (2), with k = 1 and n = 3.
1. Take (0, 1). Put in (4, 2) and (1, 3).
1. Take (1, 3). Put in (1 + 2, 2) = (3, 2).
1. Take (3, 2): node 2 is done with the time 3. All are done, last = 3.
1. The old entry (4, 2) is not needed any more. The answer is 3, not 4.

## Why it works, and what it costs

Each connection puts at most one entry into the heap: O(E log E) time. The lists and the heap need O(V + E) memory.

## What stays true at every step

The node with the smallest distance in the heap is final: any other way to it would first have to go through a node that is at least as far away. This holds only because no time is negative.

## Common mistakes

- Marking a node as done when it is put into the heap, and not when it is taken out. A shorter way may still come.
- Using Dijkstra with negative times. The most important assumption would then be wrong.
- Returning the sum of the times and not the largest one.

## An input that breaks a tempting shortcut

`times = [[1,3,9],[1,2,1],[2,3,1]]`, `n = 3`, `k = 1`. The direct link to 3 costs 9, the detour 2. If you mark a node as finished when you **enter** it into the heap and not when you take it out, the 9 stays. The right answer is **2**. If somebody is not reached, return -1.

## What the interviewer asks next

- **The way to one node?** Stop when it leaves the heap, and store predecessors.
- **Connections change all the time?** Routers send changes and calculate again. Look up OSPF.

## Remember this

Shortest way without negative weights: always continue from the node that is nearest.

## Similar problems to practise

- [Path With Minimum Effort](https://leetcode.com/problems/path-with-minimum-effort/) (medium). The cost of a path is its largest step, not the sum.
- [Swim in Rising Water](https://leetcode.com/problems/swim-in-rising-water/) (hard). The largest cell on the path.
- [Path with Maximum Probability](https://leetcode.com/problems/path-with-maximum-probability/) (medium). Multiply, and use a max heap.
- [Number of Ways to Arrive at Destination](https://leetcode.com/problems/number-of-ways-to-arrive-at-destination/) (medium). Count the paths while relaxing.
- [Find the City With the Smallest Number of Neighbors at a Threshold Distance](/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance) (medium). Every pair of nodes: Floyd-Warshall.
- [Shortest Path in a Grid with Obstacles Elimination](/problems/shortest-path-in-a-grid-with-obstacles-elimination) (hard). Add "removals left" to the state; BFS is enough.
