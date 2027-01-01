## The problem

You are given `root`, the top node of a binary search tree, and an integer `k`. Return the `k`-th smallest value of all nodes in the tree. Counting begins at 1, so for k = 1 you return the smallest value.

## Examples

### Example 1

[[example 1]]

The values in order are 1, 2, 3, 4. The first one is 1.

### Example 2

[[example 2]]

The values in order are 1, 2, 3, 4, 5, 6. The third one is 3.

## Limits

- 1 ≤ k ≤ number of nodes ≤ 10,000

[[try-first]]

## Understand it first

A binary search tree is already sorted. You only have to read it in the correct order: first everything on the left, which is smaller, then the node itself, then everything on the right. This is called **inorder** traversal, and it gives the values from small to large. So the answer is simply the k-th node you visit in this way.

## The limit that decides

k is valid, and you can stop after k values.

## Start simple: brute force

[[cost O(n log n) | O(n)]]

Collect all the values in any order, sort them, and take the k-th one: O(n log n). The order in the tree is not used.

```js
function kthSmallest(root, k) {
  const values = node => (node ? [node.val, ...values(node.left), ...values(node.right)] : []);
  return values(root).sort((a, b) => a - b)[k - 1];
}
```

## A better way

[[cost O(n) | O(n)]]

Do an inorder walk with recursion, write all the values into a list, and take the element k - 1. No sorting is needed: O(n) time and memory. But for k = 1, you still visit the whole tree.

```js
function kthSmallest(root, k) {
  const list = [];
  const walk = node => {
    if (!node) return;
    walk(node.left);
    list.push(node.val);
    walk(node.right);
  };
  walk(root);
  return list[k - 1];
}
```

## The best way: the key idea

[[cost O(h + k) | O(h)]]

**Stop as soon as you reach the k-th node.** This is easiest with your own stack in place of recursion. Go left as far as possible, and put each node you pass on the stack. Then take the top of the stack: it is the next smallest value. Count it. After that, continue with its right child in the same way.

## The solution, step by step

1. Start with an empty stack and node = root.
1. While node exists: push it, and go to its left child.
1. Pop the top node. Lower k by one. If k is now 0, return its value.
1. Set node to its right child, and repeat.

## The full code

```js
function kthSmallest(root, k) {
  const stack = [];
  let node = root;
  while (true) {
    while (node) { // go as far left as possible
      stack.push(node);
      node = node.left;
    }
    node = stack.pop();
    if (--k === 0) return node.val;
    node = node.right;
  }
}
```

```py
def kthSmallest(root, k):
    stack, node = [], root
    while True:
        while node:  # go as far left as possible
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right
```

```cpp
int kthSmallest(TreeNode* root, int k) {
    stack<TreeNode*> st;
    TreeNode* node = root;
    while (true) {
        while (node) { // go as far left as possible
            st.push(node);
            node = node->left;
        }
        node = st.top();
        st.pop();
        if (--k == 0) return node->val;
        node = node->right;
    }
}
```

## Walk through an example

Take 5 with the children 3 and 6, where 3 has the children 2 and 4, and 2 has the left child 1. k = 3.
1. Go left: push 5, 3, 2, 1.
1. Pop 1 (k = 2). It has no right child.
1. Pop 2 (k = 1). No right child.
1. Pop 3 (k = 0). Return 3.

## Why it works, and what it costs

Going down costs O(h), and then there are k steps: O(h + k) time. The stack holds at most one path: O(h) memory. A common further question: what if the tree changes often, and you ask for the k-th value many times? Then store in each node how many nodes are in its left subtree. With this number, you can go directly left or right: O(h) per question.

## What stays true at every step

The nodes come off the stack in rising order. On it lie exactly the nodes whose left side has been finished or is being walked, and that have not been counted themselves. So the k-th one taken is the k-th smallest.

## Common mistakes

- Counting from 0 and not from 1.
- Forgetting the right child after a pop. Everything between two nodes would be missing.

## An input that breaks a tempting shortcut

`root = [3,1,4,null,2]`, `k = 1`. In level order, the first one is the 3. Whoever counts when **going down** and not when coming back up returns this one. The right answer is **1**.

## What the interviewer asks next

- **The tree changes often?** Store the size of each part. Then each question costs O(height).
- **The k-th largest?** Walk in the order right, node, left.

## Remember this

Inorder in a search tree = sorted order. Stop when you have counted to k.

## Similar problems to practise

- [Binary Search Tree Iterator](/problems/binary-search-tree-iterator) (medium). The same stack, wrapped in a class.
- [Closest Binary Search Tree Value](https://leetcode.com/problems/closest-binary-search-tree-value/) (easy). Walk one path, tracking the nearest value.
- [Inorder Successor in BST](https://leetcode.com/problems/inorder-successor-in-bst/) (medium). The last place where you went left.
- [Convert BST to Greater Tree](https://leetcode.com/problems/convert-bst-to-greater-tree/) (medium). Reverse inorder with a running sum.
- [Delete Node in a BST](https://leetcode.com/problems/delete-node-in-a-bst/) (medium). Replace with the inorder successor.
- [Two Sum IV - Input is a BST](https://leetcode.com/problems/two-sum-iv-input-is-a-bst/) (easy). One iterator from each end.
