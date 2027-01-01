## The problem

You have the root of a binary tree and a number `targetSum`. Return `true` if there is a way from the root down to a **leaf** whose values add up to `targetSum`. A leaf is a node without children.

## Examples

### Example 1

[[example 1]]

5 + 4 + 11 + 2 = 22.

### Example 2

[[example 2]]

The ways are 1 + 2 = 3 and 1 + 3 = 4.

## Limits

- 0 ≤ number of nodes ≤ 5,000
- Values can be negative

[[try-first]]

## Understand it first

Do not carry a list of values. All you need on the way down is one number: how much is still missing.

## The limit that decides

Values can be negative. So you cannot stop when the sum is already too large.

## Start simple: brute force

[[cost O(n · height) | O(n)]]

Write down every way from the root to a leaf, and add each of them up. In a deep tree the lists get long.

```js
function hasPathSum(root, targetSum) {
  const ways = [];
  const go = (n, way) => {
    if (!n) return;
    const here = [...way, n.val];
    if (!n.left && !n.right) ways.push(here);
    go(n.left, here);
    go(n.right, here);
  };
  go(root, []);
  return ways.some(w => w.reduce((a, b) => a + b, 0) === targetSum);
}
```

```py
def hasPathSum(root, targetSum):
    def ways(n):
        if not n:
            return []
        if not n.left and not n.right:
            return [[n.val]]
        return [[n.val] + w for w in ways(n.left) + ways(n.right)]
    return any(sum(w) == targetSum for w in ways(root))
```

## The best way: the key idea

[[cost O(n) | O(height)]]

At each node subtract its value and hand the rest to the children. At a leaf, the rest must be exactly 0.

## The solution, step by step

1. No node: return false.
1. Subtract the value of this node.
1. If it is a leaf, return whether the rest is 0.
1. Otherwise ask the left child, then the right child.

## The full code

```js
function hasPathSum(root, targetSum) {
  if (!root) return false;
  const rest = targetSum - root.val;
  if (!root.left && !root.right) return rest === 0;
  return hasPathSum(root.left, rest) || hasPathSum(root.right, rest);
}
```

```py
def hasPathSum(root, targetSum):
    if not root:
        return False
    rest = targetSum - root.val
    if not root.left and not root.right:
        return rest == 0
    return hasPathSum(root.left, rest) or hasPathSum(root.right, rest)
```

```cpp
bool hasPathSum(TreeNode* root, int targetSum) {
    if (!root) return false;
    int rest = targetSum - root->val;
    if (!root->left && !root->right) return rest == 0;
    return hasPathSum(root->left, rest) || hasPathSum(root->right, rest);
}
```

## Walk through an example

In the first example with 22:
1. At 5: 17 is left. At 4: 13. At 11: 2.
1. At 7: -5. It is a leaf and the rest is not 0.
1. At 2: 0. It is a leaf: true.

## Why it works, and what it costs

Each node is visited at most once. The memory is the height of the tree.

## What stays true at every step

At every node, `targetSum` is the original target minus all values above this node.

## Common mistakes

- Returning `targetSum === 0` at an empty node. Then a node with one child counts as a leaf.
- Stopping early because the rest is negative. Later values may be negative, too.
- Returning true for an empty tree with target 0.

## An input that breaks a tempting shortcut

`root = [1, 2]`, `targetSum = 1`. If an empty child with rest 0 counts as success, you return true at the missing right child of 1. The right answer is **false**: 1 is not a leaf.

## What the interviewer asks next

- **Return the ways themselves.** Keep one list, add the value on the way down, and remove it on the way back.
- **The way may begin anywhere?** Then use running sums with a hash map. That is Path Sum III.

## Remember this

On the way down, carry what is missing.

## Similar problems to practise

- [Path Sum II](https://leetcode.com/problems/path-sum-ii/) (medium). Return all the ways: backtracking.
- [Path Sum III](/problems/path-sum-iii) (medium). The way may begin and end anywhere.
- [Sum Root to Leaf Numbers](https://leetcode.com/problems/sum-root-to-leaf-numbers/) (medium). Carry a number in place of a sum.
