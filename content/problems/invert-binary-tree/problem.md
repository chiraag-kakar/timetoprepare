## The problem

You are given `root`, the top node of a binary tree. Turn the tree into its **mirror image** and return the root.

This means that at every node, the left and the right child change places, together with everything below them. The tree may be empty.

## Examples

### Example 1

[[example 1]]

The whole tree is mirrored: 7 is now on the left with 9 and 6 below it, and 2 is on the right with 3 and 1.

### Example 2

[[example 2]]

The left child becomes the right child.

## Limits

- 0 ≤ number of nodes ≤ 100

[[try-first]]

## Understand it first

Imagine a mobile hanging from the ceiling. To mirror it, you turn every crossbar by half a turn. Each bar can be turned independently of the others. So for one node you only do one small thing, exchange its two children, and then you ask the children to do the same.

## The limit that decides

Only 100 nodes, so recursion is safe.

## Start simple: brute force

[[cost O(n) | O(n)]]

Build a completely new tree, in which each left child is copied to the right and the other way round. It is correct, but it creates n new nodes that you do not need.

```js
function invertTree(root) {
  const mirror = node => node && new TreeNode(node.val, mirror(node.right), mirror(node.left));
  return mirror(root);
}
```

## The best way: the key idea

[[cost O(n) | O(h)]]

Exchange the two children of the node. Then call the function for the left child and for the right child. An empty node needs nothing. Changing only the pointers is enough, because the subtrees move with them.

## The solution, step by step

1. If the node is empty, return.
1. Swap node.left and node.right.
1. Invert the left subtree, then the right subtree.
1. At the end, return the root.

## The full code

```js
function invertTree(root) {
  const flip = node => {
    if (!node) return;
    [node.left, node.right] = [node.right, node.left];
    flip(node.left);
    flip(node.right);
  };
  flip(root);
  return root;
}
```

```py
def invertTree(root):
    def flip(node):
        if not node:
            return
        node.left, node.right = node.right, node.left
        flip(node.left)
        flip(node.right)

    flip(root)
    return root
```

```cpp
TreeNode* invertTree(TreeNode* root) {
    if (!root) return nullptr;
    swap(root->left, root->right);
    invertTree(root->left);
    invertTree(root->right);
    return root;
}
```

## Walk through an example

Take 4 with the children 2 (with 1, 3) and 7 (with 6, 9).
1. At 4: swap 2 and 7. Now 7 is on the left.
1. At 7: swap 6 and 9. At 2: swap 1 and 3.
1. Level by level the tree is now: 4, then 7, 2, then 9, 6, 3, 1.

## Why it works, and what it costs

Each node is visited once: O(n) time. The recursion needs O(h) memory for the height h.

## What stays true at every step

When a call returns, its whole subtree is mirrored. Swapping the children and then mirroring both of them is the same as first mirroring and then swapping. The order does not matter, but **both** must happen.

## Common mistakes

- Overwriting one child before saving it: `left = right; right = left` puts the same child on both sides.
- Swapping the values and not the nodes. The subtrees below would then not be mirrored.

## An input that breaks a tempting shortcut

`root = [1,2,3]`. If you write `node.left = invert(node.right)` and then `node.right = invert(node.left)`, the second line uses the new left side. The old one is lost. The right answer is **[1,3,2]**. Save one of them first.

## What the interviewer asks next

- **Without recursion?** Any walk works: swap the children of each node that you take out.
- **Is it its own opposite?** Yes. Inverting twice gives the original tree.

## Remember this

Do the small job at one node, and let recursion do it at all others.

## Similar problems to practise

- [Symmetric Tree](/problems/symmetric-tree) (easy). Is the tree already its own mirror?
- [Same Tree](/problems/same-tree) (easy). Walk two trees together.
- [Flip Equivalent Binary Trees](https://leetcode.com/problems/flip-equivalent-binary-trees/) (medium). Swapping is optional at each node.
- [Reverse Odd Levels of Binary Tree](https://leetcode.com/problems/reverse-odd-levels-of-binary-tree/) (medium). Mirror only some levels.
