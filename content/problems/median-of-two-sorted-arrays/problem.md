## The problem

You are given two arrays, `nums1` and `nums2`, both sorted from small to large. They have the lengths `m` and `n`, and one of them may be empty.

Return the **median** of all the numbers in both arrays together. The median is the middle value of the sorted list. If the total count is even, there are two middle values, and the median is their average.

The time must be O(log (m + n)).

## Examples

### Example 1

[[example 1]]

Together the numbers are 1, 2, 3. The middle one is 2.

### Example 2

[[example 2]]

Together the numbers are 1, 2, 3, 4. The average of 2 and 3 is 2.5.

## Limits

- 0 ≤ m, n ≤ 1000
- 1 ≤ m + n ≤ 2000

[[try-first]]

## Understand it first

The median cuts all the numbers into a small half and a large half. You do not have to know the order inside the halves. You only need to know the **cut**: how many numbers of the small half come from the first array, and how many from the second. As soon as you choose the first number, the second one follows, because both together must make half of everything.

## The limit that decides

O(log(m + n)) is asked for. Merging would be O(m + n).

## Start simple: brute force

[[cost O((m+n) log(m+n)) | O(m+n)]]

Join both arrays, sort, and take the middle. This costs O((m + n) log(m + n)).

```js
function findMedianSortedArrays(nums1, nums2) {
  const all = [...nums1, ...nums2].sort((a, b) => a - b), n = all.length;
  return (all[(n - 1) >> 1] + all[n >> 1]) / 2;
}
```

```py
def findMedianSortedArrays(nums1, nums2):
    both = sorted(nums1 + nums2)
    n = len(both)
    return (both[(n - 1) // 2] + both[n // 2]) / 2
```

```cpp
double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
    vector<int> both = nums1;
    both.insert(both.end(), nums2.begin(), nums2.end());
    sort(both.begin(), both.end());
    int n = both.size();
    return (both[(n - 1) / 2] + both[n / 2]) / 2.0;
}
```

## A better way

[[cost O(m + n) | O(1)]]

Walk through both arrays with two pointers, as when merging, but stop at the middle. There is no need to store the merged list. This is O(m + n) time and O(1) memory, and easy to write.

```js
function findMedianSortedArrays(nums1, nums2) {
  const n = nums1.length + nums2.length;
  let i = 0, j = 0, prev = 0, cur = 0;
  for (let step = 0; step <= n >> 1; step++) {
    prev = cur;
    const takeFirst = j >= nums2.length || (i < nums1.length && nums1[i] <= nums2[j]);
    cur = takeFirst ? nums1[i++] : nums2[j++];
  }
  return n % 2 ? cur : (prev + cur) / 2;
}
```

```py
def findMedianSortedArrays(nums1, nums2):
    n = len(nums1) + len(nums2)
    i = j = now = before = 0
    for _ in range(n // 2 + 1):
        before = now
        if j == len(nums2) or (i < len(nums1) and nums1[i] <= nums2[j]):
            now = nums1[i]
            i += 1
        else:
            now = nums2[j]
            j += 1
    return now / 1 if n % 2 else (before + now) / 2
```

```cpp
double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
    int n = nums1.size() + nums2.size(), i = 0, j = 0, now = 0, before = 0;
    for (int step = 0; step <= n / 2; step++) {
        before = now;
        if (j == nums2.size() || (i < nums1.size() && nums1[i] <= nums2[j])) now = nums1[i++];
        else now = nums2[j++];
    }
    return n % 2 ? now : (before + now) / 2.0;
}
```

## The best way: the key idea

[[cost O(log min(m, n)) | O(1)]]

Use binary search for the cut in the **shorter** array. If you take i numbers from it for the left half, then you take half - i from the other. The cut is right when everything on the left is at most as large as everything on the right. Since both arrays are sorted, only two comparisons are necessary: the last left number of A against the first right number of B, and the last left number of B against the first right number of A.

## The solution, step by step

1. Let A be the shorter array and half = (total + 1) / 2, rounded down.
1. Choose i in the middle of the possible range, and set j = half - i.
1. aLeft and aRight are the numbers next to the cut in A, and bLeft and bRight those in B. If a side is empty, use minus or plus infinity.
1. If aLeft > bRight, you took too many from A: move to the left. If bLeft > aRight, you took too few: move to the right.
1. Otherwise the cut is right. For an odd total, the median is the larger of aLeft and bLeft. For an even total, it is the average of that number and the smaller of aRight and bRight.

## The full code

```js
function findMedianSortedArrays(nums1, nums2) {
  let a = nums1, b = nums2;
  if (a.length > b.length) [a, b] = [b, a];
  const total = a.length + b.length, half = (total + 1) >> 1;
  let lo = 0, hi = a.length;
  while (true) {
    const i = (lo + hi) >> 1, j = half - i; // i from a, j from b on the left side
    const aLeft = i > 0 ? a[i - 1] : -Infinity, aRight = i < a.length ? a[i] : Infinity;
    const bLeft = j > 0 ? b[j - 1] : -Infinity, bRight = j < b.length ? b[j] : Infinity;
    if (aLeft > bRight) hi = i - 1;
    else if (bLeft > aRight) lo = i + 1;
    else if (total % 2) return Math.max(aLeft, bLeft);
    else return (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2;
  }
}
```

```py
def findMedianSortedArrays(nums1, nums2):
    a, b = nums1, nums2
    if len(a) > len(b):
        a, b = b, a
    total = len(a) + len(b)
    half = (total + 1) // 2
    lo, hi = 0, len(a)
    inf = float('inf')
    while True:
        i = (lo + hi) // 2  # i from a, j from b on the left side
        j = half - i
        a_left = a[i - 1] if i > 0 else -inf
        a_right = a[i] if i < len(a) else inf
        b_left = b[j - 1] if j > 0 else -inf
        b_right = b[j] if j < len(b) else inf
        if a_left > b_right:
            hi = i - 1
        elif b_left > a_right:
            lo = i + 1
        elif total % 2:
            return max(a_left, b_left)
        else:
            return (max(a_left, b_left) + min(a_right, b_right)) / 2
```

```cpp
double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
    vector<int>& a = nums1.size() <= nums2.size() ? nums1 : nums2;
    vector<int>& b = nums1.size() <= nums2.size() ? nums2 : nums1;
    int m = a.size(), n = b.size(), half = (m + n + 1) / 2, lo = 0, hi = m;
    while (true) {
        int i = (lo + hi) / 2, j = half - i; // i from a, j from b on the left side
        double aLeft = i > 0 ? a[i - 1] : -1e18, aRight = i < m ? a[i] : 1e18;
        double bLeft = j > 0 ? b[j - 1] : -1e18, bRight = j < n ? b[j] : 1e18;
        if (aLeft > bRight) hi = i - 1;
        else if (bLeft > aRight) lo = i + 1;
        else if ((m + n) % 2) return max(aLeft, bLeft);
        else return (max(aLeft, bLeft) + min(aRight, bRight)) / 2;
    }
}
```

## Walk through an example

Take A = [1, 3] and B = [2, 4, 5]. The total is 5, so half = 3.
1. i = 1, so j = 2. aLeft = 1, aRight = 3, bLeft = 4, bRight = 5.
1. bLeft 4 > aRight 3: too few from A. Move right.
1. i = 2, so j = 1. aLeft = 3, aRight = infinity, bLeft = 2, bRight = 4.
1. 3 ≤ 4 and 2 ≤ infinity: the cut is right. The total is odd: the larger of 3 and 2 is 3. The median is 3.

## Why it works, and what it costs

The binary search runs over the shorter array: O(log(min(m, n))) time and O(1) memory.

## What stays true at every step

The two left parts together always hold half of all numbers. There are only two mistakes: `leftA > rightB` (cut too far right in A) or `leftB > rightA` (too far left). Each one says in which direction to go, so binary search is allowed.

## Common mistakes

- Searching in the longer array. Then j can become negative.
- Forgetting the empty sides. Infinity as a placeholder avoids many special cases.
- Mixing up the odd and even cases. Test both with a tiny example.

## An input that breaks a tempting shortcut

`nums1 = [1,2]`, `nums2 = [3,4,5]`. The average of the two medians is (1.5 + 4) / 2 = 2.75. The right answer is **3**. Medians cannot be combined, and the same is true of p99 values from several servers.

## What the interviewer asks next

- **The k-th smallest of both?** The same cut, with k in place of the half.
- **More than two arrays?** Binary search over the value and count how many are smaller.

## Remember this

Do not search for the median itself. Search for the cut that leaves all smaller numbers on the left.

## Similar problems to practise

- [Kth Smallest Element in a Sorted Matrix](https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/) (medium). Search over the value and count how many are smaller.
- [K-th Smallest Prime Fraction](https://leetcode.com/problems/k-th-smallest-prime-fraction/) (medium). Search over a fraction.
- [Find K-th Smallest Pair Distance](https://leetcode.com/problems/find-k-th-smallest-pair-distance/) (hard). Search a distance, count pairs with two pointers.
- [Merge Sorted Array](/problems/merge-sorted-array) (easy). The linear merge behind the middle solution.
