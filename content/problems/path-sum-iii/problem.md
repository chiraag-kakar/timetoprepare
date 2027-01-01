## The problem

Count the ways in a binary tree whose values add up to `targetSum`. A way goes downwards, from a node to a child, and so on. It may begin and end at any node.

## Examples

### Example 1

[[example 1]]

5 + 3, 5 + 2 + 1, and -3 + 11.

### Example 2

[[example 2]]

5+4+11+2, 4+11+7 and 5+8+4+5.

## Limits

- 0 ≤ number of nodes ≤ 1,000
- Values can be negative

[[try-first]]

## Understand it first

Look at one way from the root down. It is just an array. On an array you know this question: Subarray Sum Equals K, solved with running sums.

## The limit that decides

Values can be negative, so you cannot stop early. And “begin anywhere” rules out the simple version.

## Start simple: brute force

[[cost O(n²) | O(height)]]

From every node, walk down and count. In a deep tree this is O(n²).

```py
def pathSum(root, targetSum):
    def down(n, rest):
        return (n.val == rest) + down(n.left, rest - n.val) + down(n.right, rest - n.val) if n else 0
    return down(root, targetSum) + pathSum(root.left, targetSum) + pathSum(root.right, targetSum) if root else 0
```

## The best way: the key idea

[[cost O(n) | O(height)]]

On the way down keep the running sum, and a map with all running sums **above** you. If `sum - target` is in the map, a fitting way begins right after it and ends here. When you leave a node, take its sum out of the map again. It is not above the nodes on the other side.

## The solution, step by step

1. The map begins with the sum 0, once.
1. At a node: add its value. Look up `sum - target`.
1. Put `sum` into the map, visit both children, take it out.
1. Return the count.

## The full code

```js
function pathSum(root, targetSum) {
  const seen = new Map([[0, 1]]);
  const go = (n, sum) => {
    if (!n) return 0;
    sum += n.val;
    let count = seen.get(sum - targetSum) || 0;
    seen.set(sum, (seen.get(sum) || 0) + 1);
    count += go(n.left, sum) + go(n.right, sum);
    seen.set(sum, seen.get(sum) - 1); // leave no trace for the other side
    return count;
  };
  return go(root, 0);
}
```

```py
def pathSum(root, targetSum):
    seen = {0: 1}

    def go(n, total):
        if not n:
            return 0
        total += n.val
        count = seen.get(total - targetSum, 0)
        seen[total] = seen.get(total, 0) + 1
        count += go(n.left, total) + go(n.right, total)
        seen[total] -= 1  # leave no trace for the other side
        return count

    return go(root, 0)
```

```cpp
int pathSum(TreeNode* root, int targetSum) {
    unordered_map<long long, int> seen = {{0, 1}};
    function<int(TreeNode*, long long)> go = [&](TreeNode* n, long long sum) {
        if (!n) return 0;
        sum += n->val;
        auto it = seen.find(sum - targetSum);
        int count = it == seen.end() ? 0 : it->second;
        seen[sum]++;
        count += go(n->left, sum) + go(n->right, sum);
        seen[sum]--; // leave no trace for the other side
        return count;
    };
    return go(root, 0);
}
```

## Walk through an example

Take `[1, 2, 3]` and target 3.
1. At 1: sum 1. Is -2 in the map? No.
1. At 2: sum 3. Is 0 in the map? Yes: 1 + 2.
1. Leave 2: its 3 is removed.
1. At 3: sum 4. Is 1 in the map? Yes: the 3 alone.
1. Together 2.

## Why it works, and what it costs

Each node needs a few steps in the map: O(n). The map holds one way from the root.

## What stays true at every step

At each node, the map holds exactly the running sums of its ancestors, and 0.

## Common mistakes

- Not taking the sum out again.
- Forgetting the 0 at the beginning. Then ways from the root are missed.
- Putting the sum in before looking. With target 0 each node then counts itself.

## An input that breaks a tempting shortcut

`[1, 1, 2]`, target 1. If you do not clean up, the sum 2 from the left branch is still in the map when you stand on the right child with the sum 3, and you count 3 ways. The right answer is **2**: each 1 alone.

## What the interviewer asks next

- **Ways that go up and down again?** Then each node combines both of its sides. This is the maximum path sum problem.
- **Why long numbers in C++?** 1,000 nodes with values up to 10⁹ give sums up to 10¹².

## Remember this

A way from the root is an array. Clean up when you go back.

## Similar problems to practise

- [Subarray Sum Equals K](/problems/subarray-sum-equals-k) (medium). The same idea on an array.
- [Path Sum](/problems/path-sum) (easy). Only from the root to a leaf.
