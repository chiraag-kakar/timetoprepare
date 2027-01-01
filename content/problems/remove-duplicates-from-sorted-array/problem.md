## The problem

You have a sorted array `nums`. Some values appear more than once.

Move every different value to the front, in the same order, and return how many different values there are. What stands behind them does not matter. Use no second array.

The tests here check the number that you return.

## Examples

### Example 1

[[example 1]]

The different values are 1 and 2. The array begins with `1, 2`.

### Example 2

[[example 2]]

The different values are 0, 1, 2, 3, 4.

## Limits

- 1 ≤ nums.length ≤ 30,000
- nums is sorted

[[try-first]]

## Understand it first

The array is sorted, so equal values stand next to each other. To see whether a value is new, you only need to compare it with the last one that you kept.

## The limit that decides

The array is sorted and no extra memory is allowed. Without the sorting you would need a set.

## Start simple: brute force

[[cost O(n) | O(n)]]

Put all values into a set. It removes duplicates, but needs memory for all of them, and it does not use that the array is sorted.

```js
function removeDuplicates(nums) {
  const values = [...new Set(nums)];
  values.forEach((v, i) => nums[i] = v);
  return values.length;
}
```

```py
def removeDuplicates(nums):
    values = sorted(set(nums))
    nums[:len(values)] = values
    return len(values)
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Use two pointers in the same direction. `read` looks at every value. `write` is the next place to fill. If the value differs from the last one written, copy it to `write` and move on.

## The solution, step by step

1. The first value always stays, so begin with `write = 1`.
1. Go over the rest with `read`.
1. If `nums[read]` differs from `nums[write - 1]`, write it and increase `write`.
1. Return `write`.

## The full code

```js
function removeDuplicates(nums) {
  let write = 1;
  for (let read = 1; read < nums.length; read++)
    if (nums[read] !== nums[write - 1]) nums[write++] = nums[read];
  return write;
}
```

```py
def removeDuplicates(nums):
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write
```

```cpp
int removeDuplicates(vector<int>& nums) {
    int write = 1;
    for (int read = 1; read < (int)nums.size(); read++)
        if (nums[read] != nums[write - 1]) nums[write++] = nums[read];
    return write;
}
```

## Walk through an example

Take `[1, 1, 2]`.
1. `read = 1`: the value 1 equals the last written 1. Skip it.
1. `read = 2`: the value 2 is new. Write it at place 1, and `write` becomes 2.
1. Return 2. The array begins with `1, 2`.

## Why it works, and what it costs

One walk, so O(n), and two numbers of memory.

## What stays true at every step

Everything before `write` is final: these are the different values that were read so far, once each.

## Common mistakes

- Comparing with `nums[read - 1]` also works here, but not in the version where each value may stay twice, if the array was changed in between.
- Deleting from the middle of the array. Every deletion moves all later values, and the time becomes O(n²).

## An input that breaks a tempting shortcut

`nums = [1, 1, 1, 2]`. If you delete with `splice` while walking forward and always move on, you skip a value: after the first deletion the next 1 slides into the place you just left. You return 3. The right answer is **2**.

## What the interviewer asks next

- **Each value may stay twice?** Compare with `nums[write - 2]`.
- **The array is a file of 1 TB?** The method only reads forward and keeps one value, so it works on a stream.

## Remember this

A slow pointer writes, a fast pointer reads.

## Similar problems to practise

- [Remove Duplicates from Sorted Array II](https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/) (medium). Each value may stay twice: compare with the value two places back.
- [Remove Element](https://leetcode.com/problems/remove-element/) (easy). Write everything except one value.
- [Move Zeroes](/problems/move-zeroes) (easy). Write the non-zero values, then fill up with zeros.
