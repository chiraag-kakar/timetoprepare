---
title: "BFS by level: fewest steps"
function: "fewestSteps"
---

Each round of the outer loop is one step. Mark nodes when you add them. For several sources, start with all of them.

```js
function fewestSteps(graph, start, goal) {
  const seen = new Set([start]);
  let level = [start];
  for (let steps = 0; level.length; steps++) {
    const next = [];
    for (const node of level) {
      if (node === goal) return steps;
      for (const x of graph[node])
        if (!seen.has(x)) {
          seen.add(x);
          next.push(x);
        }
    }
    level = next;
  }
  return -1;
}
```

```py
def fewestSteps(graph, start, goal):
    seen, level, steps = {start}, [start], 0
    while level:
        following = []
        for node in level:
            if node == goal:
                return steps
            for x in graph[node]:
                if x not in seen:
                    seen.add(x)
                    following.append(x)
        level = following
        steps += 1
    return -1
```

```cpp
int fewestSteps(vector<vector<int>>& graph, int start, int goal) {
    vector<bool> seen(graph.size(), false);
    queue<int> q;
    q.push(start);
    seen[start] = true;
    for (int steps = 0; !q.empty(); steps++)
        for (int left = q.size(); left > 0; left--) {
            int node = q.front();
            q.pop();
            if (node == goal) return steps;
            for (int x : graph[node])
                if (!seen[x]) {
                    seen[x] = true;
                    q.push(x);
                }
        }
    return -1;
}
```
