## The problem

Return the first `numRows` rows of Pascal’s triangle. Each row begins and ends with 1. Each other number is the sum of the two numbers above it.

## Examples

### Example 1

[[example 1]]

1; 1 1; 1 2 1; 1 3 3 1; 1 4 6 4 1.

### Example 2

[[example 2]]

Only the first row.

## Limits

- 1 ≤ numRows ≤ 30

[[try-first]]

## Understand it first

This is the gentlest example of dynamic programming in two dimensions: each cell depends on two cells of the row before.

## The limit that decides

30 rows: the largest number is 77,558,760 and fits into 32 bits.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Ask for each number by recursion. The same numbers are calculated again and again: 2ⁿ calls.

```py
def generate(numRows):
    return [[math.comb(r, c) for c in range(r + 1)] for r in range(numRows)]
```

## The best way: the key idea

[[cost O(n²) | O(n²)]]

Keep the last row. The inside of the next row is the sum of neighbours. Put a 1 at both ends.

## The solution, step by step

1. Begin with the row [1].
1. Add up neighbours of the last row.
1. Put a 1 in front and behind.
1. Repeat until there are enough rows.

## The full code

```js
function generate(numRows) {
  const rows = [[1]];
  while (rows.length < numRows) {
    const last = rows[rows.length - 1];
    rows.push([1, ...last.slice(1).map((v, i) => v + last[i]), 1]);
  }
  return rows;
}
```

```py
def generate(numRows):
    rows = [[1]]
    while len(rows) < numRows:
        last = rows[-1]
        rows.append([1] + [a + b for a, b in zip(last, last[1:])] + [1])
    return rows
```

```cpp
vector<vector<int>> generate(int numRows) {
    vector<vector<int>> rows(numRows);
    for (int r = 0; r < numRows; r++) {
        rows[r].assign(r + 1, 1);
        for (int c = 1; c < r; c++) rows[r][c] = rows[r - 1][c - 1] + rows[r - 1][c];
    }
    return rows;
}
```

## Walk through an example

From 1 3 3 1: 1 + 3, 3 + 3, 3 + 1 give 4, 6, 4. With the ends: 1 4 6 4 1.

## Why it works, and what it costs

Every number of the answer is calculated once.

## What stays true at every step

Before each step, all finished rows are right.

## Common mistakes

- Changing the last row in place of making a new one.
- Getting the ends wrong.

## An input that breaks a tempting shortcut

`numRows = 1`. A solution that begins with two rows returns [[1], [1, 1]]. The right answer is **[[1]]**.

## What the interviewer asks next

- **Only row k, with O(k) memory?** Update one row from the back to the front. The same trick as in knapsack.
- **What do the numbers mean?** Row n, place k: the number of ways to choose k out of n.

## Remember this

The next row comes from the last one.

## Similar problems to practise

- [Unique Paths](/problems/unique-paths) (medium). The same numbers, as ways in a grid.
- [Triangle](https://leetcode.com/problems/triangle/) (medium). The cheapest way through a triangle.
