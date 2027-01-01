## The problem

Koko loves bananas. There are several piles, and `piles[i]` is the number of bananas in pile `i`. The guards are away and will be back in `h` hours.

Koko chooses an eating speed of `k` bananas per hour. In each hour she chooses one pile and eats `k` bananas from it. If the pile has fewer than `k`, she eats all of them and does nothing else in that hour.

She likes to eat slowly, but she wants to finish all the bananas before the guards return. Return the **smallest** whole number `k` that lets her finish within `h` hours.

## Examples

### Example 1

[[example 1]]

With speed 4 she needs 1 + 2 + 2 + 3 = 8 hours. With speed 3 she would need 1 + 2 + 3 + 4 = 10 hours, which is too long.

### Example 2

[[example 2]]

There are five piles and five hours, so each pile must be finished in one hour. The speed must be as large as the largest pile.

## Limits

- 1 ≤ piles.length ≤ 10,000
- piles.length ≤ h ≤ 10^9
- 1 ≤ piles[i] ≤ 10^9

[[try-first]]

## Understand it first

If someone tells you a speed, it is easy to check whether it works. And there is order in the speeds: if speed 10 is fast enough, then 11 is too. So on a line of all speeds, the answers are "no, no, no, yes, yes, yes". You are looking for the **first yes**. That is binary search, although no sorted array is given.

## The limit that decides

h is at least the number of piles, so there is always an answer.

## Start simple: brute force

[[cost O(n·max) | O(1)]]

Try speed 1, then 2, then 3, and stop at the first one that works. The piles may contain a billion bananas, so this can take a billion rounds.

```js
function minEatingSpeed(piles, h) {
  for (let speed = 1; ; speed++) {
    let hours = 0;
    for (const pile of piles) hours += Math.ceil(pile / speed);
    if (hours <= h) return speed;
  }
}
```

```py
def minEatingSpeed(piles, h):
    speed = 1
    while sum((pile + speed - 1) // speed for pile in piles) > h:
        speed += 1
    return speed
```

```cpp
int minEatingSpeed(vector<int>& piles, int h) {
    for (int speed = 1;; speed++) {
        long long hours = 0;
        for (int pile : piles) hours += (pile + speed - 1) / speed;
        if (hours <= h) return speed;
    }
}
```

## The best way: the key idea

[[cost O(n log max) | O(1)]]

This is called **binary search on the answer**. The slowest possible speed is 1. The fastest useful speed is the largest pile, because she cannot eat from two piles in one hour. Test the speed in the middle. If it works, the answer is this one or a smaller one. If it does not, the answer is larger.

## The solution, step by step

1. Write `canFinish(speed)`: each pile takes pile / speed hours, rounded **up**. Add them and compare with h.
1. Set lo = 1 and hi = the largest pile.
1. While lo < hi: test mid. If it works, set hi = mid. If not, set lo = mid + 1.
1. Return lo.

## The full code

```js
function minEatingSpeed(piles, h) {
  const canFinish = speed => {
    let hours = 0;
    for (const pile of piles) hours += Math.ceil(pile / speed);
    return hours <= h;
  };
  let lo = 1, hi = 0;
  for (const pile of piles) hi = Math.max(hi, pile);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (canFinish(mid)) hi = mid; // mid works, maybe slower works too
    else lo = mid + 1;
  }
  return lo;
}
```

```py
def minEatingSpeed(piles, h):
    def can_finish(speed):
        return sum((pile + speed - 1) // speed for pile in piles) <= h

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if can_finish(mid):
            hi = mid  # mid works, maybe slower works too
        else:
            lo = mid + 1
    return lo
```

```cpp
bool canFinish(vector<int>& piles, int h, int speed) {
    long long hours = 0;
    for (int pile : piles) hours += (pile - 1) / speed + 1; // ceiling division
    return hours <= h;
}

int minEatingSpeed(vector<int>& piles, int h) {
    int lo = 1, hi = *max_element(piles.begin(), piles.end());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canFinish(piles, h, mid)) hi = mid; // mid works, maybe slower works too
        else lo = mid + 1;
    }
    return lo;
}
```

## Walk through an example

Take piles [3, 6, 7, 11] and h = 8.
1. lo 1, hi 11, mid 6: 1 + 1 + 2 + 2 = 6 hours. It works. hi = 6.
1. lo 1, hi 6, mid 3: 1 + 2 + 3 + 4 = 10 hours. Too slow. lo = 4.
1. lo 4, hi 6, mid 5: 1 + 2 + 2 + 3 = 8 hours. It works. hi = 5.
1. lo 4, hi 5, mid 4: 1 + 2 + 2 + 3 = 8 hours. It works. hi = 4. The answer is 4.

## Why it works, and what it costs

One test goes through n piles, and there are about log(max) tests, at most 30 for a billion. The time is O(n · log max) and the memory is O(1).

## What stays true at every step

If a speed is enough, every higher one is enough as well. So the answers are first no and then yes. The search keeps two things: below `lo` everything is too slow, at `hi` it is enough.

## Common mistakes

- Rounding down the hours of a pile. 7 bananas at speed 4 take 2 hours.
- Starting with lo = 0, which leads to a division by zero.
- In C++, letting the sum of the hours overflow an int.

## An input that breaks a tempting shortcut

`piles = [1,9]`, `h = 3`. If you divide the total by the hours, you get 10 / 3, so 4. But she eats from only **one** pile per hour: 1 + 3 = 4 hours. The right answer is **5**. So round up for each pile separately.

## What the interviewer asks next

- **Why does binary search work without a sorted array?** If speed 7 is enough, 8 is, too. The answers are sorted: no, no, yes, yes.
- **What is a good lower limit?** All bananas divided by h, rounded up.

## Remember this

When you can check an answer easily, and larger answers stay possible, search the answers with binary search.

## Similar problems to practise

- [Capacity To Ship Packages Within D Days](/problems/capacity-to-ship-packages-within-d-days) (medium). The low end is the heaviest package, not 1.
- [Split Array Largest Sum](/problems/split-array-largest-sum) (hard). Same check, harder wording.
- [Minimum Number of Days to Make m Bouquets](https://leetcode.com/problems/minimum-number-of-days-to-make-m-bouquets/) (medium). The check counts neighbouring flowers in bloom.
- [Find the Smallest Divisor Given a Threshold](https://leetcode.com/problems/find-the-smallest-divisor-given-a-threshold/) (medium). Identical formula.
- [Minimum Time to Complete Trips](https://leetcode.com/problems/minimum-time-to-complete-trips/) (medium). Search over time.
- [Magnetic Force Between Two Balls](https://leetcode.com/problems/magnetic-force-between-two-balls/) (medium). "Largest minimum": search for the last yes, not the first.
