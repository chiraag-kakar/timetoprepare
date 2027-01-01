## The problem

You are given a linked list in which each node has three parts: a value `val`, a pointer `next` to the following node, and a pointer `random` that may point to **any** node in the list, to itself, or to `null`.

Create a **deep copy** of the list. It must consist only of new nodes, with the same values in the same order. If in the original the random pointer of node X leads to node Y, then in the copy the random pointer of the new X must lead to the new Y. No pointer in the copy may lead to a node of the original list.

Return the first node of the copy.

## Examples

### Example 1

In the list 7 → 13 → 11, let 7.random be null, 13.random be the node 7 and 11.random be the node 13. The copy has three new nodes with the same values, and new 13.random is the **new** 7, new 11.random is the **new** 13.

### Example 2

For an empty list, return `null`.

## Limits

- 0 ≤ number of nodes ≤ 1000

[[try-first]]

## Understand it first

Copying the next pointers is easy: create the nodes one after the other. The random pointers are the difficulty. They may lead to a node that you have not created yet, and even if it exists, how do you find the copy that belongs to a given original? You need a connection **from each old node to its new node**.

## The limit that decides

The random pointer may lead to a node that is not copied yet.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Copy the chain first. Then, for each random pointer, count how many steps its target is away from the start, and walk the same number of steps in the copy. That is O(n) per node, O(n²) in total.

```js
function copyRandomList(head) {
  if (!head) return null;
  const oldNodes = [], newNodes = [];
  for (let node = head; node; node = node.next) {
    oldNodes.push(node);
    newNodes.push(new Node(node.val));
  }
  newNodes.forEach((copy, i) => {
    copy.next = newNodes[i + 1] || null;
    copy.random = newNodes[oldNodes.indexOf(oldNodes[i].random)] || null;
  });
  return newNodes[0];
}
```

## A better way

[[cost O(n) | O(n)]]

Use a map from the old node to its new node. In the first pass create all new nodes and store the pairs. In the second pass set the pointers: copy(node).next = copy(node.next), and copy(node).random = copy(node.random). It takes O(n) time and O(n) memory. It is clear, and you should offer it first.

```js
function copyRandomList(head) {
  const copy = new Map([[null, null]]);
  for (let node = head; node; node = node.next) copy.set(node, new Node(node.val));
  for (let node = head; node; node = node.next) {
    copy.get(node).next = copy.get(node.next);
    copy.get(node).random = copy.get(node.random);
  }
  return copy.get(head);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

You can save the map by storing the connection in the list itself. Insert each copy **directly behind its original**: A → A' → B → B'. Now the copy of any node X is simply `X.next`. So the random pointer of A' is `A.random.next`. At the end, separate the two lists again.

## The solution, step by step

1. Pass 1: behind each original node, insert a new node with the same value.
1. Pass 2: for each original node with a random pointer, set node.next.random = node.random.next.
1. Pass 3: separate the lists. Each original points to the next original again, and each copy to the next copy.
1. Return the first copy.

## The full code

```js
function copyRandomList(head) {
  if (!head) return null;
  for (let node = head; node; node = node.next.next) { // weave
    const copy = new Node(node.val);
    copy.next = node.next;
    node.next = copy;
  }
  for (let node = head; node; node = node.next.next)
    node.next.random = node.random ? node.random.next : null;
  const newHead = head.next;
  for (let node = head; node; node = node.next) { // unzip
    const copy = node.next;
    node.next = copy.next;
    copy.next = copy.next ? copy.next.next : null;
  }
  return newHead;
}
```

```py
def copyRandomList(head):
    if not head:
        return None
    node = head
    while node:  # weave
        copy = Node(node.val)
        copy.next = node.next
        node.next = copy
        node = copy.next
    node = head
    while node:
        node.next.random = node.random.next if node.random else None
        node = node.next.next
    new_head, node = head.next, head
    while node:  # unzip
        copy = node.next
        node.next = copy.next
        copy.next = copy.next.next if copy.next else None
        node = node.next
    return new_head
```

```cpp
Node* copyRandomList(Node* head) {
    if (!head) return nullptr;
    for (Node* node = head; node; node = node->next->next) { // weave
        Node* copy = new Node(node->val);
        copy->next = node->next;
        node->next = copy;
    }
    for (Node* node = head; node; node = node->next->next)
        node->next->random = node->random ? node->random->next : nullptr;
    Node* newHead = head->next;
    for (Node* node = head; node; node = node->next) { // unzip
        Node* copy = node->next;
        node->next = copy->next;
        copy->next = copy->next ? copy->next->next : nullptr;
    }
    return newHead;
}
```

## Walk through an example

Take A → B, where A.random = B and B.random = A.
1. Pass 1: A → A' → B → B'.
1. Pass 2: A'.random = A.random.next = B.next = B'. B'.random = B.random.next = A.next = A'.
1. Pass 3: the original is A → B again, and the copy is A' → B'.

## Why it works, and what it costs

Three passes: O(n) time. Beside the new nodes, which you have to create anyway, only a few variables are used: O(1) extra memory.

## What stays true at every step

After weaving, the copy of each node stands directly behind it. So "the copy of X" is simply `X.next`, without a map. This holds until you separate the lists. Therefore all `random` arrows must be finished before.

## Common mistakes

- Letting copy.random point to the original node. That is not a deep copy.
- Forgetting that random can be null.
- Leaving the original list changed. Restore it in the third pass.

## An input that breaks a tempting shortcut

A list of two nodes in which the first one's `random` points to **itself**. Whoever copies `node.random` directly makes the copy point into the old list. If somebody changes the original, the copy changes as well. The question checks exactly this.

## What the interviewer asks next

- **And a whole graph?** A map from original to copy, with a walk over all nodes.
- **May the original be changed for a moment?** If others read it at the same time, no. Then use the map.

## Remember this

To copy something with links, first find a way from each old item to its new one.

## Similar problems to practise

- [Clone Graph](/problems/clone-graph) (medium). The same map from old to new, with DFS.
- [Clone Binary Tree With Random Pointer](https://leetcode.com/problems/clone-binary-tree-with-random-pointer/) (medium). The map again, on a tree.
- [Clone N-ary Tree](https://leetcode.com/problems/clone-n-ary-tree/) (medium). No cross links, so plain recursion works.
- [Flatten a Multilevel Doubly Linked List](https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/) (medium). Careful relinking without a map.
