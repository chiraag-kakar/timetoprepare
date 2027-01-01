## The problem

There are n places, 0 to n - 1, and roads that can be used in both directions. Return `true` if you can get from `source` to `destination`.

## Examples

### Example 1

[[example 1]]

There is even a direct road.

### Example 2

[[example 2]]

0, 1, 2 form one group, and 3, 4, 5 another.

## Limits

- 1 ≤ n ≤ 200,000
- 0 ≤ edges.length ≤ 200,000

[[try-first]]

## Understand it first

You are not asked for the way, only whether there is one. So it is enough to know the groups.

## The limit that decides

200,000 roads: a repeated walk over all of them is too slow.

## Start simple: brute force

[[cost O(n · e) | O(n)]]

Begin with the start. Go over all roads again and again, and add places that touch the group.

```py
def validPath(n, edges, source, destination):
    group, size = {source}, 0
    while size != len(group):
        size = len(group)
        for a, b in edges:
            if a in group or b in group:
                group |= {a, b}
    return destination in group
```

## The best way: the key idea

[[cost O(n + e) | O(n)]]

Each place begins alone. A road joins two groups. At the end, compare the bosses. A usual search (BFS) is equally fast for one question. Union-find wins when there are many questions or when roads are added.

## The solution, step by step

1. Each place is its own boss.
1. For each road, make the boss of one end the boss of the other boss.
1. Return whether both places have the same boss.

## The full code

```js
function validPath(n, edges, source, destination) {
  const boss = Array.from({ length: n }, (_, i) => i);
  const find = x => {
    while (boss[x] !== x) x = boss[x] = boss[boss[x]];
    return x;
  };
  for (const [a, b] of edges) boss[find(a)] = find(b);
  return find(source) === find(destination);
}
```

```py
def validPath(n, edges, source, destination):
    boss = list(range(n))

    def find(x):
        while boss[x] != x:
            boss[x] = boss[boss[x]]
            x = boss[x]
        return x

    for a, b in edges:
        boss[find(a)] = find(b)
    return find(source) == find(destination)
```

```cpp
bool validPath(int n, vector<vector<int>>& edges, int source, int destination) {
    vector<int> boss(n);
    iota(boss.begin(), boss.end(), 0);
    auto find = [&](int x) {
        while (boss[x] != x) x = boss[x] = boss[boss[x]];
        return x;
    };
    for (auto& e : edges) { int a = find(e[0]), b = find(e[1]); boss[a] = b; }
    return find(source) == find(destination);
}
```

## Walk through an example

Roads 0-1, 0-2, 3-5, 5-4, 4-3. 0 has the group 0, 1, 2. 5 has the group 3, 4, 5. Different bosses: false.

## Why it works, and what it costs

Almost constant time per road.

## What stays true at every step

Two places have the same boss exactly if the roads so far connect them.

## Common mistakes

- Joining the places and not their bosses.
- Following roads in only one direction.
- Recursion on a chain of 200,000 places.

## An input that breaks a tempting shortcut

Roads `[[0,1],[2,3],[1,2]]`, from 3 to 0. If you go over the list once and add only forwards, starting at 3, you find 2 and 1, then stop. The right answer is **true**.

## What the interviewer asks next

- **A million questions?** Union-find answers each almost at once.
- **Roads get closed?** Then work backwards in time and add them.

## Remember this

Only “connected or not”: union-find.

## Similar problems to practise

- [Number of Connected Components](/problems/number-of-connected-components-in-an-undirected-graph) (medium). Count the groups.
- [Redundant Connection](/problems/redundant-connection) (medium). Find the edge that closes a circle.
