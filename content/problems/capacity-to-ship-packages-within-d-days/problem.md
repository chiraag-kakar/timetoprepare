## The problem

Packages stand on a belt. Each day a ship takes the next packages **in this order**, as long as their weight together is not more than its capacity. Return the smallest capacity with which all packages are away within `days` days.

## Examples

### Example 1

[[example 1]]

With 15: 1 to 5, then 6 and 7, then 8, then 9, then 10. With 14 it needs six days.

### Example 2

[[example 2]]

With 6: 3 and 2, then 2 and 4, then 1 and 4.

## Limits

- 1 ≤ days ≤ weights.length ≤ 50,000
- 1 ≤ weight ≤ 500

[[try-first]]

## Understand it first

It is hard to calculate the capacity directly. But if somebody tells you a capacity, you can check it in one walk. And if 20 is enough, 21 is enough, too. So the answers go no, no, no, yes, yes.

## The limit that decides

The order is fixed. If you could choose the order, the problem would be much harder (bin packing).

## Start simple: brute force

[[cost O(n · sum) | O(1)]]

Begin with the heaviest package and try each capacity until one is enough.

```py
def shipWithinDays(weights, days):
    size = max(weights)
    while True:
        used, load = 1, 0
        for w in weights:
            if load + w > size:
                used, load = used + 1, 0
            load += w
        if used <= days:
            return size
        size += 1
```

## The best way: the key idea

[[cost O(n log(sum)) | O(1)]]

Binary search the border between no and yes. The smallest possible value is the heaviest package. The largest useful value is the sum: then everything goes on the first day.

## The solution, step by step

1. `low` is the heaviest package, `high` the sum.
1. Take the middle and count the days it needs.
1. Enough: `high = mid`. Too small: `low = mid + 1`.
1. Where they meet is the answer.

## The full code

```js
function shipWithinDays(weights, days) {
  const enough = size => {
    let used = 1, load = 0;
    for (const w of weights) {
      if (load + w > size) { used++; load = 0; }
      load += w;
    }
    return used <= days;
  };
  let low = Math.max(...weights), high = weights.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (enough(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}
```

```py
def shipWithinDays(weights, days):
    def enough(size):
        used, load = 1, 0
        for w in weights:
            if load + w > size:
                used, load = used + 1, 0
            load += w
        return used <= days

    low, high = max(weights), sum(weights)
    while low < high:
        mid = (low + high) // 2
        if enough(mid):
            high = mid
        else:
            low = mid + 1
    return low
```

```cpp
int shipWithinDays(vector<int>& weights, int days) {
    auto enough = [&](int size) {
        int used = 1, load = 0;
        for (int w : weights) {
            if (load + w > size) { used++; load = 0; }
            load += w;
        }
        return used <= days;
    };
    int low = *max_element(weights.begin(), weights.end()), high = accumulate(weights.begin(), weights.end(), 0);
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (enough(mid)) high = mid;
        else low = mid + 1;
    }
    return low;
}
```

## Walk through an example

Take `[3, 2, 2, 4, 1, 4]` and 3 days. low 4, high 16.
1. 10 is enough (2 days). high = 10.
1. 7 is enough. high = 7.
1. 5 needs 4 days: 3+2, 2, 4+1, 4. low = 6.
1. 6 is enough. The answer is 6.

## Why it works, and what it costs

Each test walks over n packages. The range is at most 25 million here, so about 25 tests.

## What stays true at every step

Every capacity below `low` is too small, and `high` is always enough.

## Common mistakes

- Beginning with `low = 1`. Then a package may be heavier than the ship, and the count is wrong.
- Sorting the packages. The order is fixed.

## An input that breaks a tempting shortcut

`weights = [1, 2, 3, 1, 1]`, `days = 4`. “Sum divided by days” gives 2. The right answer is **3**: the heaviest package must fit.

## What the interviewer asks next

- **How do you recognise this kind?** “The smallest … so that …”, and a test that is easy and only gets easier.
- **Several ships a day?** Then each ship counts as a part of a day. The test stays the same.

## Remember this

Smallest value that still works: guess and test.

## Similar problems to practise

- [Koko Eating Bananas](/problems/koko-eating-bananas) (medium). Guess the speed.
- [Split Array Largest Sum](/problems/split-array-largest-sum) (hard). The same problem with another story.
- [Minimum Number of Days to Make m Bouquets](https://leetcode.com/problems/minimum-number-of-days-to-make-m-bouquets/) (medium). Guess the day.
