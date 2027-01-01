## The problem

A binary tree can be written down as a list in different orders. **Preorder** writes the node first, then its left subtree, then its right subtree. **Inorder** writes the left subtree first, then the node, then the right subtree.

You are given two arrays, `preorder` and `inorder`, that describe the same tree. All values are different. Rebuild the tree and return its root.

## Examples

### Example 1

[[example 1]]

Preorder begins with 3, so 3 is the root. In inorder, 9 stands to the left of 3 and 15, 20, 7 stand to the right. So 9 is the left subtree, and the others form the right subtree.

### Example 2

[[example 2]]

There is only one node.

## Limits

- 1 ≤ preorder.length ≤ 3000
- inorder.length = preorder.length
- all values are different

[[try-first]]

## Understand it first

Each of the lists knows something the other one does not. Preorder tells you **who the root is**: always the first element. Inorder tells you **who is on the left and who is on the right** of this root. If you use both together, you can split the problem into two smaller ones of the same kind.

## The limit that decides

All values are different. Otherwise the tree would not be unique.

## Start simple: brute force

[[cost O(n²) | O(n²)]]

Take the first element of preorder as the root. Search for it in inorder. Cut both arrays into a left and a right part, and call the function for both. Searching and copying cost O(n) for each node: O(n²) in total.

```js
function buildTree(preorder, inorder) {
  const build = (pre, ino) => {
    if (!pre.length) return null;
    const at = ino.indexOf(pre[0]);
    return new TreeNode(
      pre[0],
      build(pre.slice(1, at + 1), ino.slice(0, at)),
      build(pre.slice(at + 1), ino.slice(at + 1))
    );
  };
  return build(preorder, inorder);
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Avoid both the searching and the copying. Store in a map **at which place each value stands in inorder**. And do not cut the arrays, but pass only two borders, lo and hi, for the part of inorder that belongs to the current subtree. The roots are read from preorder one after the other, with a counter that only moves forward.

## The solution, step by step

1. Create a map from value to its index in inorder. Set next = 0.
1. build(lo, hi): if lo > hi, there is no node here, so return null.
1. Create a node with the value preorder[next], and raise next.
1. mid = the index of this value in inorder.
1. The left child is build(lo, mid - 1). Then the right child is build(mid + 1, hi).
1. Return the node.

## The full code

```js
function buildTree(preorder, inorder) {
  const at = new Map(inorder.map((value, i) => [value, i]));
  let next = 0;
  const build = (lo, hi) => { // uses inorder[lo..hi]
    if (lo > hi) return null;
    const node = new TreeNode(preorder[next++]);
    const mid = at.get(node.val);
    node.left = build(lo, mid - 1);
    node.right = build(mid + 1, hi);
    return node;
  };
  return build(0, inorder.length - 1);
}
```

```py
def buildTree(preorder, inorder):
    at = {value: i for i, value in enumerate(inorder)}
    roots = iter(preorder)

    def build(lo, hi):  # uses inorder[lo..hi]
        if lo > hi:
            return None
        node = TreeNode(next(roots))
        mid = at[node.val]
        node.left = build(lo, mid - 1)
        node.right = build(mid + 1, hi)
        return node

    return build(0, len(inorder) - 1)
```

```cpp
TreeNode* build(vector<int>& preorder, unordered_map<int, int>& at, int& next, int lo, int hi) {
    if (lo > hi) return nullptr; // uses inorder[lo..hi]
    TreeNode* node = new TreeNode(preorder[next++]);
    int mid = at[node->val];
    node->left = build(preorder, at, next, lo, mid - 1);
    node->right = build(preorder, at, next, mid + 1, hi);
    return node;
}

TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
    unordered_map<int, int> at;
    for (int i = 0; i < (int)inorder.size(); i++) at[inorder[i]] = i;
    int next = 0;
    return build(preorder, at, next, 0, (int)inorder.size() - 1);
}
```

## Walk through an example

Take preorder [3, 9, 20, 15, 7] and inorder [9, 3, 15, 20, 7].
1. build(0, 4): the root is 3, at place 1 in inorder.
1. Left: build(0, 0): the next value is 9, at place 0. Both its sides are empty.
1. Right: build(2, 4): the next value is 20, at place 3.
1. Its left: build(2, 2) gives 15. Its right: build(4, 4) gives 7. The tree is complete.

## Why it works, and what it costs

Each node is created once, with one lookup in the map: O(n) time. The map needs O(n) memory.

## What stays true at every step

The next unused value in preorder is always the root of the part being built. Its place in inorder says how many values belong to the left. So the left side must be built **before** the right one, because it uses up the preorder first.

## Common mistakes

- Building the right subtree first. Preorder lists the left subtree directly after the root, so the counter would deliver the wrong values.
- Using this method when values are repeated. Then the place in inorder is not clear.

## An input that breaks a tempting shortcut

`preorder = [1,2]`, `inorder = [1,2]`. There is no left side here. If you do not stop at an empty range, the 2 is taken as the left child. The right answer is **[1,null,2]**. With equal values, the place in inorder would no longer be unique. That is why the question excludes them.

## What the interviewer asks next

- **From inorder and postorder?** The root stands at the end. Build the right side first.
- **From preorder and postorder?** Not unique if a node has only one child.

## Remember this

Preorder gives the root, inorder splits left from right.

## Similar problems to practise

- [Construct Binary Tree from Inorder and Postorder Traversal](https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/) (medium). Take roots from the end and build the right side first.
- [Construct Binary Search Tree from Preorder Traversal](https://leetcode.com/problems/construct-binary-search-tree-from-preorder-traversal/) (medium). Bounds replace the inorder list.
- [Convert Sorted Array to Binary Search Tree](https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/) (easy). The middle item is the root.
- [Maximum Binary Tree](https://leetcode.com/problems/maximum-binary-tree/) (medium). The root is the maximum.
- [Serialize and Deserialize Binary Tree](/problems/serialize-and-deserialize-binary-tree) (hard). Add null markers, so one list is enough.
