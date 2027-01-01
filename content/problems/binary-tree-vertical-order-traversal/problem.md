## The problem

The root is in column 0. A left child is one column to the left of its parent, a right child one to the right. Return the values column by column, from left to right. Inside a column go from top to bottom. If two nodes are at the same place, the left one comes first.

## Examples

### Example 1

[[example 1]]

The columns are: 9, then 3 and 15, then 20, then 7.

### Example 2

[[example 2]]

0 and 1 are at the same place under 3. 0 is more to the left.

## Limits

- 0 ≤ number of nodes ≤ 1,000
- Same column: top to bottom. Same place: left to right

[[try-first]]

## Understand it first

You need two orders at once: columns from left to right, and inside each column from top to bottom. A walk level by level gives the second order for free.

## The limit that decides

“Top to bottom inside a column” decides: it needs a queue and not recursion.

## Start simple: brute force

[[cost O(n log n) | O(n)]]

Visit all nodes in any way and note column, depth and order. Then sort. It is right, but the sorting is not needed.

```py
def verticalOrder(root):
    notes = []
    def go(n, col, depth):
        if n:
            notes.append((col, depth, len(notes), n.val))
            go(n.left, col - 1, depth + 1)
            go(n.right, col + 1, depth + 1)
    go(root, 0, 0)
    out = defaultdict(list)
    for col, _, _, v in sorted(notes):
        out[col].append(v)
    return [out[c] for c in sorted(out)]
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Walk with a queue and keep the column of each node next to it. Add the value to the list of its column. Since higher nodes come out of the queue first, each list is in the right order.

## The solution, step by step

1. Put the root with column 0 into the queue.
1. Take a node and add its value to its column.
1. Add the children with column - 1 and + 1.
1. At the end, read the columns from the smallest to the largest.

## The full code

```js
function verticalOrder(root) {
  if (!root) return [];
  const columns = new Map(), queue = [[root, 0]];
  let low = 0, high = 0;
  for (const [n, col] of queue) {
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col).push(n.val);
    low = Math.min(low, col);
    high = Math.max(high, col);
    if (n.left) queue.push([n.left, col - 1]);
    if (n.right) queue.push([n.right, col + 1]);
  }
  const out = [];
  for (let c = low; c <= high; c++) out.push(columns.get(c));
  return out;
}
```

```py
def verticalOrder(root):
    columns = defaultdict(list)
    queue = deque([(root, 0)] if root else [])
    while queue:
        n, col = queue.popleft()
        columns[col].append(n.val)
        if n.left:
            queue.append((n.left, col - 1))
        if n.right:
            queue.append((n.right, col + 1))
    return [columns[c] for c in range(min(columns, default=0), max(columns, default=-1) + 1)]
```

```cpp
vector<vector<int>> verticalOrder(TreeNode* root) {
    map<int, vector<int>> columns;
    queue<pair<TreeNode*, int>> todo;
    if (root) todo.push({root, 0});
    while (!todo.empty()) {
        auto [n, col] = todo.front();
        todo.pop();
        columns[col].push_back(n->val);
        if (n->left) todo.push({n->left, col - 1});
        if (n->right) todo.push({n->right, col + 1});
    }
    vector<vector<int>> out;
    for (auto& c : columns) out.push_back(c.second);
    return out;
}
```

## Walk through an example

Take `[3, 9, 20, null, null, 15, 7]`.
1. 3 in column 0. 9 in -1. 20 in 1.
1. 15 in 0. 7 in 2.
1. Columns -1 to 2: [9], [3, 15], [20], [7].

## Why it works, and what it costs

Each node enters and leaves the queue once: O(n). The columns have no gap, so there is nothing to sort.

## What stays true at every step

Each column list holds its nodes in the order of their depth.

## Common mistakes

- A walk in depth. A deep left node can then come before a higher one on the right.
- Sorting inside the columns by value. That is another problem.

## An input that breaks a tempting shortcut

`[1, 2, 3, 4, 10, 9, 11, null, 5, null, null, null, null, null, null, null, 6]`. A walk in depth reaches the deep node 6 before 10 and 9, and gives column 0 as 1, 6, 10, 9. The right answer is **1, 10, 9, 6**.

## What the interviewer asks next

- **Same place, sorted by value?** Collect (depth, value) per column and sort them.
- **Only the top node of each column?** Keep the first value of each list: the view from above.

## Remember this

Top to bottom: use a queue, and carry the column.

## Similar problems to practise

- [Binary Tree Level Order Traversal](/problems/binary-tree-level-order-traversal) (medium). Rows instead of columns.
- [Vertical Order Traversal](https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree/) (hard). At the same place, sort by value.
