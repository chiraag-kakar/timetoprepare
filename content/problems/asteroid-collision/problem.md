## The problem

You are given an array `asteroids`. Each number is one asteroid in a row. The absolute value is its size. The sign is its direction: positive means it flies to the right, negative means it flies to the left. All asteroids have the same speed.

When two asteroids meet, the smaller one explodes. If both have the same size, both explode. Two asteroids flying in the same direction never meet.

Return the asteroids that are left after all collisions, in their order from left to right.

## Examples

### Example 1

[[example 1]]

10 flies right and -5 flies left. They meet, and the 5 explodes. 5 and 10 both fly to the right and never meet.

### Example 2

[[example 2]]

Both have size 8, so both explode, and nothing is left.

## Limits

- 2 ≤ asteroids.length ≤ 10,000
- -1000 ≤ asteroids[i] ≤ 1000
- no zeroes

[[try-first]]

## Understand it first

When can two neighbours collide at all? Only when the left one flies right and the right one flies left: → ←. In the other three cases, → →, ← ← and ← →, they never meet. A new asteroid flying left meets the **nearest** asteroid that flies right first, and that is the last survivor you have written down.

## The limit that decides

No zero, so each one has a clear direction.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Look for a neighbouring pair "positive, negative", let them collide, and remove the loser. Start again until there is no such pair. After each collision you search from the beginning, so this is O(n²).

```js
function asteroidCollision(asteroids) {
  const a = [...asteroids];
  for (let i = 0; i + 1 < a.length; ) {
    if (a[i] > 0 && a[i + 1] < 0) {
      const diff = a[i] + a[i + 1];
      if (diff === 0) a.splice(i, 2);
      else a.splice(diff > 0 ? i + 1 : i, 1);
      i = 0; // start over
    } else i++;
  }
  return a;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Keep the survivors on a stack. An asteroid that flies right is simply pushed. An asteroid that flies left has to fight with the top of the stack as long as the top flies right. It continues until it explodes, or until there is nobody left who flies towards it. In that case it survives and is pushed.

## The solution, step by step

1. For each asteroid a, assume that it survives.
1. While it survives, flies left, and the top of the stack flies right, compare the sizes.
1. If the top is smaller or equal, the top explodes: pop it.
1. If the top is larger or equal, a explodes: it does not survive.
1. If a has survived, push it.

## The full code

```js
function asteroidCollision(asteroids) {
  const alive = [];
  for (const a of asteroids) {
    let survives = true;
    while (survives && a < 0 && alive.length && alive[alive.length - 1] > 0) {
      const top = alive[alive.length - 1];
      if (top <= -a) alive.pop();
      if (top >= -a) survives = false;
    }
    if (survives) alive.push(a);
  }
  return alive;
}
```

```py
def asteroidCollision(asteroids):
    alive = []
    for a in asteroids:
        survives = True
        while survives and a < 0 and alive and alive[-1] > 0:
            top = alive[-1]
            if top <= -a:
                alive.pop()
            if top >= -a:
                survives = False
        if survives:
            alive.append(a)
    return alive
```

```cpp
vector<int> asteroidCollision(vector<int>& asteroids) {
    vector<int> alive;
    for (int a : asteroids) {
        bool survives = true;
        while (survives && a < 0 && !alive.empty() && alive.back() > 0) {
            int top = alive.back();
            if (top <= -a) alive.pop_back();
            if (top >= -a) survives = false;
        }
        if (survives) alive.push_back(a);
    }
    return alive;
}
```

## Walk through an example

Take `[10, 2, -5, -10]`.
1. 10 and 2 fly right. The stack is [10, 2].
1. -5 meets 2: the 2 explodes. Then it meets 10: the -5 explodes. The stack is [10].
1. -10 meets 10: the same size, so both explode. The stack is empty.
1. The result is an empty list.

## Why it works, and what it costs

Each asteroid is pushed at most once and popped at most once, so the time is O(n), although there is a loop inside a loop. The stack holds up to n asteroids: O(n) memory. Note how equal sizes are handled: both conditions are true, so both explode.

## What stays true at every step

The stack holds the survivors so far, and among them no two can collide: first those that fly left, then those that fly right. A new one flying left destroys from the top until it meets something as large or larger, or something that also flies left.

## Common mistakes

- Stopping after one collision. A large asteroid can destroy several smaller ones in a row.
- Letting ← and → collide. They fly away from each other.
- Forgetting the case of equal sizes.

## An input that breaks a tempting shortcut

`asteroids = [-2,2]`. Both fly **away** from each other, so nothing happens: **[-2,2]**. Whoever only checks for different signs lets them collide. For equal sizes, both disappear, also the new one.

## What the interviewer asks next

- **How many steps in total?** Each asteroid goes onto the stack once and leaves it at most once.
- **They have different speeds?** Then the order of collisions matters: a heap by time.

## Remember this

When a new item can destroy the most recent ones, one after the other, use a stack.

## Similar problems to practise

- [Robot Collisions](https://leetcode.com/problems/robot-collisions/) (hard). Same fight with health, after sorting by position.
- [Remove All Adjacent Duplicates In String](https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string/) (easy). The simplest version: equal neighbours vanish.
- [Car Fleet](https://leetcode.com/problems/car-fleet/) (medium). Sort by position; slower cars absorb faster ones.
- [Removing Stars From a String](https://leetcode.com/problems/removing-stars-from-a-string/) (medium). Each star deletes the item on top.
