## The problem

You know results such as a / b = 2.0. For each question `[x, y]` return x / y. If the known results do not say anything about it, or if a name never appeared, return -1.

## Examples

### Example 1

[[example 1]]

a / c = 2 · 3 = 6. b / a = 1 / 2. e and x are unknown names.

### Example 2

[[example 2]]

1 / 4 and 4.

## Limits

- 1 ≤ equations.length ≤ 20
- 1 ≤ queries.length ≤ 20
- Values are larger than 0 and do not contradict each other

[[try-first]]

## Understand it first

a / c is a / b times b / c. The b disappears. So you can walk from name to name and multiply, as on a map with roads.

## The limit that decides

Only 20 equations. All methods are fast enough, and the modelling is what counts.

## Start simple: brute force

[[cost O(n³ + q) | O(n²)]]

Calculate all pairs in advance: for each middle name, join what is known. This is good if there are very many questions.

```py
def calcEquation(equations, values, queries):
    d = {}
    for (a, b), v in zip(equations, values):
        d[a, b], d[b, a], d[a, a], d[b, b] = v, 1 / v, 1.0, 1.0
    names = {a for a, _ in d}
    for k in names:
        for i in names:
            for j in names:
                if (i, k) in d and (k, j) in d and (i, j) not in d:
                    d[i, j] = d[i, k] * d[k, j]
    return [d.get(tuple(q), -1.0) for q in queries]
```

## The best way: the key idea

[[cost O(q · (names + equations)) | O(names + equations)]]

Each name is a place. a / b = 2 is a road from a to b with the factor 2, and a road back with the factor 1/2. To answer x / y, walk from x to y and multiply the factors.

## The solution, step by step

1. Build the graph with both directions.
1. For a question: if a name is unknown, answer -1.
1. Walk from x with the value 1. A neighbour gets the value times the factor.
1. When you reach y, its value is the answer. Otherwise -1.

## The full code

```js
function calcEquation(equations, values, queries) {
  const graph = new Map();
  const link = (a, b, v) => graph.set(a, [...(graph.get(a) || []), [b, v]]);
  equations.forEach(([a, b], i) => { link(a, b, values[i]); link(b, a, 1 / values[i]); });
  return queries.map(([from, to]) => {
    if (!graph.has(from) || !graph.has(to)) return -1;
    const value = new Map([[from, 1]]), queue = [from];
    for (const name of queue) {
      if (name === to) return value.get(to);
      for (const [next, v] of graph.get(name))
        if (!value.has(next)) {
          value.set(next, value.get(name) * v);
          queue.push(next);
        }
    }
    return -1;
  });
}
```

```py
def calcEquation(equations, values, queries):
    graph = defaultdict(list)
    for (a, b), v in zip(equations, values):
        graph[a].append((b, v))
        graph[b].append((a, 1 / v))

    def answer(start, goal):
        if start not in graph or goal not in graph:
            return -1.0
        value, queue = {start: 1.0}, deque([start])
        while queue:
            name = queue.popleft()
            if name == goal:
                return value[name]
            for other, v in graph[name]:
                if other not in value:
                    value[other] = value[name] * v
                    queue.append(other)
        return -1.0

    return [answer(a, b) for a, b in queries]
```

```cpp
vector<double> calcEquation(vector<vector<string>>& equations, vector<double>& values, vector<vector<string>>& queries) {
    unordered_map<string, vector<pair<string, double>>> graph;
    for (size_t i = 0; i < equations.size(); i++) {
        graph[equations[i][0]].push_back({equations[i][1], values[i]});
        graph[equations[i][1]].push_back({equations[i][0], 1 / values[i]});
    }
    vector<double> out;
    for (auto& q : queries) {
        double answer = -1;
        if (graph.count(q[0]) && graph.count(q[1])) {
            unordered_map<string, double> value = {{q[0], 1}};
            queue<string> todo;
            todo.push(q[0]);
            while (!todo.empty()) {
                string name = todo.front();
                todo.pop();
                for (auto& [next, v] : graph[name])
                    if (!value.count(next)) { value[next] = value[name] * v; todo.push(next); }
            }
            if (value.count(q[1])) answer = value[q[1]];
        }
        out.push_back(answer);
    }
    return out;
}
```

## Walk through an example

a / b = 2, b / c = 3, question a / c.
1. a has 1. b gets 2. c gets 6.
1. The answer is 6.

## Why it works, and what it costs

Each question visits each name and each road at most once. The results do not contradict each other, so every way gives the same value.

## What stays true at every step

Each visited name has the value “start divided by this name”.

## Common mistakes

- Answering 1 for `x / x` when x is unknown. It must be -1.
- Forgetting the way back with 1 / value.
- Comparing numbers with a point for exact equality.

## An input that breaks a tempting shortcut

The question `["x", "x"]` with an unknown x. The shortcut “the same name, so 1” is wrong. The right answer is **-1**.

## What the interviewer asks next

- **New equations arrive all the time?** Union-find with a factor to the boss of each group.
- **Currencies?** The same graph. If a circle has a product above 1, there is money to earn. Use logarithms and search for a negative circle.

## Remember this

Relations between names form a graph.

## Similar problems to practise

- [Accounts Merge](/problems/accounts-merge) (medium). Groups of names without numbers.
- [Path with Maximum Probability](https://leetcode.com/problems/path-with-maximum-probability/) (medium). Multiply along a way and keep the best.
