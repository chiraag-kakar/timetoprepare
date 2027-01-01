## The problem

You are given `root`, the top node of an ordinary binary tree, and two nodes `p` and `q` in it. The values in the tree have **no special order**.

Return the lowest common ancestor of p and q: the lowest node that has both of them in its subtree. A node belongs to its own subtree. All values are different, and both nodes are certainly in the tree.

## Examples

### Example 1

[[example 1]]

5 is in the left subtree of 3 and 1 is in the right one, so the answer is 3.

### Example 2

[[example 2]]

4 lies below 5, so 5 itself is the answer.

## Limits

- 2 ≤ number of nodes ≤ 100,000
- all values are different
- p ≠ q and both exist

[[try-first]]

## Understand it first

In a search tree, the values tell you where to go. Here you have to look on both sides. Imagine each node is a manager who asks their two teams: "Did you find p or q?" If **both** teams say yes, the two were found on different sides, so this manager is the lowest person who is responsible for both.

## The limit that decides

Both nodes exist. Without this promise you would have to count what was found.

## Start simple: brute force

[[cost O(n²) | O(h)]]

At each node, search the left subtree for both p and q. If both are there, go left. If both are on the right, go right. Otherwise this is the answer. The repeated searches cost O(n²) in the worst case.

```js
function lowestCommonAncestor(root, p, q) {
  const has = (node, x) => !!node && (node === x || has(node.left, x) || has(node.right, x));
  let node = root;
  while (true) {
    if (has(node.left, p) && has(node.left, q)) node = node.left;
    else if (has(node.right, p) && has(node.right, q)) node = node.right;
    else return node;
  }
}
```

```py
def lowestCommonAncestor(root, p, q):
    def has(node, target):
        return bool(node) and (node is target or has(node.left, target) or has(node.right, target))

    while True:
        if has(root.left, p) and has(root.left, q):
            root = root.left
        elif has(root.right, p) and has(root.right, q):
            root = root.right
        else:
            return root
```

```cpp
bool has(TreeNode* node, TreeNode* target) {
    return node && (node == target || has(node->left, target) || has(node->right, target));
}

TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    while (true) {
        if (has(root->left, p) && has(root->left, q)) root = root->left;
        else if (has(root->right, p) && has(root->right, q)) root = root->right;
        else return root;
    }
}
```

## A better way

[[cost O(n) | O(n)]]

Walk through the tree once and store the parent of each node in a map. Then go from p up to the root and write down all its ancestors in a set. Go up from q until you reach a node in this set. This is O(n) time and memory, and very clear.

```js
function lowestCommonAncestor(root, p, q) {
  const parent = new Map([[root, null]]);
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    for (const child of [node.left, node.right])
      if (child) {
        parent.set(child, node);
        stack.push(child);
      }
  }
  const above = new Set();
  for (let node = p; node; node = parent.get(node)) above.add(node);
  let node = q;
  while (!above.has(node)) node = parent.get(node);
  return node;
}
```

```py
def lowestCommonAncestor(root, p, q):
    parent, stack = {root: None}, [root]
    while stack:
        node = stack.pop()
        for child in (node.left, node.right):
            if child:
                parent[child] = node
                stack.append(child)
    above = set()
    while p:
        above.add(p)
        p = parent[p]
    while q not in above:
        q = parent[q]
    return q
```

```cpp
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    unordered_map<TreeNode*, TreeNode*> parent = {{root, nullptr}};
    vector<TreeNode*> stack = {root};
    while (!stack.empty()) {
        TreeNode* node = stack.back();
        stack.pop_back();
        for (TreeNode* child : {node->left, node->right})
            if (child) {
                parent[child] = node;
                stack.push_back(child);
            }
    }
    unordered_set<TreeNode*> above;
    for (; p; p = parent[p]) above.insert(p);
    while (!above.count(q)) q = parent[q];
    return q;
}
```

## The best way: the key idea

[[cost O(n) | O(h)]]

Write one recursive function that returns "what I have found in my subtree": p, q, the common ancestor, or nothing. If the node itself is p or q, return it. Otherwise ask both children. If both return something, p and q are on different sides, so return this node. If only one returns something, pass it up.

## The solution, step by step

1. If the node is empty, or is p or q, return it.
1. left = answer of the left child. right = answer of the right child.
1. If both are not empty, return the current node.
1. Otherwise return the one that is not empty, or nothing.

## The full code

```js
function lowestCommonAncestor(root, p, q) {
  const find = node => {
    if (!node || node === p || node === q) return node;
    const left = find(node.left), right = find(node.right);
    if (left && right) return node; // one target on each side
    return left || right;
  };
  return find(root);
}
```

```py
def lowestCommonAncestor(root, p, q):
    def find(node):
        if not node or node is p or node is q:
            return node
        left, right = find(node.left), find(node.right)
        if left and right:
            return node  # one target on each side
        return left or right

    return find(root)
```

```cpp
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* left = lowestCommonAncestor(root->left, p, q);
    TreeNode* right = lowestCommonAncestor(root->right, p, q);
    if (left && right) return root; // one target on each side
    return left ? left : right;
}
```

## Walk through an example

Look for p = 5 and q = 4 in the tree of the examples.
1. At 3: ask the left child, which is 5.
1. 5 is p, so return 5 at once. Its subtree is not searched.
1. The right child, 1, finds nothing.
1. At 3: only the left side has an answer, so pass up 5. The result is 5, which is correct, because 4 is below 5.

## Why it works, and what it costs

Each node is visited at most once: O(n) time and O(h) memory for the recursion. Why is it right to stop at p without looking for q below? If q is below p, then p is the answer. If it is not, q will be found in another part of the tree, and a higher node sees both.

## What stays true at every step

A call returns: nothing, if neither of the two is below it. One of them, if only one is there. The common ancestor, if both are. If both sides return something, they meet here for the first time.

## Common mistakes

- Using this method when one of the nodes may be missing. Then the answer could be a single found node, which is wrong. You would have to check that both exist.
- Comparing values when values can be repeated. Compare the nodes themselves.

## An input that breaks a tempting shortcut

`root = [1,2]`, `p = 1`, `q = 2`. The 1 is itself the ancestor of the 2. The search stops at the 1 and never sees the 2. The answer is still right, **1**, because the question **promises** that both exist. Without this promise, you would have to go on and count.

## What the interviewer asks next

- **With links to the parent?** It becomes the meeting point of two lists.
- **Thousands of questions on one tree?** Prepare jumps of 1, 2, 4, … steps upwards: O(log n) each.

## Remember this

Ask both sides. If both sides found something, you are the answer.

## Similar problems to practise

- [Lowest Common Ancestor of a Binary Search Tree](/problems/lowest-common-ancestor-of-a-binary-search-tree) (medium). Use the ordering, so only walk one path.
- [Lowest Common Ancestor of a Binary Tree II](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree-ii/) (medium). p or q may be missing.
- [Lowest Common Ancestor of a Binary Tree III](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree-iii/) (medium). Parent pointers: same as intersection of two lists.
- [All Nodes Distance K in Binary Tree](https://leetcode.com/problems/all-nodes-distance-k-in-binary-tree/) (medium). Add parent links, then BFS.
- [Step-By-Step Directions From a Binary Tree Node to Another](https://leetcode.com/problems/step-by-step-directions-from-a-binary-tree-node-to-another/) (medium). Two paths through the common ancestor.
- [Smallest Subtree with all the Deepest Nodes](https://leetcode.com/problems/smallest-subtree-with-all-the-deepest-nodes/) (medium). Return the depth together with the node.
