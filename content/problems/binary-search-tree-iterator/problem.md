## The problem

Build a class that walks through a binary search tree from the smallest to the largest value. `next()` returns the next value. `hasNext()` says whether there is one.

Use memory only for the height of the tree, and on average constant time per call.

## Examples

### Example 1

The tree `[7, 3, 15, null, null, 9, 20]` gives 3, 7, 9, 15, 20.

### Example 2

The tree `[1, null, 2, null, 3]` is a chain to the right and gives 1, 2, 3.

## Limits

- 1 ≤ number of nodes ≤ 100,000
- next() is only called when there is a value

[[try-first]]

## Understand it first

The usual walk visits left, then the node, then right, with a recursive function. Here you must be able to **pause** after each value. A paused recursion is a stack of nodes that are still waiting. So keep this stack yourself.

## The limit that decides

“Memory O(height)” rules out the array. It is the sentence that turns an easy exercise into this one.

## Start simple: brute force

[[cost O(n) at the start | O(n)]]

Walk once and write all values into an array. It is fast and simple, but needs memory for all n values, even if only three are read.

```py
class BSTIterator:
    def __init__(self, root):
        self.values = []
        def go(n):
            if n:
                go(n.left)
                self.values.append(n.val)
                go(n.right)
        go(root)
        self.at = 0

    def next(self):
        self.at += 1
        return self.values[self.at - 1]

    def hasNext(self):
        return self.at < len(self.values)
```

## The best way: the key idea

[[cost O(1) on average per call | O(height)]]

The stack holds the nodes whose left side is being visited. The top is the next value. After you give it out, its right side comes next: go down there to the left as far as you can.

## The solution, step by step

1. At the start: go from the root to the left and push each node.
1. `next()`: take the top. From its right child, go to the left again and push. Return the value.
1. `hasNext()`: is the stack not empty?

## The full code

```js
class BSTIterator {
  constructor(root) {
    this.stack = [];
    this.down(root);
  }
  down(n) {
    for (; n; n = n.left) this.stack.push(n);
  }
  next() {
    const n = this.stack.pop();
    this.down(n.right);
    return n.val;
  }
  hasNext() {
    return this.stack.length > 0;
  }
}
```

```py
class BSTIterator:
    def __init__(self, root):
        self.stack = []
        self.down(root)

    def down(self, n):
        while n:
            self.stack.append(n)
            n = n.left

    def next(self):
        n = self.stack.pop()
        self.down(n.right)
        return n.val

    def hasNext(self):
        return bool(self.stack)
```

```cpp
class BSTIterator {
    vector<TreeNode*> stack;
    void down(TreeNode* n) {
        for (; n; n = n->left) stack.push_back(n);
    }
public:
    BSTIterator(TreeNode* root) { down(root); }
    int next() {
        TreeNode* n = stack.back();
        stack.pop_back();
        down(n->right);
        return n->val;
    }
    bool hasNext() { return !stack.empty(); }
};
```

## Walk through an example

Take `[7, 3, 15, null, null, 9, 20]`.
1. Start: the stack is 7, 3.
1. next: 3. It has no right side. Stack: 7.
1. next: 7. From 15 go left: push 15, 9.
1. next: 9. next: 15, then push 20. next: 20.

## Why it works, and what it costs

One call can push many nodes. But each node is pushed and popped once in the whole walk. So n calls cost O(n), and one costs O(1) on average.

## What stays true at every step

The top of the stack is the smallest value that was not given out yet.

## Common mistakes

- Saying “O(1) in the worst case”. It is only the average.
- Going only one step to the left.

## An input that breaks a tempting shortcut

The tree `[3, 2, null, 1]`. If you push only the root at the start, the first value is 3. The right answer is **1**.

## What the interviewer asks next

- **Also `prev()`?** Keep a second stack for the other direction, or remember the values given out so far.
- **Where is this used?** A database reads the result of a query like this: one row at a time.

## Remember this

A stack of waiting nodes is a recursion that you can pause.

## Similar problems to practise

- [Kth Smallest Element in a BST](/problems/kth-smallest-element-in-a-bst) (medium). Call next() k times.
- [Two Sum IV](https://leetcode.com/problems/two-sum-iv-input-is-a-bst/) (easy). Two iterators: one from each end.
- [Flatten Nested List Iterator](https://leetcode.com/problems/flatten-nested-list-iterator/) (medium). The same idea on nested lists.
