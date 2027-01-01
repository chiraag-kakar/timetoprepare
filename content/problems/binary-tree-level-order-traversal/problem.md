## The problem

You are given `root`, the top node of a binary tree. Return the values of its nodes **level by level**: first the root, then its children, then their children, and so on. Within a level, go from left to right.

The result is a list of lists, one inner list for each level. For an empty tree, return an empty list.

## Examples

### Example 1

[[example 1]]

Level 1 is 3, level 2 is 9 and 20, level 3 is 15 and 7.

### Example 2

[[example 2]]

There is only one level with one node.

## Limits

- 0 ≤ number of nodes ≤ 2000

[[try-first]]

## Understand it first

Recursion runs down one branch first. Here you want the opposite: finish a whole floor of the building before you take the stairs. For this you need a list of the nodes of the current floor. From it you can create the list of the next floor, by collecting all the children.

## The limit that decides

2,000 nodes: a queue never gets large.

## Start simple: brute force

[[cost O(n·h) | O(n)]]

For each depth 0, 1, 2 and so on, walk through the entire tree and collect only the nodes at this depth. The upper levels are visited again and again: O(n · h).

```js
function levelOrder(root) {
  const collect = (node, depth) => {
    if (!node) return [];
    if (depth === 0) return [node.val];
    return [...collect(node.left, depth - 1), ...collect(node.right, depth - 1)];
  };
  const out = [];
  for (let depth = 0; ; depth++) {
    const level = collect(root, depth);
    if (!level.length) return out;
    out.push(level);
  }
}
```

## A better way

[[cost O(n) | O(n)]]

Walk through the tree with recursion and carry the depth with you. Add each node's value to the list with the number of its depth. Since you always go left before right, the order inside each level is correct. This is O(n) and quite short.

```js
function levelOrder(root) {
  const out = [];
  const walk = (node, depth) => {
    if (!node) return;
    if (!out[depth]) out[depth] = [];
    out[depth].push(node.val);
    walk(node.left, depth + 1);
    walk(node.right, depth + 1);
  };
  walk(root, 0);
  return out;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

**Breadth-first search**, or BFS. Keep a list with all nodes of the current level. Write down their values. Then go through them from left to right, and collect their children in a new list. This new list is the next level. Stop when a level is empty.

## The solution, step by step

1. If the root is empty, return an empty list. Otherwise the first level is [root].
1. While the level is not empty: add the list of its values to the result.
1. Create an empty list `next`. For each node of the level, append its left child and then its right child, if they exist.
1. Make `next` the current level.

## The full code

```js
function levelOrder(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level.map(node => node.val));
    const next = [];
    for (const node of level) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    level = next;
  }
  return out;
}
```

```py
from collections import deque

def levelOrder(root):
    out = []
    q = deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):  # exactly this level
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        out.append(level)
    return out
```

```cpp
vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> out;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        vector<int> level;
        for (int left = q.size(); left > 0; left--) { // exactly this level
            TreeNode* node = q.front();
            q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        out.push_back(level);
    }
    return out;
}
```

## Walk through an example

Take 3 with the children 9 and 20, where 20 has 15 and 7.
1. Level [3]: write [3]. Children: 9, 20.
1. Level [9, 20]: write [9, 20]. 9 has no children, and 20 has 15 and 7.
1. Level [15, 7]: write [15, 7]. No children.
1. The next level is empty, so stop.

## Why it works, and what it costs

Each node is added to a level once and read once: O(n) time. A level can contain up to about half of all the nodes: O(n) memory.

## What stays true at every step

When a round begins, the queue contains exactly the nodes of **one** level, from left to right. Exactly as many are taken out as were in it at the beginning. What was added during this is the complete next level.

## Common mistakes

- Using one queue without remembering where a level ends. Save the size of the queue at the start of each level, and take exactly that many nodes.
- Adding empty children to the list.

## An input that breaks a tempting shortcut

`root = [1,2,3,4]`. If you ask for the length of the queue in the loop condition **again and again**, it changes while children are added, and levels melt into one another. The right answer is **[[1],[2,3],[4]]**. Remember the length once.

## What the interviewer asks next

- **In a zigzag?** Turn every second level around.
- **With recursion?** Hand down the depth and add the value to the list of this depth.

## Remember this

"Level by level" or "fewest steps" means BFS: a list for now and a list for next.

## Similar problems to practise

- [Binary Tree Zigzag Level Order Traversal](https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/) (medium). Reverse every other level.
- [Binary Tree Right Side View](/problems/binary-tree-right-side-view) (medium). Keep the last value of each level.
- [Average of Levels in Binary Tree](https://leetcode.com/problems/average-of-levels-in-binary-tree/) (easy). Combine each level into one number.
- [Vertical Order Traversal of a Binary Tree](https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree/) (hard). Carry a column number, then sort.
- [Populating Next Right Pointers in Each Node](https://leetcode.com/problems/populating-next-right-pointers-in-each-node/) (medium). Link neighbours in each level.
- [Maximum Width of Binary Tree](https://leetcode.com/problems/maximum-width-of-binary-tree/) (medium). Carry position numbers as in a heap.
