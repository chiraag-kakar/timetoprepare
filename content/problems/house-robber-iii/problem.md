## The problem

A thief finds an area in which the houses are connected like a binary tree. There is one entrance, called `root`. Each house, except the root, has exactly one parent house, and each node's value is the money in that house.

If two **directly connected** houses are robbed on the same night, an alarm goes off. Return the largest amount of money the thief can take without setting off the alarm.

## Examples

### Example 1

[[example 1]]

Taking 3 + 3 + 1 = 7 from the root and the two lowest houses is allowed, because they are not directly connected.

### Example 2

[[example 2]]

Taking 4 + 5 = 9 from the two children of the root is better than any choice that includes the root.

## Limits

- 1 ≤ number of nodes ≤ 10,000
- 0 ≤ Node.val ≤ 10,000

[[try-first]]

## Understand it first

For each house there are two possibilities: take it, or skip it. If you take it, both children are forbidden. If you skip it, you are **free** with the children: each of them may be taken or skipped, whichever is better. So the parent needs to know two numbers from each child, not just one.

## The limit that decides

10,000 nodes: asking grandchildren without a memory grows exponentially.

## Start simple: brute force

[[cost O(2ⁿ) | O(h)]]

Write a function for the best amount of a subtree. Either take the node and add the results of its four grandchildren, or skip it and add the results of its two children. Grandchildren are calculated many times, so the time grows exponentially.

```js
function rob(root) {
  const solve = node => {
    if (!node) return 0;
    let take = node.val;
    if (node.left) take += solve(node.left.left) + solve(node.left.right);
    if (node.right) take += solve(node.right.left) + solve(node.right.right);
    return Math.max(take, solve(node.left) + solve(node.right));
  };
  return solve(root);
}
```

## A better way

[[cost O(n) | O(n)]]

The same function, but store each finished result in a map. Then each node is calculated only once: O(n) time and O(n) memory.

```js
function rob(root) {
  const memo = new Map();
  const solve = node => {
    if (!node) return 0;
    if (memo.has(node)) return memo.get(node);
    let take = node.val;
    if (node.left) take += solve(node.left.left) + solve(node.left.right);
    if (node.right) take += solve(node.right.left) + solve(node.right.right);
    const best = Math.max(take, solve(node.left) + solve(node.right));
    memo.set(node, best);
    return best;
  };
  return solve(root);
}
```

## The best way: the key idea

[[cost O(n) | O(h)]]

Let the function return **two values** for each node: the best amount if this node is taken, and the best amount if it is skipped. The parent can combine them directly, without looking at grandchildren and without a map.

## The solution, step by step

1. An empty node returns [0, 0].
1. Calculate the pairs of the left and the right child first.
1. take = the node's value + left skip + right skip.
1. skip = the better of the left pair + the better of the right pair.
1. Return [take, skip]. The answer is the better of the root's two values.

## The full code

```js
function rob(root) {
  const solve = node => { // returns [best if taken, best if skipped]
    if (!node) return [0, 0];
    const left = solve(node.left), right = solve(node.right);
    const take = node.val + left[1] + right[1];
    const skip = Math.max(...left) + Math.max(...right);
    return [take, skip];
  };
  return Math.max(...solve(root));
}
```

```py
def rob(root):
    def solve(node):  # returns (best if taken, best if skipped)
        if not node:
            return 0, 0
        left, right = solve(node.left), solve(node.right)
        take = node.val + left[1] + right[1]
        skip = max(left) + max(right)
        return take, skip

    return max(solve(root))
```

```cpp
pair<int, int> solve(TreeNode* node) { // best if taken, best if skipped
    if (!node) return {0, 0};
    auto [leftTake, leftSkip] = solve(node->left);
    auto [rightTake, rightSkip] = solve(node->right);
    int take = node->val + leftSkip + rightSkip;
    int skip = max(leftTake, leftSkip) + max(rightTake, rightSkip);
    return {take, skip};
}

int rob(TreeNode* root) {
    auto [take, skip] = solve(root);
    return max(take, skip);
}
```

## Walk through an example

Take the root 3 with the children 2 and 3. The 2 has a right child 3, and the 3 has a right child 1.
1. The lowest 3: [3, 0]. The lowest 1: [1, 0].
1. Node 2: take = 2 + 0 = 2, skip = 3. So [2, 3].
1. Node 3 (right): take = 3 + 0 = 3, skip = 1. So [3, 1].
1. Root 3: take = 3 + 3 + 1 = 7, skip = 3 + 3 = 6. The answer is 7.

## Why it works, and what it costs

One visit per node: O(n) time. Only the recursion needs memory: O(h). This is dynamic programming on a tree: small answers are combined to larger ones, from the bottom to the top.

## What stays true at every step

Each call returns two numbers: the best with this node and the best without it. The parent needs nothing more. Whoever takes a node must leave out both children, but may do anything below them.

## Common mistakes

- Believing that skipping a house means that its children must be taken. They **may** be, but it can be better to skip them too.
- Adding whole levels (every second level). The best choice can be different in each branch.

## An input that breaks a tempting shortcut

`root = [2,1,3,null,4]`. Adding every second level gives 6. The right answer is **7**: 4 and 3 lie on different levels, but are not connected. The levels do not matter, only the links.

## What the interviewer asks next

- **Why two values for each node?** “With me” and “without me”. The parent needs to know both.
- **Return the houses?** Walk down again and follow the better of both values.

## Remember this

If the parent's choice depends on the child's state, let the child return one result for each state.

## Similar problems to practise

- [House Robber](/problems/house-robber) (medium). The same choice on a line.
- [Binary Tree Cameras](https://leetcode.com/problems/binary-tree-cameras/) (hard). Three states per node instead of two.
- [Distribute Coins in Binary Tree](https://leetcode.com/problems/distribute-coins-in-binary-tree/) (medium). Return the surplus and add up the movement.
- [Sum of Distances in Tree](https://leetcode.com/problems/sum-of-distances-in-tree/) (hard). Rerooting: one pass up, one pass down.
- [Count Good Nodes in Binary Tree](https://leetcode.com/problems/count-good-nodes-in-binary-tree/) (medium). State flows downward.
