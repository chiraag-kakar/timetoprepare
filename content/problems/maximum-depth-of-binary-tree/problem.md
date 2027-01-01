## The problem

You are given `root`, the top node of a binary tree. Each node has a value and up to two children, `left` and `right`.

Return the **maximum depth** of the tree. This is the number of nodes on the longest way from the root down to a leaf. A leaf is a node without children. An empty tree has the depth 0.

## Examples

### Example 1

[[example 1]]

The longest way is 3 → 20 → 15 (or 7), which has three nodes.

### Example 2

[[example 2]]

The root has only a right child, so the longest way has two nodes.

## Limits

- 0 ≤ number of nodes ≤ 10,000

[[try-first]]

## Understand it first

Ask the root: "How deep are you?" It cannot see the bottom, but it can ask its two children the same question. If the left child answers 1 and the right child answers 2, then the root's depth is the larger answer plus one for itself. Each child does exactly the same. This is **recursion**: solve the problem for a node by trusting the answers for its children.

## The limit that decides

Up to 10,000 nodes in one chain: recursion can reach its limit.

## Start simple: brute force

[[cost O(n) | O(n)]]

Go through the tree level by level with a queue, and count the levels. It takes O(n) time, but the queue may hold an entire level, which can be half of all the nodes.

```js
function maxDepth(root) {
  let level = root ? [root] : [], depth = 0;
  while (level.length) {
    depth++;
    level = level.flatMap(node => [node.left, node.right]).filter(Boolean);
  }
  return depth;
}
```

```py
from collections import deque

def maxDepth(root):
    depth, queue = 0, deque([root] if root else [])
    while queue:
        depth += 1
        for _ in range(len(queue)):
            node = queue.popleft()
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
    return depth
```

```cpp
int maxDepth(TreeNode* root) {
    int depth = 0;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        depth++;
        for (int left = q.size(); left > 0; left--) {
            TreeNode* node = q.front();
            q.pop();
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
    }
    return depth;
}
```

## The best way: the key idea

[[cost O(n) | O(h)]]

The depth of a node is 1 + the larger depth of its two children. The end of the recursion is the **empty node**, whose depth is 0. With this end, you do not need special cases for leaves or for nodes with one child.

## The solution, step by step

1. If the node is empty, return 0.
1. Calculate the depth of the left subtree.
1. Calculate the depth of the right subtree.
1. Return 1 + the larger of the two.

## The full code

```js
function maxDepth(root) {
  const depth = node => (node ? 1 + Math.max(depth(node.left), depth(node.right)) : 0);
  return depth(root);
}
```

```py
def maxDepth(root):
    def depth(node):
        if not node:
            return 0
        return 1 + max(depth(node.left), depth(node.right))

    return depth(root)
```

```cpp
int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}
```

## Walk through an example

Take the root 3 with the children 9 and 20, where 20 has the children 15 and 7.
1. depth(9): both children are empty, so 1 + 0 = 1.
1. depth(15) = 1 and depth(7) = 1.
1. depth(20) = 1 + max(1, 1) = 2.
1. depth(3) = 1 + max(1, 2) = 3.

## Why it works, and what it costs

Each node is visited once: O(n) time. The waiting function calls need O(h) memory, where h is the height of the tree. In a balanced tree h is about log n. In a tree that is just one long line, it is n.

## What stays true at every step

Every call returns the right depth of **its** tree. The longest way down goes through one of the two children, so it is 1 longer than the longer of the two. The empty tree with 0 is the ground on which everything stands.

## Common mistakes

- Ending the recursion at leaves. Then a node with only one child calls the function with an empty node, and the program crashes.
- Forgetting the + 1 for the node itself.

## An input that breaks a tempting shortcut

The tree `[1,null,2,null,3]`: only one way down. If you take the **smaller** of the two depths by mistake, or stop at a node with one child, you find 1. The right answer is **3**. A tree with one arm finds such errors, a full one does not.

## What the interviewer asks next

- **The smallest depth?** Level by level, and stop at the first leaf.
- **Without recursion?** A queue, and count the levels.

## Remember this

In a tree, ask yourself: "If my children gave me their answers, how would I calculate mine?"

## Similar problems to practise

- [Minimum Depth of Binary Tree](https://leetcode.com/problems/minimum-depth-of-binary-tree/) (easy). Careful: a node with one child is not a leaf.
- [Same Tree](/problems/same-tree) (easy). Recurse on two trees at once.
- [Symmetric Tree](/problems/symmetric-tree) (easy). Two at once, mirrored.
- [Invert Binary Tree](/problems/invert-binary-tree) (easy). Swap the children on the way.
- [Balanced Binary Tree](/problems/balanced-binary-tree) (easy). Return the depth, or -1 if already broken.
- [Path Sum](/problems/path-sum) (easy). Carry the remaining sum downward.
