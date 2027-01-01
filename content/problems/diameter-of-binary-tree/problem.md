## The problem

You are given `root`, the top node of a binary tree. Return the **diameter** of the tree.

The diameter is the length of the longest path between any two nodes. The length is counted in **edges**, which are the connections between nodes, not in nodes. The path does not have to pass through the root.

## Examples

### Example 1

[[example 1]]

The longest path is 4 → 2 → 1 → 3, or 5 → 2 → 1 → 3. It has three edges.

### Example 2

[[example 2]]

The only path from 2 to 1 has one edge.

## Limits

- 1 ≤ number of nodes ≤ 10,000

[[try-first]]

## Understand it first

Every path in a tree goes up for a while, reaches a highest node, and goes down on the other side. If you know the highest node of the path, the longest such path is easy: go down as deep as possible on the left, and as deep as possible on the right. So for each node, calculate left depth + right depth. The largest of these sums is the answer.

## The limit that decides

10,000 nodes: measuring again at each node could be 50 million steps.

## Start simple: brute force

[[cost O(n²) | O(h)]]

For each node, calculate the depth of its left and right subtree from scratch, and add them. The depth of a low node is calculated again for each node above it: O(n²).

```js
function diameterOfBinaryTree(root) {
  const depth = node => (node ? 1 + Math.max(depth(node.left), depth(node.right)) : 0);
  const solve = node => {
    if (!node) return 0;
    return Math.max(depth(node.left) + depth(node.right), solve(node.left), solve(node.right));
  };
  return solve(root);
}
```

## The best way: the key idea

[[cost O(n) | O(h)]]

While you calculate the depth of the tree, you get the left and the right depth of **every** node anyway. So use this one walk for both purposes. The function returns the depth, and on the way it updates a variable `best` with left + right. Notice the two different numbers: a path that **bends** at this node may use both sides, but the depth that is **returned to the parent** may use only one side.

## The solution, step by step

1. Set best = 0.
1. depth(node): for an empty node, return 0.
1. Calculate left = depth(node.left) and right = depth(node.right).
1. Update best with left + right.
1. Return 1 + the larger of left and right.
1. After calling depth(root), return best.

## The full code

```js
function diameterOfBinaryTree(root) {
  let best = 0;
  const depth = node => {
    if (!node) return 0;
    const left = depth(node.left), right = depth(node.right);
    best = Math.max(best, left + right); // path that bends here
    return 1 + Math.max(left, right); // path that continues upward
  };
  depth(root);
  return best;
}
```

```py
def diameterOfBinaryTree(root):
    best = 0

    def depth(node):
        nonlocal best
        if not node:
            return 0
        left, right = depth(node.left), depth(node.right)
        best = max(best, left + right)  # path that bends here
        return 1 + max(left, right)  # path that continues upward

    depth(root)
    return best
```

```cpp
int depth(TreeNode* node, int& best) {
    if (!node) return 0;
    int left = depth(node->left, best), right = depth(node->right, best);
    best = max(best, left + right); // path that bends here
    return 1 + max(left, right);    // path that continues upward
}

int diameterOfBinaryTree(TreeNode* root) {
    int best = 0;
    depth(root, best);
    return best;
}
```

## Walk through an example

Take 1 with the children 2 and 3, where 2 has the children 4 and 5.
1. depth(4) = 1 and depth(5) = 1. Both have left + right = 0.
1. At 2: left 1, right 1, so best = 2. Return 2.
1. depth(3) = 1.
1. At 1: left 2, right 1, so best = 3. The answer is 3.

## Why it works, and what it costs

One walk through the tree: O(n) time, O(h) memory for the recursion. Why is left + right counted in edges? A left depth of 2 means two nodes below on this side, and to reach them you use exactly two edges.

## What stays true at every step

Each path has exactly one highest node. There its length is the depth on the left plus the depth on the right. Because every node is tried as the highest one, the longest path is found. The parent gets only **one** side, because a path does not branch.

## Common mistakes

- Returning left + right to the parent. A path cannot use both sides and then also continue upwards.
- Looking only at the root. The longest path may lie completely inside one subtree.

## An input that breaks a tempting shortcut

The tree `[1,2,null,3,4,5,null,null,6,7,null,null,8]`. The longest path lies completely in the left part. Whoever only calculates at the root finds 4. The right answer is **6**.

## What the interviewer asks next

- **Return the way itself?** Hand up the lowest node of each arm as well.
- **In a general tree?** Two searches: from anywhere to the farthest node, and from there to the farthest again.

## Remember this

Return what the parent needs, and record what the answer needs. They are often two different things.

## Similar problems to practise

- [Binary Tree Maximum Path Sum](/problems/binary-tree-maximum-path-sum) (hard). Same shape with sums, and negatives can be dropped.
- [Longest Univalue Path](/problems/longest-univalue-path) (medium). Only extend through equal values.
- [Tree Diameter](https://leetcode.com/problems/tree-diameter/) (medium). A general tree: keep the two deepest children.
- [Balanced Binary Tree](/problems/balanced-binary-tree) (easy). The global answer is a yes/no.
- [Diameter of N-Ary Tree](https://leetcode.com/problems/diameter-of-n-ary-tree/) (medium). Keep the top two depths among many children.
