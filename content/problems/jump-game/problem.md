## The problem

You are given an array `nums` of non-negative integers. You stand at index 0. The value `nums[i]` tells you the **largest** jump you may make from index i. You may also make a shorter jump. For example, with the value 3 you can go 1, 2 or 3 places forward.

Return `true` if you can reach the last index, otherwise `false`.

## Examples

### Example 1

[[example 1]]

Jump one step to index 1, and from there three steps to the last index.

### Example 2

[[example 2]]

Whatever you do, you land on index 3 at some point. Its value is 0, so you cannot go on.

## Limits

- 1 ≤ nums.length ≤ 10,000
- 0 ≤ nums[i] ≤ 100,000

[[try-first]]

## Understand it first

You do not have to say **how** you jump, but only whether you can arrive. So do not think about single jumps. Think of a light that shows how far you could go at best. Each cell that you can reach may move this light further forward. The question is only whether the light reaches the end.

## The limit that decides

10,000 places, so n² would pass. O(n) is what is wanted.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Try each length of jump from each index with recursion. The same indexes are tested again and again: exponential time.

```js
function canJump(nums) {
  const go = i => {
    if (i >= nums.length - 1) return true;
    for (let step = 1; step <= nums[i]; step++) if (go(i + step)) return true;
    return false;
  };
  return go(0);
}
```

## A better way

[[cost O(n²) | O(n)]]

Mark for each index whether it can be reached. Index i can be reached if there is an earlier reachable index j with j + nums[j] >= i. For each i you look at all j before it: O(n²).

```js
function canJump(nums) {
  const ok = nums.map((_, i) => i === 0);
  for (let i = 1; i < nums.length; i++)
    for (let j = 0; j < i; j++) if (ok[j] && j + nums[j] >= i) ok[i] = true;
  return ok[nums.length - 1];
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

If you can reach an index, you can also reach **every index before it**, because shorter jumps are allowed. So the marks are not needed. One number is enough: `reach`, the farthest index so far. Go from left to right. If you come to an index that is beyond reach, you are stuck. Otherwise extend reach to i + nums[i], if this is farther.

## The solution, step by step

1. Set reach = 0.
1. For each index i: if i > reach, return false.
1. Otherwise reach = the larger of reach and i + nums[i].
1. If you come to the end of the loop, return true.

## The full code

```js
function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}
```

```py
def canJump(nums):
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + jump)
    return True
```

```cpp
bool canJump(vector<int>& nums) {
    int reach = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i > reach) return false;
        reach = max(reach, i + nums[i]);
    }
    return true;
}
```

## Walk through an example

Take nums = [3, 2, 1, 0, 4].
1. i = 0: reach = 3.
1. i = 1: 1 + 2 = 3. i = 2: 2 + 1 = 3. i = 3: 3 + 0 = 3. The reach stays 3.
1. i = 4: 4 > 3, so you cannot come here. Return false.

## Why it works, and what it costs

One pass: O(n) time and O(1) memory. This is a **greedy** solution: at each moment you keep only the best possibility. It is correct here because a larger reach is never a disadvantage.

## What stays true at every step

All places up to `far` can be reached. If i is reachable, so is everything up to i + nums[i], without gaps, because you may also jump less far. So one number describes the whole set.

## Common mistakes

- Extending the reach before you check whether you can be at i at all.
- Always making the largest possible jump. In example 1 this happens to work, but in general the largest jump can end on a 0.

## An input that breaks a tempting shortcut

`nums = [2,3,0,1,4]`. Whoever always jumps **as far as possible** goes from 0 to 2 and is stuck at the 0. The right answer is **true**: first one step, then three.

## What the interviewer asks next

- **The fewest jumps?** Count waves. See “Jump Game II”.
- **Backwards?** Move the goal to the left whenever you can reach it.

## Remember this

When all smaller steps are allowed, one number is enough: the farthest place you can reach.

## Similar problems to practise

- [Jump Game II](/problems/jump-game-ii) (medium). Fewest jumps: treat reach ranges as BFS levels.
- [Jump Game III](https://leetcode.com/problems/jump-game-iii/) (medium). You can go left or right by a fixed amount: plain BFS.
- [Video Stitching](https://leetcode.com/problems/video-stitching/) (medium). The same range idea on clips.
- [Minimum Number of Taps to Open to Water a Garden](https://leetcode.com/problems/minimum-number-of-taps-to-open-to-water-a-garden/) (hard). Turn the taps into jumps.
- [Jump Game VII](https://leetcode.com/problems/jump-game-vii/) (medium). Reachability with a window: prefix sums.
