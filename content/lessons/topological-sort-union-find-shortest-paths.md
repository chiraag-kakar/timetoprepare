---
sources: [["CP-Algorithms: topological sort", "https://cp-algorithms.com/graph/topological-sort.html"], ["CP-Algorithms: union-find", "https://cp-algorithms.com/data_structures/disjoint_set_union.html"]]
---

This page contains three tools for graphs. Each of them answers a different question: **What must come first? What belongs together? What is the shortest way?**

## 1. Topological sort: what must come first?
You get dressed: socks before shoes, shirt before jacket. You look for an order that respects all of these rules.

Count for each task how many others it is waiting for. Take all tasks with 0. When a task is finished, lower the count of everything that was waiting for it. If tasks are left over at the end and none has the count 0, they are waiting for each other in a **circle**. Then there is no solution. The time is O(V + E).

Used for: course plans, build tools, database migrations.

## 2. Union-find: what belongs together?
Each group has a leader. Each member knows somebody who is closer to the leader. Two questions can be answered very quickly:

- "Do a and b belong together?" Find both leaders and compare them.
- "Join the groups of a and b." One leader follows the other.

On each search, connect everybody on the way directly to the leader. This **path compression** makes the next searches almost free. Used for: groups of friends, merging accounts, finding circles.

## 3. Shortest ways
- All edges cost the **same**: BFS.
- Different costs, but **none is negative**: **Dijkstra**. Always continue from the unfinished node that is nearest, using a min heap. O(E log V).
- **Negative** costs, or "at most k steps": **Bellman-Ford**. Improve all edges, V - 1 times. O(V · E).
- All pairs in a small graph: **Floyd-Warshall**, three loops. O(V³).

Example for Dijkstra: A→B costs 4, A→C costs 1, C→B costs 2. Begin with A (0). The nearest is C (1). From C, B costs 1 + 2 = 3, which is better than 4. So the shortest way to B is 3.

## Common mistakes
- Drawing the arrows of a topological sort in the wrong direction.
- Using Dijkstra with negative costs.
- Joining the nodes themselves in union-find, and not their leaders.


## Dijkstra with a negative edge, traced
A → B costs 2. A → C costs 5. C → B costs -4.

1. From A: B = 2, C = 5.
2. The nearest is B with 2. It is declared finished.
3. Then C with 5. From C to B: 5 - 4 = **1**. But B is already finished.

Dijkstra says 2, and right is 1. Its promise “the nearest one cannot get any better” needs costs that are never negative.

## How large may it be?

| Method | Steps | With 1,000 nodes and 10,000 edges |
|---|---|---|
| BFS | V + E | 11,000 |
| Dijkstra with a heap | E · log V | 100,000 |
| Bellman-Ford | V · E | 10 million |
| Floyd-Warshall (all pairs) | V³ | 1 billion |

## Union-find in ten lines
```
find(x):  while leader[x] is not x: leader[x] = leader[leader[x]]; x = leader[x]
          return x
join(a, b): a = find(a); b = find(b)
            if a == b: return false        // they were together already: a circle
            leader[a] = b; return true
```

**When not union-find:** if you need the way itself, or if edges are removed. It only knows who belongs together.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Find the Town Judge](/problems/find-the-town-judge): count the arrows that come in and go out.
2. [Course Schedule](/problems/course-schedule): detect a cycle in a set of rules.
3. [Redundant Connection](/problems/redundant-connection): an edge between two people who already know each other closes a circle.
4. [Network Delay Time](/problems/network-delay-time): always finish the nearest node next.
5. [Shortest Path in a Grid with Obstacles Elimination](/problems/shortest-path-in-a-grid-with-obstacles-elimination): put what you have left into the state.

## The code to know by heart

[[template union-find-class]]

## Interview questions
**When does Dijkstra fail, and why?** With negative costs. Dijkstra regards a node as finished as soon as it is the nearest one. A negative edge could make another way cheaper later. Use Bellman-Ford then.

**Union-find or DFS for groups?** If all connections are known from the beginning, both are fine. If new connections keep arriving, union-find is better, because you do not have to start again.

**Why does Dijkstra fail with negative weights?** It declares a node finished as soon as it is the nearest one. This is right only if every further way makes it longer. A later negative link could make it shorter. Then use Bellman-Ford: all links, n - 1 rounds, and if something still becomes shorter after that, there is a negative circle.

**Which algorithm for "the smallest maximum on the way"?** The same Dijkstra, only with the maximum in place of the sum. Or sort the links and join with union-find until start and destination are in the same group. The second one is often shorter.
