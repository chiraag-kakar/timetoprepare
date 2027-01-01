## The problem

In a search tree, everything on the left of a node is smaller, and everything on the right is larger. Return the node with the value `val`, with everything below it, or `null` if there is none.

## Examples

### Example 1

[[example 1]]

The node 2 with its children 1 and 3.

### Example 2

[[example 2]]

5 is not in the tree.

## Limits

- 1 ≤ number of nodes ≤ 5,000
- All values are different

[[try-first]]

## Understand it first

It is binary search, but the middle was chosen in advance: it is the root.

## The limit that decides

The limit does not say that the tree is balanced. Mention it.

## Start simple: brute force

[[cost O(n) | O(height)]]

Look at all nodes, as in any tree. This ignores the order.

```py
def searchBST(root, val):
    if not root or root.val == val:
        return root
    return searchBST(root.left, val) or searchBST(root.right, val)
```

## The best way: the key idea

[[cost O(height) | O(1)]]

Compare the value with the node. If it is smaller, it can only be on the left. If it is larger, only on the right. So you walk one single way down.

## The solution, step by step

1. While there is a node and it has another value, go left or right.
1. Return where you stopped: the node or null.

## The full code

```js
function searchBST(root, val) {
  while (root && root.val !== val) root = val < root.val ? root.left : root.right;
  return root;
}
```

```py
def searchBST(root, val):
    while root and root.val != val:
        root = root.left if val < root.val else root.right
    return root
```

```cpp
TreeNode* searchBST(TreeNode* root, int val) {
    while (root && root->val != val) root = val < root->val ? root->left : root->right;
    return root;
}
```

## Walk through an example

Tree `[4, 2, 7, 1, 3]`, search 2. 2 < 4: go left. 2 = 2: return this node.

## Why it works, and what it costs

At most one step per level. A balanced tree with 5,000 nodes has about 13 levels. A chain has 5,000.

## What stays true at every step

If the value is in the tree, it is below or at the node where you stand.

## Common mistakes

- Saying O(log n) without adding “if the tree is balanced”.
- Visiting both sides.

## An input that breaks a tempting shortcut

A chain 1, 2, 3, …, 5,000 to the right. People promise O(log n). The right answer is **5,000 steps** for the last value.

## What the interviewer asks next

- **The next larger value?** Each time you go left, remember the node. The last one remembered is the answer.
- **Why do databases not use this tree?** Each step would be a read from disk. A B-tree has hundreds of children per node, and 3 or 4 levels are enough.

## Remember this

Compare, and go one way.

## Similar problems to practise

- [Insert into a Binary Search Tree](https://leetcode.com/problems/insert-into-a-binary-search-tree/) (medium). Walk to the empty place.
- [Delete Node in a BST](https://leetcode.com/problems/delete-node-in-a-bst/) (medium). Three cases.
- [Validate Binary Search Tree](/problems/validate-binary-search-tree) (medium). Is it a search tree at all?
