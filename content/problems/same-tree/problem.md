## The problem

You are given the root nodes of two binary trees, `p` and `q`. Return `true` if the two trees are the same, otherwise `false`.

Two trees are the same if they have exactly the same shape, and the nodes in the same places have the same values. Both trees may be empty, and two empty trees are the same.

## Examples

### Example 1

[[example 1]]

Shape and values are equal.

### Example 2

[[example 2]]

The value 2 is the left child in one tree and the right child in the other, so the shapes are different.

## Limits

- 0 ≤ number of nodes in each tree ≤ 100

[[try-first]]

## Understand it first

Put one finger on the root of each tree, and move both fingers in the same way: both left, both right. At each stop, compare. As soon as one finger finds a node where the other one finds nothing, or the values differ, the trees are different.

## The limit that decides

Only 100 nodes: clarity counts.

## Start simple: brute force

[[cost O(n) | O(n)]]

Write each tree as text, for example in the order root, left, right, with a sign for each empty place, and compare the two texts. This works, but it needs memory for both texts.

```js
function isSameTree(p, q) {
  const write = node => (node ? `(${node.val}${write(node.left)}${write(node.right)})` : '#');
  return write(p) === write(q);
}
```

## The best way: the key idea

[[cost O(n) | O(h)]]

Two trees are the same if **three** things are true: the root values are equal, the left subtrees are the same, and the right subtrees are the same. The last two are the same question for smaller trees, so call the function for them.

## The solution, step by step

1. If both nodes are empty, return true.
1. If only one of them is empty, or their values differ, return false.
1. Return true only if the left children are the same **and** the right children are the same.

## The full code

```js
function isSameTree(p, q) {
  const same = (a, b) => {
    if (!a && !b) return true;
    if (!a || !b || a.val !== b.val) return false;
    return same(a.left, b.left) && same(a.right, b.right);
  };
  return same(p, q);
}
```

```py
def isSameTree(p, q):
    def same(a, b):
        if not a and not b:
            return True
        if not a or not b or a.val != b.val:
            return False
        return same(a.left, b.left) and same(a.right, b.right)

    return same(p, q)
```

```cpp
bool isSameTree(TreeNode* p, TreeNode* q) {
    if (!p && !q) return true;
    if (!p || !q || p->val != q->val) return false;
    return isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
}
```

## Walk through an example

Compare 1 with the left child 2, and 1 with the right child 2.
1. The roots: both have the value 1. Go on.
1. The left children: the first tree has a 2, the second has nothing. One is empty, so return false.
1. The result for the whole tree is false. The right side is not checked any more.

## Why it works, and what it costs

Each pair of nodes is compared at most once: O(n) time for the smaller tree. The recursion uses O(h) memory.

## What stays true at every step

A call says yes exactly if both trees have the same shape and the same values from here on. For this, both nodes must exist together, and both pairs of children must be the same.

## Common mistakes

- Testing "one is empty" before "both are empty". Then two empty trees would count as different.
- Comparing the values before checking for empty nodes, which crashes.
- Using a text without a sign for empty places. The two trees in example 2 would then give the same text.

## An input that breaks a tempting shortcut

`p = [1,2]`, `q = [1,null,2]`. Both give 1, 2 if you simply write down the values. The right answer is **false**, because the 2 hangs on different sides. The shape counts, too.

## What the interviewer asks next

- **The children may be swapped?** Compare both ways. This makes more calls.
- **Many comparisons of large trees?** Give each part a hash and compare the numbers.

## Remember this

Walk through both trees at the same time, and handle the empty nodes first.

## Similar problems to practise

- [Subtree of Another Tree](/problems/subtree-of-another-tree) (easy). Try this at every node.
- [Symmetric Tree](/problems/symmetric-tree) (easy). Compare left with right, mirrored.
- [Leaf-Similar Trees](https://leetcode.com/problems/leaf-similar-trees/) (easy). Compare only the leaves.
- [Merge Two Binary Trees](https://leetcode.com/problems/merge-two-binary-trees/) (easy). Walk both and add.
