## The problem

Move each value of the array `k` places to the right. What falls out at the end comes back at the front. Change the array itself and use only constant extra memory.

## Examples

### Example 1

[[example 1]]

The last three, 5, 6, 7, come to the front.

### Example 2

[[example 2]]

The last two come to the front.

## Limits

- 1 ≤ nums.length ≤ 100,000
- 0 ≤ k ≤ 100,000

[[try-first]]

## Understand it first

The result has two blocks: the last k values, then the rest. If you reverse the whole array, both blocks are already in the right half, but each is backwards. So reverse each of them once more.

## The limit that decides

k can be larger than the array. This limit is there to catch you.

## Start simple: brute force

[[cost O(n · k) | O(1)]]

Move everything by one place and repeat this k times. With k = 50,000 and n = 100,000 this is 5 billion moves.

```py
def rotate(nums, k):
    for _ in range(k % len(nums)):
        nums.insert(0, nums.pop())
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Reverse all, reverse the first k, reverse the rest. Each reversal only swaps pairs.

## The solution, step by step

1. `k = k % n`, because n moves change nothing.
1. Reverse the whole array.
1. Reverse the first k values.
1. Reverse the others.

## The full code

```js
function rotate(nums, k) {
  const turn = (a, b) => {
    for (; a < b; a++, b--) [nums[a], nums[b]] = [nums[b], nums[a]];
  };
  k %= nums.length;
  turn(0, nums.length - 1);
  turn(0, k - 1);
  turn(k, nums.length - 1);
}
```

```py
def rotate(nums, k):
    def turn(a, b):
        while a < b:
            nums[a], nums[b] = nums[b], nums[a]
            a, b = a + 1, b - 1

    k %= len(nums)
    turn(0, len(nums) - 1)
    turn(0, k - 1)
    turn(k, len(nums) - 1)
```

```cpp
void rotate(vector<int>& nums, int k) {
    k %= nums.size();
    reverse(nums.begin(), nums.end());
    reverse(nums.begin(), nums.begin() + k);
    reverse(nums.begin() + k, nums.end());
}
```

## Walk through an example

Take 1 to 7 and k = 3.
1. All: 7 6 5 4 3 2 1.
1. First three: 5 6 7 4 3 2 1.
1. The rest: 5 6 7 1 2 3 4.

## Why it works, and what it costs

Each value is swapped at most twice: O(n).

## What stays true at every step

After the first reversal, each value is in the block where it belongs. The other two only repair the order.

## Common mistakes

- Forgetting `k % n`.
- Assigning a new array to `nums`. The caller does not see it.

## An input that breaks a tempting shortcut

`nums = [1, 2]`, `k = 3`. Without `k % n` you reverse outside of the array. The right answer is **[2, 1]**.

## What the interviewer asks next

- **To the left?** Rotate by n - k to the right.
- **Without moving anything?** Keep a start position and calculate `(start + i) % n`. This is how a ring buffer works.

## Remember this

Rotation is three reversals.

## Similar problems to practise

- [Rotate List](https://leetcode.com/problems/rotate-list/) (medium). In a linked list you cut and join.
- [Reverse Words in a String](https://leetcode.com/problems/reverse-words-in-a-string/) (medium). Reverse everything, then each word.
