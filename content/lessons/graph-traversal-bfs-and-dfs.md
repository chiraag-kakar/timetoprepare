---
sources: [["CP-Algorithms: breadth-first search", "https://cp-algorithms.com/graph/breadth-first-search.html"], ["CP-Algorithms: depth-first search", "https://cp-algorithms.com/graph/depth-first-search.html"]]
---

A **graph** consists of nodes and of connections between them, the edges. Roads between cities, friendships and links between web pages are graphs. A grid is a graph too: each cell is a node, connected to its neighbours.

## Two ways to walk through a graph
**Depth-first search (DFS)**: follow one way as far as possible, then go back and try the next. This is how you would walk through a labyrinth. It uses recursion or a stack.

**Breadth-first search (BFS)**: first visit all direct neighbours, then their neighbours, and so on. This is how a wave spreads in water. It uses a queue.

- "Is there a way? How many separate groups are there?" Use DFS or BFS.
- "What is the **smallest number of steps**?" Use BFS. It reaches each node on the shortest way first.

## Never without a list of visited nodes
A graph can contain circles. Without marks, you would walk around forever. So mark each node as soon as you discover it.

```
queue = [start], mark start
while the queue is not empty:
    node = take the first one
    for each neighbour of node:
        if it is not marked:
            mark it, put it into the queue
```

## Example: how many islands?
In a grid of land and water, go through all cells. When you find land that is not marked, count one island and mark the entire island with DFS. Each island is counted exactly once.

## How to store a graph
- **Adjacency list**: for each node, a list of its neighbours. It needs O(V + E) memory and is almost always the best choice.
- **Matrix**: a table with a yes or no for each pair. It needs O(V²) memory and is good for small graphs with many edges.

V is the number of nodes (vertices) and E the number of edges. DFS and BFS take O(V + E).

## Common mistakes
- Marking a node only when it is taken out of the queue. Then it may be in the queue many times.
- Starting at only one node, although the graph can consist of separate parts.
- Entering an edge without direction on only one side.


## Mark when adding, not when removing: a count
A grid of 2 × 2, all free, start in the corner. Mark only when a cell **leaves** the queue:

- The start adds its two neighbours.
- Both neighbours add the opposite corner. It is in the queue **twice**.

In a grid of 50 × 50 the number of entries grows enormously, because each cell is added again by every way that leads to it. The program seems to hang, although the logic looks right. Mark when you add, and each cell is in the queue once.

## Levels and distances
To count steps, work through the queue in rounds:

```
steps = 0
while queue is not empty:
    repeat (current size of the queue) times:
        take a node; add its unmarked neighbours
    steps = steps + 1
```

## Is it a graph at all? Three disguises
- **Words** that differ by one letter: an edge.
- **Water jugs** with (3, 5) litres inside: each state is a node, each pouring an edge.
- **A lock** with four wheels: 10,000 nodes, eight neighbours each.

Write down: what is a node, what is an edge, where do I start, when am I finished? Then the code is always the same.

**When not BFS:** when the edges have different costs. Then the first arrival is not the cheapest.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Flood Fill](/problems/flood-fill): spread to equal neighbours, and mark before you go on.
2. [Number of Islands](/problems/number-of-islands): flood a region and count the starts.
3. [Rotting Oranges](/problems/rotting-oranges): spread from many places at once.
4. [Surrounded Regions](/problems/surrounded-regions): find the ones that are safe, and take the rest.
5. [Word Ladder](/problems/word-ladder): search from both ends at once.

## The code to know by heart

[[template bfs-by-level]]

## Interview questions
**What do you do with several starting points?** Put all of them into the queue at the beginning. All waves then spread at the same time, and each node is reached by its nearest start. "Rotting Oranges" is solved like this.

**When do you mark a node?** When you put it into the queue. This way it gets in only once.

**When is the state more than the place?** As soon as the same place can mean something different: with a key or without, with 2 remaining obstacles or 0. Then the state is (place, keys), and "visited" must remember both. The size of the search is the number of **states** and not of cells.

**A search from both ends: what does it bring?** With 10 neighbours each and a distance of 6: from one end about a million nodes, from both ends 2 · 1,000. It is only possible if the destination is known and the links can be walked backwards.
