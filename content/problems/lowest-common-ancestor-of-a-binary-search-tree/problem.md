## The problem

You are given `root`, the top node of a **binary search tree**, and two nodes `p` and `q` in this tree. In a binary search tree, all values to the left of a node are smaller than it, and all values to the right are larger.

Return the **lowest common ancestor** of p and q. This is the lowest node in the tree that has both p and q in its subtree. A node also belongs to its own subtree, so p itself can be the answer if q lies below it.

## Examples

### Example 1

[[example 1]]

2 is on the left of 6 and 8 is on the right, so their ways separate at 6.

### Example 2

[[example 2]]

4 lies below 2, so 2 itself is the answer.

## Limits

- 2 ≤ number of nodes ≤ 100,000
- all values are different
- p ≠ q and both exist

[[try-first]]

## Understand it first

Imagine that you search for p and for q, both starting at the root. At first both searches take the same way. At some node they separate: one goes left and the other goes right. This is exactly the lowest common ancestor, because one step lower you would lose one of the two.

## The limit that decides

It is a search tree, so the values show the way.

## Start simple: brute force

[[cost O(n) | O(h)]]

Ignore the order of the values and use the general solution for binary trees, which looks at all the nodes: O(n). It is correct, but it does not use what the search tree offers.

```js
function lowestCommonAncestor(root, p, q) {
  const find = node => {
    if (!node || node === p || node === q) return node;
    const left = find(node.left), right = find(node.right);
    return left && right ? node : left || right;
  };
  return find(root);
}
```

## The best way: the key idea

[[cost O(h) | O(1)]]

The values tell you the direction without searching. If both values are smaller than the current node, both nodes are on the left. If both are larger, both are on the right. In any other case, the ways separate here, or the current node is one of the two. In both cases you have found the answer.

## The solution, step by step

1. Start at the root.
1. If p and q are both smaller than the node, go to the left child.
1. If p and q are both larger than the node, go to the right child.
1. Otherwise return the current node.

## The full code

```js
function lowestCommonAncestor(root, p, q) {
  let node = root;
  while (true) {
    if (p.val < node.val && q.val < node.val) node = node.left;
    else if (p.val > node.val && q.val > node.val) node = node.right;
    else return node; // they split here
  }
}
```

```py
def lowestCommonAncestor(root, p, q):
    node = root
    while True:
        if p.val < node.val and q.val < node.val:
            node = node.left
        elif p.val > node.val and q.val > node.val:
            node = node.right
        else:
            return node  # they split here
```

```cpp
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    TreeNode* node = root;
    while (true) {
        if (p->val < node->val && q->val < node->val) node = node->left;
        else if (p->val > node->val && q->val > node->val) node = node->right;
        else return node; // they split here
    }
}
```

## Walk through an example

In the tree of the examples, look for p = 3 and q = 5.
1. Node 6: both are smaller. Go left.
1. Node 2: both are larger. Go right.
1. Node 4: 3 is smaller and 5 is larger. They separate here. Return 4.

## Why it works, and what it costs

You walk down one single path: O(h) time, which is about log n in a balanced tree. No recursion is needed: O(1) memory.

## What stays true at every step

As long as both values lie on the same side, so does everything the two have in common. At the first node where they part, or which is one of the two itself, no lower node can contain both.

## Common mistakes

- Assuming that p is smaller than q. They may come in any order. The three cases above work for both.
- Forgetting that a node can be its own ancestor. The "otherwise" case covers it.

## An input that breaks a tempting shortcut

`root = [2,1,3]`, `p = 2`, `q = 1`. If you check only `p < node < q`, you depend on p being the smaller one, and the case that the node **is** one of the two is missing. The right answer is **2**.

## What the interviewer asks next

- **One of the two may be missing?** Search for it afterwards below the result.
- **Why no recursion?** There is only one way down. A loop is enough.

## Remember this

In a search tree, the common ancestor is the first node whose value lies between the two.

## Similar problems to practise

- [Lowest Common Ancestor of a Binary Tree](/problems/lowest-common-ancestor-of-a-binary-tree) (medium). No order to help you.
- [Search in a Binary Search Tree](/problems/search-in-a-binary-search-tree) (easy). One value, one path.
- [Insert into a Binary Search Tree](https://leetcode.com/problems/insert-into-a-binary-search-tree/) (medium). Walk down, then attach.
- [Closest Binary Search Tree Value](https://leetcode.com/problems/closest-binary-search-tree-value/) (easy). Walk down, keep the nearest.
