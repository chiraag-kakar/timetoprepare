---
title: "Backtracking: choose, explore, un-choose"
function: "combine"
---

This one lists all ways to pick k numbers from 1 to n. Three questions shape every version: when do I save, what may I choose, what do I pass on?

```js
function combine(n, k) {
  const out = [], chosen = [];
  const go = start => {
    if (chosen.length === k) { // when to save
      out.push([...chosen]);
      return;
    }
    for (let x = start; x <= n; x++) { // what may I choose
      chosen.push(x);
      go(x + 1); // what is passed on
      chosen.pop();
    }
  };
  go(1);
  return out;
}
```

```py
def combine(n, k):
    out, chosen = [], []

    def go(start):
        if len(chosen) == k:  # when to save
            out.append(chosen[:])
            return
        for x in range(start, n + 1):  # what may I choose
            chosen.append(x)
            go(x + 1)  # what is passed on
            chosen.pop()

    go(1)
    return out
```

```cpp
void go(int n, int k, int start, vector<int>& chosen, vector<vector<int>>& out) {
    if ((int)chosen.size() == k) { // when to save
        out.push_back(chosen);
        return;
    }
    for (int x = start; x <= n; x++) { // what may I choose
        chosen.push_back(x);
        go(n, k, x + 1, chosen, out); // what is passed on
        chosen.pop_back();
    }
}

vector<vector<int>> combine(int n, int k) {
    vector<vector<int>> out;
    vector<int> chosen;
    go(n, k, 1, chosen, out);
    return out;
}
```
