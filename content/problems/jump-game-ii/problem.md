## The problem

You stand at the first place of an array. The number at each place says how far you may jump **at most** from there. Return the smallest number of jumps to the last place. The tests make sure that the end can be reached.

## Examples

### Example 1

[[example 1]]

From place 0 to place 1, and from there 3 steps to the end.

### Example 2

[[example 2]]

The same way works, although there is a 0 in the middle.

## Limits

- 1 ≤ nums.length ≤ 10,000
- The end can always be reached

[[try-first]]

## Understand it first

Throw a stone into water. The first wave is everything you can reach with one jump. The second wave is everything you can reach from the first wave, and so on. The answer is the number of the wave that touches the end. You do not need to know which way you took.

## The limit that decides

10,000 places: n² is 100 million steps in the worst case. Possible, but the interviewer wants O(n).

## Start simple: brute force

[[cost O(n²) | O(n)]]

Calculate the fewest jumps for each place from all places before it. It is right, but each place updates many others.

```js
function jump(nums) {
  const jumps = nums.map((_, i) => i ? Infinity : 0);
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j <= Math.min(i + nums[i], nums.length - 1); j++)
      jumps[j] = Math.min(jumps[j], jumps[i] + 1);
  return jumps[nums.length - 1];
}
```

```py
def jump(nums):
    jumps = [0] + [10 ** 9] * (len(nums) - 1)
    for i, far in enumerate(nums):
        for j in range(i + 1, min(i + far + 1, len(nums))):
            jumps[j] = min(jumps[j], jumps[i] + 1)
    return jumps[-1]
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Keep the end of the current wave and the farthest place that anyone in this wave can reach. When you arrive at the end of the wave, you must jump once more, and the next wave ends at the farthest place.

## The solution, step by step

1. `end` and `far` are 0.
1. Walk over all places except the last. Update `far`.
1. If you stand on `end`, count a jump and set `end = far`.
1. Return the count.

## The full code

```js
function jump(nums) {
  let jumps = 0, end = 0, far = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    far = Math.max(far, i + nums[i]);
    if (i === end) { // this wave is used up
      jumps++;
      end = far;
    }
  }
  return jumps;
}
```

```py
def jump(nums):
    jumps = end = far = 0
    for i in range(len(nums) - 1):
        far = max(far, i + nums[i])
        if i == end:  # this wave is used up
            jumps += 1
            end = far
    return jumps
```

```cpp
int jump(vector<int>& nums) {
    int jumps = 0, end = 0, far = 0;
    for (int i = 0; i + 1 < (int)nums.size(); i++) {
        far = max(far, i + nums[i]);
        if (i == end) { // this wave is used up
            jumps++;
            end = far;
        }
    }
    return jumps;
}
```

## Walk through an example

Take `[2, 3, 1, 1, 4]`.
1. Place 0: far 2. It is the end of the wave: 1 jump, end 2.
1. Place 1: far 4.
1. Place 2: it is the end of the wave: 2 jumps, end 4.
1. Place 3: nothing. The answer is 2.

## Why it works, and what it costs

One walk, three numbers. Why it is right: with k jumps you can reach exactly the places up to the end of wave k. Jumping later or to another place cannot reach farther.

## What stays true at every step

`end` is the farthest place that can be reached with `jumps` jumps. `far` is the farthest with one more.

## Common mistakes

- Walking up to the last place. If the wave ends exactly there, you count one jump too many.
- Always taking the longest jump. It may land on a bad place.

## An input that breaks a tempting shortcut

`nums = [2, 3, 1, 1, 4]`. Always jumping as far as possible goes 0, 2, 3, 4: three jumps. The right answer is **2**.

## What the interviewer asks next

- **Return the way itself.** Remember which place gave `far` in each wave.
- **Each jump has a cost?** Then waves no longer help. Use dynamic programming with a deque, or a shortest path.

## Remember this

Fewest equal steps: count waves.

## Similar problems to practise

- [Jump Game](/problems/jump-game) (medium). Can you reach the end at all?
- [Video Stitching](https://leetcode.com/problems/video-stitching/) (medium). Cover a time with the fewest pieces.
- [Minimum Number of Taps](https://leetcode.com/problems/minimum-number-of-taps-to-open-to-water-a-garden/) (hard). The same waves over intervals.
