---
sources: [["CP-Algorithms: lowest common ancestor", "https://cp-algorithms.com/graph/lca.html"]]
---

A **binary tree** consists of nodes with at most two children each, a left one and a right one. The top node is the **root**. A node without children is a **leaf**. Folders on a computer are a tree too, only with more than two children.

## Think recursively
You do not have to see the entire tree. Stand on one node and ask: "If my left and my right child gave me their answers, how would I calculate mine?"

Example: how many nodes does the tree have? My answer is 1 + the answer of the left child + the answer of the right child. For an empty place, the answer is 0.

```
count(node):
    if node is empty: return 0
    return 1 + count(node.left) + count(node.right)
```

Most tree problems have this form. Only the line that combines the answers is different.

## Four orders
- **Preorder**: node, left, right. Good for copying and saving a tree.
- **Inorder**: left, node, right. In a binary search tree, this gives the **sorted** order.
- **Postorder**: left, right, node. Good if you need the answers of the children first.
- **Level by level**: with a queue (BFS). Good for "the nearest" or "each level".

## The binary search tree (BST)
Here a rule is added: **everything** on the left is smaller than the node, **everything** on the right is larger. So a search goes down only one way. In a balanced tree with a million nodes, this takes about 20 steps. If you insert sorted numbers one after the other, however, the tree becomes one long line, and each search takes O(n). For this reason, real systems use trees that balance themselves, such as red-black trees.

## Common mistakes
- Checking a BST only against the direct children. The rule applies to the entire subtree.
- Returning the final answer to the parent, although it needs something else. For the diameter, a node returns its depth, and stores the best result separately.
- Forgetting the empty node.


## Down or up? The question that decides
- **Down**: the child needs something from above. Example: “the permitted range of a search tree”. Give it as a parameter.
- **Up**: the parent needs something from below. Example: height. Give it as the result.
- **Both**: the diameter. Hand up one arm, and update a best value on the side.

## A failure, traced
“Is this a search tree?” A program checks only each child with its parent:

```
      10
     /  \
    5    15
        /  \
       6    20
```

5 < 10, 15 > 10, 6 < 15, 20 > 15: all pairs are fine. But 6 stands to the **right** of 10 and is smaller. The rule is about all nodes of a side. So hand down a range: below 15 on the left, only values between 10 and 15 are permitted. 6 is refused.

## How deep can it be?
- Balanced with a million nodes: 20 levels.
- A chain with a million nodes: a million levels. Recursion crashes.

If the limits do not promise balance, mention this, and say that you would use your own stack.

**When not to use a search tree:** if you only ask “is it there?”. A hash map is faster. A tree pays off when you need the order: the next larger, or everything between two values.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Maximum Depth of Binary Tree](/problems/maximum-depth-of-binary-tree): trust recursion for the first time.
2. [Balanced Binary Tree](/problems/balanced-binary-tree): let one call return two facts.
3. [Lowest Common Ancestor of a Binary Tree](/problems/lowest-common-ancestor-of-a-binary-tree): let answers bubble up from the children.
4. [Validate Binary Search Tree](/problems/validate-binary-search-tree): pass limits down the tree.
5. [Path Sum III](/problems/path-sum-iii): running sums work on a tree, too, if you clean up.
6. [Binary Tree Maximum Path Sum](/problems/binary-tree-maximum-path-sum): drop a branch that only hurts.

## The code to know by heart

[[solution binary-tree-level-order-traversal]]

## Interview questions
**How much memory does the recursion need?** One waiting call for each level, so O(h) for the height h. In a balanced tree this is about log n, and in a line it is n.

**DFS or BFS?** DFS (recursion) for answers that are combined from the subtrees. BFS for questions about levels and for the shortest distance to the root.

**The recursion crashes with 100,000 nodes. Why, and what now?** The tree is a chain, so the depth is 100,000, and the call stack is full. Write it with your own stack. In a balanced tree the depth would be 17, so ask about the shape.

**Which information goes down, and which comes up?** Down go limits and the path so far (parameters). Up come results of the subtrees (return values). Many difficult tree problems are solved as soon as you **separate** what the parent needs from what you record: in "Maximum Path Sum", one side goes up, but both sides are recorded.
