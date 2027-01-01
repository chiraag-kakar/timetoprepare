---
title: "Build a graph and walk it"
function: "reachable"
---

Most graph questions start with these lines. For one-way links, leave out the second push.

```js
function reachable(n, links, start) {
  const near = Array.from({ length: n }, () => []);
  for (const [a, b] of links) {
    near[a].push(b);
    near[b].push(a); // leave out for one-way links
  }
  const seen = new Set([start]);
  const visit = node => {
    for (const next of near[node]) {
      if (seen.has(next)) continue;
      seen.add(next);
      visit(next);
    }
  };
  visit(start);
  return seen.size;
}
```

```py
def reachable(n, links, start):
    near = [[] for _ in range(n)]
    for a, b in links:
        near[a].append(b)
        near[b].append(a)  # leave out for one-way links
    seen = {start}

    def visit(node):
        for other in near[node]:
            if other not in seen:
                seen.add(other)
                visit(other)

    visit(start)
    return len(seen)
```

```cpp
void visit(vector<vector<int>>& near, vector<bool>& seen, int node) {
    seen[node] = true;
    for (int next : near[node]) if (!seen[next]) visit(near, seen, next);
}

int reachable(int n, vector<vector<int>>& links, int start) {
    vector<vector<int>> near(n);
    for (auto& l : links) {
        near[l[0]].push_back(l[1]);
        near[l[1]].push_back(l[0]); // leave out for one-way links
    }
    vector<bool> seen(n, false);
    visit(near, seen, start);
    return count(seen.begin(), seen.end(), true);
}
```
