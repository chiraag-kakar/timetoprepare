## The problem

You are given `root`, the top node of a binary tree. Decide whether it is a **valid binary search tree**, and return `true` or `false`.

A binary search tree is valid if all of this holds for every node:

- **All** values in its left subtree are smaller than the value of the node.
- **All** values in its right subtree are larger than the value of the node.
- Both subtrees are valid binary search trees themselves.

Equal values are not allowed.

## Examples

### Example 1

[[example 1]]

1 is smaller than 2, and 3 is larger than 2.

### Example 2

[[example 2]]

The root is 5, but its right child is 4, which is smaller.

## Limits

- 1 ≤ number of nodes ≤ 10,000
- -2^31 ≤ Node.val ≤ 2^31 - 1

[[try-first]]

## Understand it first

The typical mistake is to compare each node only with its two children. Look at 5 with the right child 7, and let 7 have the left child 3. Each child is on the correct side of its parent. But 3 stands in the right subtree of 5, where everything must be larger than 5. So a node has to obey not only its parent, but **all nodes above it**.

## The limit that decides

Values may be the smallest and largest 32-bit numbers, so fixed limits such as -2³¹ are dangerous.

## Start simple: brute force

[[cost O(n²) | O(h)]]

For each node, find the largest value in its left subtree and the smallest in its right subtree, and compare. Many nodes are read again and again: O(n²).

```js
function isValidBST(root) {
  const values = node => (node ? [...values(node.left), node.val, ...values(node.right)] : []);
  const ok = node =>
    !node ||
    (values(node.left).every(x => x < node.val) &&
      values(node.right).every(x => x > node.val) &&
      ok(node.left) && ok(node.right));
  return ok(root);
}
```

## A better way

[[cost O(n) | O(n)]]

Walk through the tree in the order left, node, right (inorder). In a valid search tree, this gives the values in rising order. Write them into a list and check that each one is larger than the one before. This is O(n) time and O(n) memory.

```js
function isValidBST(root) {
  const list = [];
  const walk = node => {
    if (!node) return;
    walk(node.left);
    list.push(node.val);
    walk(node.right);
  };
  walk(root);
  return list.every((x, i) => i === 0 || list[i - 1] < x);
}
```

## The best way: the key idea

[[cost O(n) | O(h)]]

Give each node the **range** in which its value must lie. The root may have any value. When you go left, the node becomes the new upper limit. When you go right, it becomes the new lower limit. So each node carries the rules of all its ancestors in just two numbers.

## The solution, step by step

1. ok(node, low, high): an empty node is always fine, so return true.
1. If the value is not larger than low, or not smaller than high, return false.
1. Check the left child with the range (low, value).
1. Check the right child with the range (value, high).
1. Start with minus infinity and plus infinity.

## The full code

```js
function isValidBST(root) {
  const ok = (node, low, high) => {
    if (!node) return true;
    if (node.val <= low || node.val >= high) return false;
    return ok(node.left, low, node.val) && ok(node.right, node.val, high);
  };
  return ok(root, -Infinity, Infinity);
}
```

```py
def isValidBST(root):
    def ok(node, low, high):
        if not node:
            return True
        if not low < node.val < high:
            return False
        return ok(node.left, low, node.val) and ok(node.right, node.val, high)

    return ok(root, float('-inf'), float('inf'))
```

```cpp
bool ok(TreeNode* node, long long low, long long high) {
    if (!node) return true;
    if (node->val <= low || node->val >= high) return false;
    return ok(node->left, low, node->val) && ok(node->right, node->val, high);
}

bool isValidBST(TreeNode* root) {
    return ok(root, LLONG_MIN, LLONG_MAX);
}
```

## Walk through an example

Take 5 with the right child 7, which has the left child 3.
1. 5 in (-∞, ∞): fine.
1. 7 in (5, ∞): fine.
1. 3 in (5, 7): 3 is not larger than 5. Return false.

## Why it works, and what it costs

Each node is checked once: O(n) time. The recursion needs O(h) memory.

## What stays true at every step

Each node knows the open interval in which its value must lie. The limits come from **all** nodes above it and not only from its parent. This is exactly what the definition demands.

## Common mistakes

- Comparing only with the direct children.
- Allowing equal values. The comparisons must be strict.
- Using the smallest and largest int as the first limits in C++ or Java. A node may have exactly this value. Use a 64-bit type or empty limits.

## An input that breaks a tempting shortcut

`root = [5,4,6,null,null,3,7]`. Each child fits its parent: 4 < 5, 6 > 5, 3 < 6, 7 > 6. But the 3 stands to the right of the 5. The right answer is **false**. Equal values are not allowed either, and the limits must work for the smallest number.

## What the interviewer asks next

- **With an inorder walk?** Each value must be larger than the one before.
- **Equal values are allowed on the left?** Change the comparison on that side only. Ask first.

## Remember this

Do not ask "is it right for its parent?", but "is it inside the range that all its ancestors allow?"

## Similar problems to practise

- [Recover Binary Search Tree](https://leetcode.com/problems/recover-binary-search-tree/) (medium). Find the two places where inorder drops.
- [Minimum Absolute Difference in BST](https://leetcode.com/problems/minimum-absolute-difference-in-bst/) (easy). Compare neighbours in inorder.
- [Kth Smallest Element in a BST](/problems/kth-smallest-element-in-a-bst) (medium). Stop inorder at the k-th node.
- [Trim a Binary Search Tree](https://leetcode.com/problems/trim-a-binary-search-tree/) (medium). Use the limits to cut whole branches.
- [Range Sum of BST](https://leetcode.com/problems/range-sum-of-bst/) (easy). Skip branches outside the range.
- [Search in a Binary Search Tree](/problems/search-in-a-binary-search-tree) (easy). The simplest use of the ordering.
