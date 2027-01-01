## The problem

A **path** in a binary tree is a sequence of nodes in which every two neighbouring nodes are connected by an edge. No node may appear more than once. A path does not have to go through the root, and it may consist of a single node.

The **path sum** is the sum of the values of all nodes on the path. You are given `root`. Return the largest path sum of any path that has at least one node. The values may be negative.

## Examples

### Example 1

[[example 1]]

The path 2 → 1 → 3 has the sum 6.

### Example 2

[[example 2]]

The path 15 → 20 → 7 has the sum 42. Including -10 would only make it smaller.

## Limits

- 1 ≤ number of nodes ≤ 30,000
- -1000 ≤ Node.val ≤ 1000

[[try-first]]

## Understand it first

As with the diameter, every path has a highest node, where it bends. For a given highest node, the best path takes the best way down on the left, the node, and the best way down on the right. The new part is negative numbers: if a way down gives a negative sum, it is better **not to go there at all**.

## The limit that decides

Values can be negative, so an arm may be worth nothing. All of them may be negative.

## Start simple: brute force

[[cost O(n²) | O(h)]]

For each node, calculate the best way down on both sides from scratch. The same subtrees are read again for each ancestor: O(n²).

```js
function maxPathSum(root) {
  const down = node =>
    node ? Math.max(0, node.val + Math.max(down(node.left), down(node.right))) : 0;
  const solve = node => {
    if (!node) return -Infinity;
    const here = node.val + down(node.left) + down(node.right);
    return Math.max(here, solve(node.left), solve(node.right));
  };
  return solve(root);
}
```

```py
def maxPathSum(root):
    def down(node):  # best sum of a path that starts here and goes down
        if not node:
            return 0
        return max(0, node.val + max(down(node.left), down(node.right)))

    best, stack = root.val, [root]
    while stack:
        node = stack.pop()
        best = max(best, node.val + down(node.left) + down(node.right))
        stack += [child for child in (node.left, node.right) if child]
    return best
```

```cpp
int down(TreeNode* node) { // best sum of a path that starts here and goes down
    if (!node) return 0;
    return max(0, node->val + max(down(node->left), down(node->right)));
}

int maxPathSum(TreeNode* root) {
    int best = root->val;
    vector<TreeNode*> stack = {root};
    while (!stack.empty()) {
        TreeNode* node = stack.back();
        stack.pop_back();
        best = max(best, node->val + down(node->left) + down(node->right));
        for (TreeNode* child : {node->left, node->right}) if (child) stack.push_back(child);
    }
    return best;
}
```

## The best way: the key idea

[[cost O(n) | O(h)]]

One walk from the bottom to the top. The function `gain(node)` returns the best sum of a path that **starts at this node and goes down on one side**. That is what the parent can use. At the same time, record in `best` the complete path that bends at this node, with both sides. Replace each negative gain with 0, which means "do not use this side".

## The solution, step by step

1. Set best to minus infinity.
1. gain(node): for an empty node, return 0.
1. left = the larger of 0 and gain(left child). right = the larger of 0 and gain(right child).
1. Update best with left + node value + right.
1. Return node value + the larger of left and right.
1. After calling gain(root), return best.

## The full code

```js
function maxPathSum(root) {
  let best = -Infinity;
  const gain = node => {
    if (!node) return 0;
    const left = Math.max(0, gain(node.left)); // drop negative branches
    const right = Math.max(0, gain(node.right));
    best = Math.max(best, left + node.val + right);
    return node.val + Math.max(left, right);
  };
  gain(root);
  return best;
}
```

```py
def maxPathSum(root):
    best = float('-inf')

    def gain(node):
        nonlocal best
        if not node:
            return 0
        left = max(0, gain(node.left))  # drop negative branches
        right = max(0, gain(node.right))
        best = max(best, left + node.val + right)
        return node.val + max(left, right)

    gain(root)
    return best
```

```cpp
int gain(TreeNode* node, int& best) {
    if (!node) return 0;
    int left = max(0, gain(node->left, best)); // drop negative branches
    int right = max(0, gain(node->right, best));
    best = max(best, left + node->val + right);
    return node->val + max(left, right);
}

int maxPathSum(TreeNode* root) {
    int best = INT_MIN;
    gain(root, best);
    return best;
}
```

## Walk through an example

Take -10 with the children 9 and 20, where 20 has 15 and 7.
1. gain(9) = 9, best = 9.
1. gain(15) = 15, best = 15. gain(7) = 7.
1. At 20: best = 15 + 20 + 7 = 42. Return 20 + 15 = 35.
1. At -10: 9 - 10 + 35 = 34, which is not better. The answer is 42.

## Why it works, and what it costs

Each node is visited once: O(n) time. The recursion needs O(h) memory.

## What stays true at every step

There are two different numbers at each node. **Returned** is the best way that goes down on **one** side, because the parent can only continue such a way. **Recorded** is the best way that turns here, with both sides. Each path has exactly one highest node, so it is recorded exactly once.

## Common mistakes

- Starting best at 0. If all values are negative, such as a single node -3, the answer must be -3, because the path cannot be empty.
- Returning the path with both sides to the parent. A path cannot split.
- Forgetting to replace negative gains with 0.

## An input that breaks a tempting shortcut

The tree `[-3,-2,-5]`: only negative values. If `best` begins with 0, you return 0, a path without any node. The right answer is **-2**. So begin with minus infinity.

## What the interviewer asks next

- **Return the way?** Store the top node and the direction of each arm.
- **Only from leaf to leaf?** Then you may not drop negative arms.

## Remember this

Return one arm to the parent, record both arms for the answer, and drop arms that hurt.

## Similar problems to practise

- [Diameter of Binary Tree](/problems/diameter-of-binary-tree) (easy). The easier warm-up.
- [Path Sum III](/problems/path-sum-iii) (medium). Downward paths with an exact sum: prefix sums.
- [Longest ZigZag Path in a Binary Tree](https://leetcode.com/problems/longest-zigzag-path-in-a-binary-tree/) (medium). Return two numbers, one per direction.
- [Sum Root to Leaf Numbers](https://leetcode.com/problems/sum-root-to-leaf-numbers/) (medium). Values flow down instead of up.
- [Maximum Sum BST in Binary Tree](https://leetcode.com/problems/maximum-sum-bst-in-binary-tree/) (hard). Return min, max, sum and validity together.
