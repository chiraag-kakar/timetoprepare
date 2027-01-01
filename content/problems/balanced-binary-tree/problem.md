## The problem

A binary tree is balanced if, for **every** node, the heights of its left and right side differ by at most 1. Return `true` if the tree is balanced. An empty tree is balanced.

## Examples

### Example 1

[[example 1]]

At the root the heights are 1 and 2. At 20 they are 1 and 1.

### Example 2

[[example 2]]

At the root the heights are 3 and 1.

## Limits

- 0 ≤ number of nodes ≤ 5,000

[[try-first]]

## Understand it first

To judge a node you need two facts about each side: is it balanced, and how high is it? If you ask for them separately, you walk over the same nodes again and again. One walk can bring back both.

## The limit that decides

5,000 nodes in a chain make the simple way take about 12 million steps. That still passes. The interviewer asks for O(n) anyway.

## Start simple: brute force

[[cost O(n²) | O(height)]]

At every node measure the height of both sides, then go to the children and measure again. In a tree that is one long chain, the lowest node is measured n times.

```js
function isBalanced(root) {
  const height = n => n ? 1 + Math.max(height(n.left), height(n.right)) : 0;
  if (!root) return true;
  return Math.abs(height(root.left) - height(root.right)) <= 1 && isBalanced(root.left) && isBalanced(root.right);
}
```

```py
def isBalanced(root):
    def height(n):
        return 1 + max(height(n.left), height(n.right)) if n else 0
    if not root:
        return True
    return abs(height(root.left) - height(root.right)) <= 1 and isBalanced(root.left) and isBalanced(root.right)
```

## The best way: the key idea

[[cost O(n) | O(height)]]

Work from the bottom up. Each call returns the height of its part, or -1 if a problem was found there. A -1 is handed up at once.

## The solution, step by step

1. An empty side has height 0.
1. Get the height of the left side. If it is -1, return -1.
1. The same for the right side.
1. If they differ by more than 1, return -1.
1. Otherwise return 1 plus the larger one.

## The full code

```js
function isBalanced(root) {
  const height = n => { // -1 means: not balanced
    if (!n) return 0;
    const left = height(n.left);
    if (left < 0) return -1;
    const right = height(n.right);
    if (right < 0 || Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  };
  return height(root) >= 0;
}
```

```py
def isBalanced(root):
    def height(n):  # -1 means: not balanced
        if not n:
            return 0
        left = height(n.left)
        if left < 0:
            return -1
        right = height(n.right)
        if right < 0 or abs(left - right) > 1:
            return -1
        return 1 + max(left, right)

    return height(root) >= 0
```

```cpp
int height(TreeNode* n) { // -1 means: not balanced
    if (!n) return 0;
    int left = height(n->left);
    if (left < 0) return -1;
    int right = height(n->right);
    if (right < 0 || abs(left - right) > 1) return -1;
    return 1 + max(left, right);
}
bool isBalanced(TreeNode* root) {
    return height(root) >= 0;
}
```

## Walk through an example

Take `[1, 2, 2, 3, 3, null, null, 4, 4]`.
1. The 4s have height 1. The left 3 has height 2, the other 3 has height 1.
1. The left 2 has sides 2 and 1: fine, height 3.
1. The right 2 has height 1.
1. At the root, 3 and 1 differ by 2. Return -1, so the answer is false.

## Why it works, and what it costs

Each node is visited once: O(n). The memory is the height of the tree.

## What stays true at every step

A call returns the true height of its part, or -1 exactly if some node inside is not balanced.

## Common mistakes

- Checking only the root.
- Comparing the longest with the shortest way in the whole tree. That is a different and stricter question.
- Measuring the right side although the left already failed.

## An input that breaks a tempting shortcut

`[1, 2, 2, 3, null, null, 3, 4, null, null, 4]`. At the root both sides have height 3, so a check of the root alone says true. The right answer is **false**: each 2 has heights 2 and 0.

## What the interviewer asks next

- **Why do databases care?** A lookup costs as many steps as the tree is high. Balance keeps that near log n.
- **How do you repair it?** With rotations, as in AVL and red-black trees. Know the idea; nobody asks for the code.

## Remember this

If you need two facts, return both from one walk.

## Similar problems to practise

- [Maximum Depth of Binary Tree](/problems/maximum-depth-of-binary-tree) (easy). Only the height.
- [Diameter of Binary Tree](/problems/diameter-of-binary-tree) (easy). The same walk from the bottom up, with another question.
- [Minimum Depth of Binary Tree](https://leetcode.com/problems/minimum-depth-of-binary-tree/) (easy). Careful with nodes that have only one child.
