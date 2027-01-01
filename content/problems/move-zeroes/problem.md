## The problem

You are given an array of integers `nums`. Move all the zeros to the end of the array. All other numbers must keep the order they had before.

Change the array itself, without creating a copy of it. You do not have to return anything.

## Examples

### Example 1

[[example 1]]

The non-zero numbers are 1, 3, 12 in this order. They move to the front, and the two zeros fill the end.

### Example 2

[[example 2]]

There is only one zero, so nothing changes.

## Limits

- 1 ≤ nums.length ≤ 10,000

[[try-first]]

## Understand it first

It sounds like a task about moving zeros, but it is easier the other way round: **collect the non-zero numbers at the front**, in their order. The zeros then end up at the back by themselves.

## The limit that decides

In place, and the order of the other values must stay.

## Start simple: brute force

[[cost O(n) | O(n)]]

Create a new array. Copy all non-zero numbers into it, then fill the rest with zeros, and copy everything back. It is correct and takes O(n) time, but the question does not allow a second array.

```js
function moveZeroes(nums) {
  const kept = nums.filter(x => x !== 0);
  for (let i = 0; i < nums.length; i++) nums[i] = i < kept.length ? kept[i] : 0;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Use two positions that move at different speeds. `read` visits every number. `write` marks the place where the next non-zero number belongs. When `read` finds a non-zero number, swap it into the `write` place and move `write` one step. All places before `write` are always finished.

## The solution, step by step

1. Set write = 0.
1. For each index read from left to right: if `nums[read]` is not 0, swap `nums[write]` and `nums[read]`, and add one to write.
1. If it is 0, do nothing. Only read moves on.

## The full code

```js
function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
}
```

```py
def moveZeroes(nums):
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1
```

```cpp
void moveZeroes(vector<int>& nums) {
    int write = 0;
    for (int read = 0; read < (int)nums.size(); read++)
        if (nums[read] != 0) swap(nums[write++], nums[read]);
}
```

## Walk through an example

Take `[0, 1, 0, 3, 12]`.
1. read 0: the value is 0, nothing happens. write = 0.
1. read 1: the value is 1. Swap with place 0: `[1, 0, 0, 3, 12]`. write = 1.
1. read 2: the value is 0, nothing happens.
1. read 3: the value is 3. Swap with place 1: `[1, 3, 0, 0, 12]`. write = 2.
1. read 4: the value is 12. Swap with place 2: `[1, 3, 12, 0, 0]`. Done.

## Why it works, and what it costs

One pass with at most one swap per number gives O(n) time and O(1) memory. The order is kept because the non-zero numbers are written in the same order in which they are read. Between write and read there are only zeros, so each swap moves a zero to the right.

## What stays true at every step

Before `write` there are only numbers other than zero, in their old order. Between `write` and the reading pointer there are only zeros. So each swap exchanges a zero with the next number.

## Common mistakes

- Swapping zeros with numbers from the end of the array. That is short, but it destroys the order.
- Moving write even when the number was zero.

## An input that breaks a tempting shortcut

`nums = [0,0,1]`. If you remove zeros from the list while walking through it, the next number slides to the current place and is **skipped**. With two zeros in a row, one remains. The right answer is **[1,0,0]**.

## What the interviewer asks next

- **The fewest writes?** Swap only if the two positions differ.
- **The order does not matter?** Swap each zero with the last value.

## Remember this

One pointer reads everything, the other marks where the next good item goes.

## Similar problems to practise

- [Remove Duplicates from Sorted Array](/problems/remove-duplicates-from-sorted-array) (easy). Keep a value when it differs from the last one written.
- [Remove Element](https://leetcode.com/problems/remove-element/) (easy). Keep a value when it is not the target.
- [Remove Duplicates from Sorted Array II](https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/) (medium). Compare with the value two places back.
- [String Compression](https://leetcode.com/problems/string-compression/) (medium). Read whole runs, write compressed ones.
- [Sort Array By Parity](https://leetcode.com/problems/sort-array-by-parity/) (easy). The keep rule is "is even".
