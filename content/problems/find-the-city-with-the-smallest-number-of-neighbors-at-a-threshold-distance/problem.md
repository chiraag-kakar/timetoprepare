## The problem

There are `n` cities, numbered from 0 to n - 1. An entry `[from, to, weight]` in `edges` is a road between two cities, which can be used in both directions and has the length weight. You are also given a number `distanceThreshold`.

For each city, count how many other cities can be reached on a way whose total length is **at most** distanceThreshold. Return the city with the **smallest** number. If several cities have the same smallest number, return the one with the largest city number.

## Examples

### Example 1

[[example 1]]

From city 3, only the cities 1 and 2 are within the distance 4. City 0 also has two such cities, but 3 is the larger number.

### Example 2

[[example 2]]

City 0 can reach only city 1 within the distance 2.

## Limits

- 2 ≤ n ≤ 100
- 1 ≤ weight, distanceThreshold ≤ 10,000

[[try-first]]

## Understand it first

To count, you need the shortest distance from **each** city to **every** other one, not only from one start. This is called "all pairs shortest path". When you have the table of all distances, the rest is only counting.

## The limit that decides

Only 100 cities: V³ is a million steps.

## Start simple: brute force

[[cost O(V²·E) | O(V)]]

Run Bellman-Ford from each city: O(V² · E). With 100 cities and several thousand roads, this is slow.

```js
function findTheCity(n, edges, distanceThreshold) {
  let best = -1, fewest = Infinity;
  for (let start = 0; start < n; start++) {
    const dist = new Array(n).fill(Infinity);
    dist[start] = 0;
    for (let round = 1; round < n; round++)
      for (const [a, b, w] of edges) {
        dist[b] = Math.min(dist[b], dist[a] + w);
        dist[a] = Math.min(dist[a], dist[b] + w);
      }
    const count = dist.filter(d => d <= distanceThreshold).length;
    if (count <= fewest) [fewest, best] = [count, start];
  }
  return best;
}
```

## A better way

[[cost O(V·E log E) | O(V + E)]]

Run Dijkstra from each city: O(V · E log E). This is the better choice if there are many cities and few roads.

```js
function findTheCity(n, edges, distanceThreshold) {
  const near = Array.from({ length: n }, () => []);
  for (const [a, b, w] of edges) {
    near[a].push([b, w]);
    near[b].push([a, w]);
  }
  let best = -1, fewest = Infinity;
  for (let start = 0; start < n; start++) {
    const done = new Set(), heap = new Heap((x, y) => x[0] - y[0]);
    heap.push([0, start]);
    while (heap.size) {
      const [d, city] = heap.pop();
      if (done.has(city)) continue;
      done.add(city);
      for (const [b, w] of near[city]) if (d + w <= distanceThreshold) heap.push([d + w, b]);
    }
    if (done.size <= fewest) [fewest, best] = [done.size, start];
  }
  return best;
}
```

## The best way: the key idea

[[cost O(V³) | O(V²)]]

**Floyd-Warshall** consists of just three loops. The idea: first you may only drive directly. Then you allow city 0 as a stop on the way and check for each pair (a, b): is a → 0 → b shorter than what I know so far? Then you allow city 1 as well, then city 2, and so on. After the last city, all shortest distances are correct.

## The solution, step by step

1. Create a table dist with 0 on the diagonal, the road lengths where there are roads, and infinity everywhere else.
1. For each city via, for each a, for each b: dist[a][b] = the smaller of dist[a][b] and dist[a][via] + dist[via][b].
1. For each city, count the distances that are at most the threshold.
1. Remember the city with the smallest count. Use <= in the comparison, so that the later city wins if the counts are equal.

## The full code

```js
function findTheCity(n, edges, distanceThreshold) {
  const dist = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (const [a, b, w] of edges) dist[a][b] = dist[b][a] = w;
  for (let via = 0; via < n; via++) // the stop-over city comes first
    for (let a = 0; a < n; a++)
      for (let b = 0; b < n; b++)
        dist[a][b] = Math.min(dist[a][b], dist[a][via] + dist[via][b]);
  let best = -1, fewest = Infinity;
  for (let city = 0; city < n; city++) {
    const count = dist[city].filter(d => d <= distanceThreshold).length;
    if (count <= fewest) { // <= keeps the largest number on ties
      fewest = count;
      best = city;
    }
  }
  return best;
}
```

```py
def findTheCity(n, edges, distanceThreshold):
    dist = [[0 if i == j else float('inf') for j in range(n)] for i in range(n)]
    for a, b, w in edges:
        dist[a][b] = dist[b][a] = w
    for via in range(n):  # the stop-over city comes first
        for a in range(n):
            for b in range(n):
                dist[a][b] = min(dist[a][b], dist[a][via] + dist[via][b])
    counts = [sum(d <= distanceThreshold for d in row) for row in dist]
    return max(range(n), key=lambda city: (-counts[city], city))
```

```cpp
int findTheCity(int n, vector<vector<int>>& edges, int distanceThreshold) {
    const int INF = 1e9;
    vector<vector<int>> dist(n, vector<int>(n, INF));
    for (int i = 0; i < n; i++) dist[i][i] = 0;
    for (auto& e : edges) dist[e[0]][e[1]] = dist[e[1]][e[0]] = e[2];
    for (int via = 0; via < n; via++) // the stop-over city comes first
        for (int a = 0; a < n; a++)
            for (int b = 0; b < n; b++)
                dist[a][b] = min(dist[a][b], dist[a][via] + dist[via][b]);
    int best = -1, fewest = INF;
    for (int city = 0; city < n; city++) {
        int count = 0;
        for (int d : dist[city]) if (d <= distanceThreshold) count++;
        if (count <= fewest) { // <= keeps the largest number on ties
            fewest = count;
            best = city;
        }
    }
    return best;
}
```

## Walk through an example

Take three cities with the roads 0–1 (3) and 1–2 (1), and the threshold 3.
1. At the beginning, the distance 0–2 is infinity.
1. via = 1: 3 + 1 = 4, so the distance 0–2 is 4.
1. Reachable within 3: city 0 reaches city 1 (one city). City 1 reaches both. City 2 reaches city 1 (one city).
1. The cities 0 and 2 are equal, so return 2.

## Why it works, and what it costs

Three nested loops over n cities: O(V³) time, one million steps for 100 cities. The table needs O(V²) memory.

## What stays true at every step

After round k, each distance is the shortest way that uses only the first k cities as stops. The next round adds one more city. So the stop must be the **outermost** loop.

## Common mistakes

- Putting the loop for via inside. It must be the **outermost** loop, otherwise some ways are missed.
- Entering a road in only one direction.
- Counting the city itself is harmless here, because it adds one to every city.

## An input that breaks a tempting shortcut

`n = 2`, `edges = [[0,1,5]]`, limit 1. No city reaches the other one, so both have 0 neighbours. If two are equal, the question wants the **larger** number. With `<` you keep 0. The right answer is **1**, so compare with `<=`.

## What the interviewer asks next

- **Few roads and many cities?** Dijkstra from each city.
- **Why must the middle city be the outer loop?** After round k, all ways over the first k cities are known. In another order this is wrong.

## Remember this

Shortest ways between all pairs in a small graph: three loops, and the stopover comes first.

## Similar problems to practise

- [Network Delay Time](/problems/network-delay-time) (medium). One start only.
- [Evaluate Division](/problems/evaluate-division) (medium). All pairs, multiplying ratios.
- [Course Schedule IV](https://leetcode.com/problems/course-schedule-iv/) (medium). All pairs, yes or no.
- [Minimum Cost to Convert String I](https://leetcode.com/problems/minimum-cost-to-convert-string-i/) (medium). All pairs between letters.
