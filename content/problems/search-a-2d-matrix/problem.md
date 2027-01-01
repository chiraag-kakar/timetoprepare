## The problem

A grid of numbers is sorted in two ways: each row goes from small to large, and the first number of a row is larger than the last number of the row before. Return `true` if `target` is in the grid. Use O(log(m · n)) steps.

## Examples

### Example 1

[[example 1]]

3 is in the first row.

### Example 2

[[example 2]]

13 would stand between 11 and 16.

## Limits

- 1 ≤ m, n ≤ 100
- Sorted row after row

[[try-first]]

## Understand it first

Read the grid like a book, line after line. All numbers then go up without a break. It is one sorted list that was cut into rows.

## The limit that decides

“The first number of a row is larger than the last of the row before” is the sentence that allows one single search.

## Start simple: brute force

[[cost O(m · n) | O(1)]]

Look at all cells. With 100 × 100 cells this is 10,000 looks. Binary search needs 14.

```py
def searchMatrix(matrix, target):
    return any(target in row for row in matrix)
```

## The best way: the key idea

[[cost O(log(m · n)) | O(1)]]

Number the cells from 0 to m · n - 1. Cell k is in row `k / n`, rounded down, and in column `k % n`. With this translation you can use the usual binary search.

## The solution, step by step

1. `low = 0`, `high = m · n - 1`.
1. Take the middle and translate it into row and column.
1. Compare, and drop one half.
1. If the range is empty, return false.

## The full code

```js
function searchMatrix(matrix, target) {
  const cols = matrix[0].length;
  let low = 0, high = matrix.length * cols - 1;
  while (low <= high) {
    const mid = (low + high) >> 1, value = matrix[Math.floor(mid / cols)][mid % cols];
    if (value === target) return true;
    if (value < target) low = mid + 1;
    else high = mid - 1;
  }
  return false;
}
```

```py
def searchMatrix(matrix, target):
    cols = len(matrix[0])
    low, high = 0, len(matrix) * cols - 1
    while low <= high:
        mid = (low + high) // 2
        value = matrix[mid // cols][mid % cols]
        if value == target:
            return True
        if value < target:
            low = mid + 1
        else:
            high = mid - 1
    return False
```

```cpp
bool searchMatrix(vector<vector<int>>& matrix, int target) {
    int cols = matrix[0].size(), low = 0, high = (int)matrix.size() * cols - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2, value = matrix[mid / cols][mid % cols];
        if (value == target) return true;
        if (value < target) low = mid + 1;
        else high = mid - 1;
    }
    return false;
}
```

## Walk through an example

3 rows of 4, target 3.
1. low 0, high 11, mid 5: row 1, column 1: 11 is too large. high = 4.
1. mid 2: 5 is too large. high = 1.
1. mid 0: 1 is too small. low = 1.
1. mid 1: 3. Return true.

## Why it works, and what it costs

The range halves each time: O(log(m · n)).

## What stays true at every step

If the target exists, its number k is between `low` and `high`.

## Common mistakes

- Dividing by the number of rows. It must be the number of columns.
- Using this for the other version, where rows overlap.

## An input that breaks a tempting shortcut

`[[1, 3]]`, target 3. If you divide by the number of rows (1), cell 1 becomes row 1, which does not exist. The right answer is **true**.

## What the interviewer asks next

- **Only rows and columns are sorted, and rows overlap?** Start at the top right. Too large: go left. Too small: go down. This takes m + n steps.
- **The rows are on different disks?** First search the row by its first value, then read only this row.

## Remember this

A grid sorted like a book is one list.

## Similar problems to practise

- [Search a 2D Matrix II](https://leetcode.com/problems/search-a-2d-matrix-ii/) (medium). Rows and columns are sorted, but rows overlap: walk from the top right corner.
- [Binary Search](/problems/binary-search) (easy). The same search on one line.
