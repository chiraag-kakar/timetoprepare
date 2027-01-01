## The problem

You are given a reference to one node of an undirected graph. The graph is connected, so you can get from every node to every other one. Each node has a value `val` and a list `neighbors` with the nodes it is connected to.

Return a **deep copy** of the graph. This means: create a new node for each old one, with the same value. The connections between the new nodes must be the same as between the old ones, and no new node may point to an old one. If the graph is empty, return null.

## Examples

### Example 1

Four nodes in a square: 1 is connected to 2 and 4, 2 to 1 and 3, 3 to 2 and 4, 4 to 1 and 3. The result is a second square of four new nodes with the same connections.

### Example 2

A single node without neighbours: the result is one new node with an empty list.

## Limits

- 0 ≤ number of nodes ≤ 100
- no repeated edges and no self-loops

[[try-first]]

## Understand it first

Copying a tree would be easy: copy the node, then its children. But a graph contains **circles**. From 1 you go to 2, and 2 has 1 as a neighbour again. If you copied without thinking, you would copy forever. So you need a notebook that says: "For this old node, I have already made this new node."

## The limit that decides

The graph is connected, so one start is enough.

## Start simple: brute force

[[cost O(V + E) | O(V)]]

A copy with BFS: put the first node into a queue and copy each node when you first see it. For each neighbour, connect the copies. It has the same speed, only more lines of code. So there is no slow version here worth learning.

```js
function cloneGraph(node) {
  if (!node) return null;
  const copies = new Map([[node, new Node(node.val)]]);
  const queue = [node];
  for (const old of queue) // the loop also visits nodes added on the way
    for (const x of old.neighbors) {
      if (!copies.has(x)) {
        copies.set(x, new Node(x.val));
        queue.push(x);
      }
      copies.get(old).neighbors.push(copies.get(x));
    }
  return copies.get(node);
}
```

## The best way: the key idea

[[cost O(V + E) | O(V)]]

Use a map from the old node to its copy. The function `copy(old)` returns the copy of a node. If it is in the map, return it. Otherwise create it, **write it into the map immediately**, and only then copy the neighbours. If a circle leads back to this node, it is found in the map and the recursion stops.

## The solution, step by step

1. Create an empty map.
1. copy(old): if old is in the map, return the stored copy.
1. Create a new node with the same value, and store it in the map.
1. For each neighbour of old, append copy(neighbour) to the neighbours of the new node.
1. Return the new node.

## The full code

```js
function cloneGraph(node) {
  const copies = new Map(); // old node -> new node
  const copy = old => {
    if (copies.has(old)) return copies.get(old);
    const fresh = new Node(old.val);
    copies.set(old, fresh); // before the neighbours, so cycles stop here
    fresh.neighbors = old.neighbors.map(copy);
    return fresh;
  };
  return node ? copy(node) : null;
}
```

```py
def cloneGraph(node):
    copies = {}  # old node -> new node

    def copy(old):
        if old in copies:
            return copies[old]
        fresh = copies[old] = Node(old.val)  # stored before the neighbours
        fresh.neighbors = [copy(x) for x in old.neighbors]
        return fresh

    return copy(node) if node else None
```

```cpp
Node* copyNode(Node* old, unordered_map<Node*, Node*>& copies) {
    if (copies.count(old)) return copies[old];
    Node* fresh = new Node(old->val);
    copies[old] = fresh; // before the neighbours, so cycles stop here
    for (Node* x : old->neighbors) fresh->neighbors.push_back(copyNode(x, copies));
    return fresh;
}

Node* cloneGraph(Node* node) {
    unordered_map<Node*, Node*> copies; // old node -> new node
    return node ? copyNode(node, copies) : nullptr;
}
```

## Walk through an example

Take two nodes, 1 and 2, which are connected.
1. copy(1): create the new 1' and store it. The neighbour is 2.
1. copy(2): create 2' and store it. The neighbour is 1.
1. copy(1): already in the map, so return 1'. Now 2' is connected to 1'.
1. Back in the first call: 1' is connected to 2'. Done.

## Why it works, and what it costs

Each node is copied once, and each connection is looked at twice, once from each side: O(V + E) time, where V is the number of nodes and E the number of connections. The map and the recursion need O(V) memory.

## What stays true at every step

The map contains a copy for every node that has been visited, and it is entered **before** its neighbours are visited. So a circle ends at the second visit, and each node is copied only once.

## Common mistakes

- Storing the copy only after its neighbours were copied. Then a circle never ends.
- Using the value as the key when values may be repeated. Use the node itself.
- Forgetting the empty graph.

## An input that breaks a tempting shortcut

Two nodes that point to each other. If you first copy the neighbours and then enter the node, 1 calls 2, 2 calls 1, 1 calls 2, without end. The order "create, enter, then neighbours" is the whole trick.

## What the interviewer asks next

- **Not connected?** Walk over a list of all nodes.
- **Too large for one machine?** First copy all nodes, then all edges.

## Remember this

When you copy something with circles: note the copy first, then follow the connections.

## Similar problems to practise

- [Copy List with Random Pointer](/problems/copy-list-with-random-pointer) (medium). The same map on a linked list.
- [Keys and Rooms](https://leetcode.com/problems/keys-and-rooms/) (medium). Plain reachability.
- [Find if Path Exists in Graph](/problems/find-if-path-exists-in-graph) (easy). The simplest graph search.
- [All Paths From Source to Target](https://leetcode.com/problems/all-paths-from-source-to-target/) (medium). DFS, but undo the path on the way back.
- [Find Eventual Safe States](https://leetcode.com/problems/find-eventual-safe-states/) (medium). DFS with three colours.
