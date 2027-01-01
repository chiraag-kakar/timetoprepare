## The problem

You have the root of a binary tree. Return `true` if the left side is the mirror image of the right side.

## Examples

### Example 1

[[example 1]]

Left has 3 and 4, right has 4 and 3.

### Example 2

[[example 2]]

Both 3s are right children. In a mirror, one of them would be a left child.

## Limits

- 1 ≤ number of nodes ≤ 1,000

[[try-first]]

## Understand it first

Put one finger on the left child of the root and one on the right child. Now move both at the same time, but in opposite directions. At every step both fingers must see the same thing.

## The limit that decides

The tree can be 1,000 levels deep if it is a chain. Recursion is fine here. With a million nodes, use a queue of pairs.

## Start simple: brute force

[[cost O(n) | O(n)]]

Build a mirrored copy of the tree and check whether it is equal to the original. It is right, but it builds a tree only to throw it away.

```js
function isSymmetric(root) {
  const turn = n => n && { val: n.val, left: turn(n.right), right: turn(n.left) };
  const write = n => n ? `(${n.val} ${write(n.left)} ${write(n.right)})` : '.';
  return write(root) === write(turn(root));
}
```

```py
def isSymmetric(root):
    def write(n, flip):
        if not n:
            return "."
        a, b = (n.right, n.left) if flip else (n.left, n.right)
        return "(%d %s %s)" % (n.val, write(a, flip), write(b, flip))
    return write(root, False) == write(root, True)
```

## The best way: the key idea

[[cost O(n) | O(height)]]

Write a function with **two** nodes. They mirror each other if the values are equal, if the outer children mirror each other, and if the inner children mirror each other.

## The solution, step by step

1. If one of the two is missing, they fit only if both are missing.
1. Compare the values.
1. Compare left of `a` with right of `b`.
1. Compare right of `a` with left of `b`.

## The full code

```js
function isSymmetric(root) {
  const mirror = (a, b) => {
    if (!a || !b) return a === b;
    return a.val === b.val && mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return mirror(root.left, root.right);
}
```

```py
def isSymmetric(root):
    def mirror(a, b):
        if not a or not b:
            return a is b
        return a.val == b.val and mirror(a.left, b.right) and mirror(a.right, b.left)

    return mirror(root.left, root.right)
```

```cpp
bool mirror(TreeNode* a, TreeNode* b) {
    if (!a || !b) return a == b;
    return a->val == b->val && mirror(a->left, b->right) && mirror(a->right, b->left);
}
bool isSymmetric(TreeNode* root) {
    return mirror(root->left, root->right);
}
```

## Walk through an example

Take `[1, 2, 2, 3, 4, 4, 3]`.
1. 2 and 2 are equal.
1. Outer children: 3 and 3.
1. Inner children: 4 and 4.
1. Below them nothing. The answer is true.

## Why it works, and what it costs

Each node is visited once: O(n). The calls wait on top of each other, as many as the tree is high.

## What stays true at every step

At every call, `a` and `b` are at mirrored places.

## Common mistakes

- Checking whether the reading order of the values is the same backwards. Different trees can give the same order.
- Comparing left with left.
- Forgetting the case that only one child is missing.

## An input that breaks a tempting shortcut

`[1, 2, 2, 2, null, 2]`. In the order left, root, right the values are 2, 2, 1, 2, 2. That reads the same backwards, so the shortcut says true. The right answer is **false**: both lower 2s are left children.

## What the interviewer asks next

- **Without recursion?** Use a queue, and always put two nodes in and take two out.
- **A tree in which a node can have many children?** Compare the lists of children from opposite ends.

## Remember this

When two places belong together, write a function with two nodes.

## Similar problems to practise

- [Same Tree](/problems/same-tree) (easy). Two trees side by side, without the mirror.
- [Invert Binary Tree](/problems/invert-binary-tree) (easy). Build the mirror image.
- [Subtree of Another Tree](/problems/subtree-of-another-tree) (easy). Start the comparison at every node.
