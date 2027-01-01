## The problem

Sort `arr1` so that its values stand in the same order as in `arr2`. Values that are not in `arr2` come at the end, from small to large.

## Examples

### Example 1

[[example 1]]

First all 2, then 1, 4, 3, 3, 9, 6. At the end 7 and 19.

### Example 2

[[example 2]]

17 and 44 are not in the second array.

## Limits

- 1 ≤ arr1.length ≤ 1,000
- 0 ≤ value ≤ 1,000
- arr2 has different values, all of them in arr1

[[try-first]]

## Understand it first

The values are between 0 and 1,000. So you need not compare them. You can count how often each appears and then write them down in any order you want.

## The limit that decides

“0 ≤ value ≤ 1,000” is the invitation to count.

## Start simple: brute force

[[cost O(n log n) | O(n)]]

Sort with a comparison function: first by the place in `arr2`, then by value. This is short and good.

```py
def relativeSortArray(arr1, arr2):
    place = {v: i for i, v in enumerate(arr2)}
    return sorted(arr1, key=lambda v: (place.get(v, len(arr2)), v))
```

## The best way: the key idea

[[cost O(n + 1,000) | O(1,000)]]

Count each value. Go over `arr2` and write each value as often as it was counted. Then go over 0 to 1,000 and write what is left.

## The solution, step by step

1. Count.
1. Write the values in the order of `arr2`.
1. Write the others from small to large.

## The full code

```js
function relativeSortArray(arr1, arr2) {
  const count = new Array(1001).fill(0), out = [];
  for (const v of arr1) count[v]++;
  const write = v => { while (count[v] > 0) { out.push(v); count[v]--; } };
  arr2.forEach(write);
  for (let v = 0; v <= 1000; v++) write(v);
  return out;
}
```

```py
def relativeSortArray(arr1, arr2):
    count = [0] * 1001
    for v in arr1:
        count[v] += 1
    out = []
    for v in [*arr2, *range(1001)]:
        out += [v] * count[v]
        count[v] = 0
    return out
```

```cpp
vector<int> relativeSortArray(vector<int>& arr1, vector<int>& arr2) {
    vector<int> count(1001, 0), out;
    for (int v : arr1) count[v]++;
    auto write = [&](int v) { while (count[v] > 0) { out.push_back(v); count[v]--; } };
    for (int v : arr2) write(v);
    for (int v = 0; v <= 1000; v++) write(v);
    return out;
}
```

## Walk through an example

`[1, 0, 2]` with `[2]`. Counts: one each. First 2, then 0 and 1: `[2, 0, 1]`.

## Why it works, and what it costs

One walk over the array and one over the range of values. There are no comparisons, so the limit n log n does not apply.

## What stays true at every step

After each written value, `out` is the right beginning of the answer, and `count` holds what is left.

## Common mistakes

- Counting sort with a huge range of values. Then the range costs more than the sorting.
- A comparison that forgets the values without a place.

## An input that breaks a tempting shortcut

`arr1 = [3, 3, 1]`, `arr2 = [3]`. If you write each value of arr2 once, a 3 is lost. The right answer is **[3, 3, 1]**.

## What the interviewer asks next

- **Values up to a billion?** Use the comparison, or radix sort digit by digit.
- **Is counting sort stable?** Here it does not matter. With whole records it does: then use running sums of the counts.

## Remember this

Small range: count, do not compare.

## Similar problems to practise

- [Sort an Array](/problems/sort-an-array) (medium). Write a general sort yourself.
- [Sort Colors](/problems/sort-colors) (medium). Only three values.
- [Top K Frequent Elements](/problems/top-k-frequent-elements) (medium). Buckets by count.
