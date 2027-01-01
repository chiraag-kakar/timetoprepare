---
title: "Knapsack: each item once"
function: "knapsack"
---

Loop the capacity downwards. For unlimited reuse, change only that loop to go upwards.

```js
function knapsack(weights, values, capacity) {
  const best = new Array(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++)
    for (let c = capacity; c >= weights[i]; c--)
      best[c] = Math.max(best[c], best[c - weights[i]] + values[i]);
  return best[capacity];
}
```

```py
def knapsack(weights, values, capacity):
    best = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):
            best[c] = max(best[c], best[c - w] + v)
    return best[capacity]
```

```cpp
int knapsack(vector<int>& weights, vector<int>& values, int capacity) {
    vector<int> best(capacity + 1, 0);
    for (int i = 0; i < (int)weights.size(); i++)
        for (int c = capacity; c >= weights[i]; c--)
            best[c] = max(best[c], best[c - weights[i]] + values[i]);
    return best[capacity];
}
```
