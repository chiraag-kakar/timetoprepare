---
title: "Dijkstra: cheapest route"
function: "dijkstra"
---

`edges[a]` holds pairs [neighbour, cost]. Costs must not be negative. Unreachable nodes get -1.

```js
function dijkstra(edges, start) {
  const dist = new Array(edges.length).fill(-1);
  const heap = new Heap((a, b) => a[0] - b[0]);
  heap.push([0, start]);
  while (heap.size) {
    const [d, node] = heap.pop();
    if (dist[node] !== -1) continue; // already final
    dist[node] = d;
    for (const [next, cost] of edges[node]) if (dist[next] === -1) heap.push([d + cost, next]);
  }
  return dist;
}
```

```py
import heapq

def dijkstra(edges, start):
    dist = [-1] * len(edges)
    heap = [(0, start)]
    while heap:
        d, node = heapq.heappop(heap)
        if dist[node] != -1:
            continue  # already final
        dist[node] = d
        for other, cost in edges[node]:
            if dist[other] == -1:
                heapq.heappush(heap, (d + cost, other))
    return dist
```

```cpp
vector<int> dijkstra(vector<vector<vector<int>>>& edges, int start) {
    vector<int> dist(edges.size(), -1);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap; // cost, node
    heap.push({0, start});
    while (!heap.empty()) {
        auto [d, node] = heap.top();
        heap.pop();
        if (dist[node] != -1) continue; // already final
        dist[node] = d;
        for (auto& e : edges[node]) if (dist[e[0]] == -1) heap.push({d + e[1], e[0]});
    }
    return dist;
}
```
