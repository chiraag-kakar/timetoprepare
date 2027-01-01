## The problem

Stand to the right of a binary tree and look at it. On each level you see only one node, because it hides the others. Return the values that you see, from top to bottom.

## Examples

### Example 1

[[example 1]]

On the last level, 4 hides 5.

### Example 2

[[example 2]]

The right side has nothing below 3. So you see 4, which is on the left side.

## Limits

- 0 ≤ number of nodes ≤ 100

[[try-first]]

## Understand it first

“From the right” sounds as if you should always go to the right child. But the second example shows that this is wrong. What you see is the last node of each **level**.

## The limit that decides

Only 100 nodes, so speed does not matter. The interviewer watches whether you see that the left side can be visible.

## Start simple: brute force

[[cost O(n²) | O(n)]]

For every depth, walk over the whole tree and remember the last node at that depth. In a deep tree this repeats the walk many times.

```js
function rightSideView(root) {
  const out = [];
  for (let depth = 0; ; depth++) {
    let last;
    const go = (n, d) => {
      if (!n) return;
      if (d === depth) last = n.val;
      go(n.left, d + 1);
      go(n.right, d + 1);
    };
    go(root, 0);
    if (last === undefined) return out;
    out.push(last);
  }
}
```

```py
def rightSideView(root):
    last = {}
    def go(n, d):
        if n:
            last[d] = n.val
            go(n.left, d + 1)
            go(n.right, d + 1)
    go(root, 0)
    return [last[d] for d in sorted(last)]
```

## The best way: the key idea

[[cost O(n) | O(width)]]

Go through the tree level by level. The last node of a level is the one you see.

## The solution, step by step

1. Begin with a level that holds only the root.
1. Note the value of its last node.
1. Collect all children from left to right. They are the next level.
1. Stop when a level is empty.

## The full code

```js
function rightSideView(root) {
  const seen = [];
  let level = root ? [root] : [];
  while (level.length) {
    seen.push(level[level.length - 1].val);
    const next = [];
    for (const n of level) {
      if (n.left) next.push(n.left);
      if (n.right) next.push(n.right);
    }
    level = next;
  }
  return seen;
}
```

```py
def rightSideView(root):
    seen = []
    level = [root] if root else []
    while level:
        seen.append(level[-1].val)
        level = [child for n in level for child in (n.left, n.right) if child]
    return seen
```

```cpp
vector<int> rightSideView(TreeNode* root) {
    vector<int> seen;
    vector<TreeNode*> level;
    if (root) level.push_back(root);
    while (!level.empty()) {
        seen.push_back(level.back()->val);
        vector<TreeNode*> next;
        for (auto n : level) {
            if (n->left) next.push_back(n->left);
            if (n->right) next.push_back(n->right);
        }
        level = next;
    }
    return seen;
}
```

## Walk through an example

Take `[1, 2, 3, 4]`.
1. Level 1: 1. Note 1.
1. Level 2: 2, 3. Note 3.
1. Level 3: 4. Note 4.
1. The answer is `[1, 3, 4]`.

## Why it works, and what it costs

Each node is in exactly one level: O(n). The memory is the widest level.

## What stays true at every step

At the start of each round, `level` holds all nodes of one depth, from left to right.

## Common mistakes

- Following only right children.
- Mixing up the order when collecting the children.
- Forgetting the empty tree.

## An input that breaks a tempting shortcut

`[1, 2, 3, 4]`. Following only right children gives `[1, 3]`. The right answer is **[1, 3, 4]**.

## What the interviewer asks next

- **With recursion?** Visit the right child first, and note a node if its depth is new.
- **The left side view?** Take the first node of each level.

## Remember this

Anything about levels: go level by level.

## Similar problems to practise

- [Binary Tree Level Order Traversal](/problems/binary-tree-level-order-traversal) (medium). Keep the whole level.
- [Find Bottom Left Tree Value](https://leetcode.com/problems/find-bottom-left-tree-value/) (medium). The first node of the last level.
- [Populating Next Right Pointers](https://leetcode.com/problems/populating-next-right-pointers-in-each-node/) (medium). Connect the nodes of a level.
