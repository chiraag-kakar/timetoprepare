## The problem

Find the longest way between two nodes of a tree on which all values are equal. It need not go through the root. Return its length as the number of edges.

## Examples

### Example 1

[[example 1]]

5, 5, 5 on the right: two edges.

### Example 2

[[example 2]]

4, 4, 4 on the left: two edges.

## Limits

- 0 ≤ number of nodes ≤ 10,000
- At most 1,000 levels

[[try-first]]

## Understand it first

Each way has a highest node. From there it has a left arm and a right arm. If you know both arms of every node, you can find the best way.

## The limit that decides

1,000 levels are allowed, so recursion is safe here.

## Start simple: brute force

[[cost O(n²) | O(height)]]

Take each node as the highest one and measure both arms again.

```py
def longestUnivaluePath(root):
    def arm(n, v):
        return 1 + max(arm(n.left, v), arm(n.right, v)) if n and n.val == v else 0
    if not root:
        return 0
    here = arm(root.left, root.val) + arm(root.right, root.val)
    return max(here, longestUnivaluePath(root.left), longestUnivaluePath(root.right))
```

## The best way: the key idea

[[cost O(n) | O(height)]]

Each call answers a smaller question: how long is the longest arm that goes **down** from here with equal values? At each node, join both arms for the best result. But hand up only the longer one, because a way from above can use only one of them.

## The solution, step by step

1. No node: 0.
1. Get the arms of both children.
1. An arm counts only if the child has the same value. Then it grows by 1.
1. Update the best with left + right.
1. Return the larger one.

## The full code

```js
function longestUnivaluePath(root) {
  let best = 0;
  const arm = n => { // the longest way down with the value of n
    if (!n) return 0;
    const l = arm(n.left), r = arm(n.right);
    const left = n.left && n.left.val === n.val ? l + 1 : 0;
    const right = n.right && n.right.val === n.val ? r + 1 : 0;
    best = Math.max(best, left + right);
    return Math.max(left, right);
  };
  arm(root);
  return best;
}
```

```py
def longestUnivaluePath(root):
    best = 0

    def arm(n):  # the longest way down with the value of n
        nonlocal best
        if not n:
            return 0
        left, right = arm(n.left), arm(n.right)
        left = left + 1 if n.left and n.left.val == n.val else 0
        right = right + 1 if n.right and n.right.val == n.val else 0
        best = max(best, left + right)
        return max(left, right)

    arm(root)
    return best
```

```cpp
int longestUnivaluePath(TreeNode* root) {
    int best = 0;
    function<int(TreeNode*)> arm = [&](TreeNode* n) { // the longest way down with the value of n
        if (!n) return 0;
        int l = arm(n->left), r = arm(n->right);
        int left = n->left && n->left->val == n->val ? l + 1 : 0;
        int right = n->right && n->right->val == n->val ? r + 1 : 0;
        best = max(best, left + right);
        return max(left, right);
    };
    arm(root);
    return best;
}
```

## Walk through an example

Tree `[5, 4, 5, 1, 1, null, 5]`.
1. The lowest 5: arm 0.
1. The 5 above it: right arm 1.
1. The root 5: left is 4, so 0. Right arm 2. The best is 2.

## Why it works, and what it costs

Each node is visited once.

## What stays true at every step

After each call, `best` is right for everything below this node.

## Common mistakes

- Handing up left + right. The way would then fork.
- Not visiting a child because its value differs. A long way may be hidden below it.
- Counting nodes in place of edges.

## An input that breaks a tempting shortcut

`[1, 1, 1, 1, 1, 1, 1]`. If you hand up the sum of both arms, you get 6 or more. The right answer is **4**.

## What the interviewer asks next

- **In a tree with any number of children?** Keep the two longest arms.
- **The values may differ by at most 1?** Then a node needs arms for two kinds of ranges. Write down the state first.

## Remember this

Join two arms here, hand up one.

## Similar problems to practise

- [Diameter of Binary Tree](/problems/diameter-of-binary-tree) (easy). The same, without the condition on the values.
- [Binary Tree Maximum Path Sum](/problems/binary-tree-maximum-path-sum) (hard). Add up the values and drop bad arms.
- [House Robber III](/problems/house-robber-iii) (medium). Hand up two facts.
