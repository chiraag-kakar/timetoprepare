## The problem

There are `n` cities, numbered from 0 to n - 1. You are given a list `flights`, in which `[from, to, price]` is a flight in one direction with its price.

Find the cheapest price for a journey from `src` to `dst` with **at most k stops** on the way. A stop is a city between the start and the destination, so k stops mean at most k + 1 flights. If there is no such journey, return `-1`.

## Examples

### Example 1

[[example 1]]

The journey 0 → 1 → 3 costs 100 + 600 = 700 and has one stop. 0 → 1 → 2 → 3 would cost only 400, but it has two stops.

### Example 2

[[example 2]]

0 → 1 → 2 costs 200 with one stop. The direct flight costs 500.

## Limits

- 1 ≤ n ≤ 100
- 0 ≤ flights.length ≤ n(n - 1) / 2
- 1 ≤ price ≤ 10,000
- src ≠ dst

[[try-first]]

## Understand it first

Without the limit, this would be a normal shortest path. The limit changes something important: the cheapest way to a city may already use up too many flights. Then a more expensive way with fewer flights can be the better one. So you have to think in rounds: "What is the cheapest price with at most 1 flight? With at most 2? With at most 3?"

## The limit that decides

At most k stops: the cheapest way may be too long, so plain Dijkstra fails.

## Start simple: brute force

[[cost O(nᵏ) | O(k)]]

Try all journeys with at most k + 1 flights with recursion. The number of journeys grows exponentially with k.

```js
function findCheapestPrice(n, flights, src, dst, k) {
  const go = (city, left) => {
    if (city === dst) return 0;
    if (left === 0) return Infinity;
    let best = Infinity;
    for (const [a, b, price] of flights)
      if (a === city) best = Math.min(best, price + go(b, left - 1));
    return best;
  };
  const cost = go(src, k + 1);
  return cost === Infinity ? -1 : cost;
}
```

## A better way

[[cost O(k·E log(k·E)) | O(n + k·E)]]

Dijkstra with an extended state: (cost, city, number of flights). You may enter a city again if you arrive there with **fewer** flights than before, although it costs more. It works, but it is easy to make a mistake.

```js
function findCheapestPrice(n, flights, src, dst, k) {
  const next = Array.from({ length: n }, () => []);
  for (const [a, b, price] of flights) next[a].push([b, price]);
  const fewest = new Array(n).fill(Infinity); // fewest flights seen per city
  const heap = new Heap((x, y) => x[0] - y[0]);
  heap.push([0, src, 0]);
  while (heap.size) {
    const [cost, city, used] = heap.pop();
    if (city === dst) return cost;
    if (used > k || used >= fewest[city]) continue;
    fewest[city] = used;
    for (const [b, price] of next[city]) heap.push([cost + price, b, used + 1]);
  }
  return -1;
}
```

## The best way: the key idea

[[cost O(k·E) | O(n)]]

**Bellman-Ford** fits exactly, because it works in rounds. After round i, you know the cheapest price to each city with at most i flights. In each round, go through all flights and check: is the price of the previous round to `from` plus this flight cheaper than what I have for `to`? After k + 1 rounds you are finished.

## The solution, step by step

1. Set cost[src] = 0 and all the others to infinity.
1. Repeat k + 1 times: make a copy `next` of cost.
1. For each flight [a, b, price]: next[b] = the smaller of next[b] and cost[a] + price.
1. Set cost = next.
1. Return cost[dst], or -1 if it is still infinity.

## The full code

```js
function findCheapestPrice(n, flights, src, dst, k) {
  let cost = new Array(n).fill(Infinity);
  cost[src] = 0;
  for (let round = 0; round <= k; round++) {
    const next = [...cost]; // read from the previous round only
    for (const [a, b, price] of flights) next[b] = Math.min(next[b], cost[a] + price);
    cost = next;
  }
  return cost[dst] === Infinity ? -1 : cost[dst];
}
```

```py
def findCheapestPrice(n, flights, src, dst, k):
    cost = [float('inf')] * n
    cost[src] = 0
    for _ in range(k + 1):
        following = cost[:]  # read from the previous round only
        for a, b, price in flights:
            following[b] = min(following[b], cost[a] + price)
        cost = following
    return -1 if cost[dst] == float('inf') else cost[dst]
```

```cpp
int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {
    const int INF = 1e9;
    vector<int> cost(n, INF);
    cost[src] = 0;
    for (int round = 0; round <= k; round++) {
        vector<int> next = cost; // read from the previous round only
        for (auto& f : flights)
            if (cost[f[0]] < INF) next[f[1]] = min(next[f[1]], cost[f[0]] + f[2]);
        cost = next;
    }
    return cost[dst] == INF ? -1 : cost[dst];
}
```

## Walk through an example

Take the flights 0→1 (100), 1→2 (100), 0→2 (500), with src 0, dst 2, k = 1.
1. Start: [0, ∞, ∞].
1. Round 1: city 1 = 100, city 2 = 500. The flight 1→2 is still useless, because in the old list city 1 is infinity.
1. Round 2: city 2 = min(500, 100 + 100) = 200. The answer is 200.

## Why it works, and what it costs

There are k + 1 rounds over all flights: O(k · E) time. The two lists need O(n) memory.

## What stays true at every step

After round i, each price is the best with at most i flights. For this, a round may only read the prices of the **previous** one. Otherwise several flights are used in a single round.

## Common mistakes

- Working without a copy. Then several flights could be used in a single round, and the limit would be broken.
- Doing k rounds. k stops mean k + 1 flights.
- Using a normal Dijkstra that finishes each city once.

## An input that breaks a tempting shortcut

`n = 3`, `flights = [[0,1,1],[1,2,1],[0,2,9]]`, from 0 to 2 with 0 stops. If you change the same list while reading, the first round already finds 0 → 1 → 2 for 2. But that is one stop too many. The right answer is **9**.

## What the interviewer asks next

- **Why a copy of the prices in each round?** Otherwise one round uses several flights.
- **Return the way?** Store the predecessor for each round and place.

## Remember this

"At most k steps" means Bellman-Ford with k rounds, and always read from the previous round.

## Similar problems to practise

- [Network Delay Time](/problems/network-delay-time) (medium). No limit on edges, so plain Dijkstra.
- [Shortest Path with Alternating Colors](https://leetcode.com/problems/shortest-path-with-alternating-colors/) (medium). The state includes the last colour.
- [Minimum Cost to Reach Destination in Time](https://leetcode.com/problems/minimum-cost-to-reach-destination-in-time/) (hard). The limit is time instead of stops.
- [Shortest Path Visiting All Nodes](https://leetcode.com/problems/shortest-path-visiting-all-nodes/) (hard). The state includes a bitmask of visited nodes.
