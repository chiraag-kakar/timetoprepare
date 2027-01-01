## The problem

You are given an array of integers `nums`. Sort it from small to large and return it.

You may not use the sort function of your language. Your solution should run in O(n log n) time and use as little extra memory as possible.

## Examples

### Example 1

[[example 1]]

The four numbers in ascending order.

### Example 2

[[example 2]]

Equal numbers stand next to each other after sorting.

## Limits

- 1 ≤ nums.length ≤ 50,000
- -50,000 ≤ nums[i] ≤ 50,000

[[try-first]]

## Understand it first

Sorting everything at once is hard. But two things are easy: a single element is already sorted, and two sorted lists can be joined into one by comparing only their front elements. If you split the array again and again until only single elements remain, and then join step by step, you have sorted it. This way of thinking is called **divide and conquer**.

## The limit that decides

O(n log n) without library functions.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Insertion sort, the way you sort cards in your hand: take the next number and slide it to the left until it is in the right place. For short lists this is very good. For long lists each number may travel through the entire list: O(n²).

```js
function sortArray(nums) {
  for (let i = 1; i < nums.length; i++)
    for (let j = i; j > 0 && nums[j] < nums[j - 1]; j--)
      [nums[j], nums[j - 1]] = [nums[j - 1], nums[j]];
  return nums;
}
```

## The best way: the key idea

[[cost O(n log n) | O(n)]]

**Merge sort.** Split the array into two halves. Sort each half in the same way, by calling the same function. Then merge the two sorted halves with two pointers: compare the two front elements, take the smaller one, and move that pointer.

## The solution, step by step

1. sort(lo, hi): if there is only one element, it is already sorted, so return.
1. Calculate the middle. Sort the left half, then the right half.
1. Merge: i points to the start of the left half, j to the start of the right half.
1. Always take the smaller of the two front elements. If one half is used up, take from the other.
1. Copy the merged result back into the array.

## The full code

```js
function sortArray(nums) {
  const sort = (lo, hi) => { // sorts nums[lo..hi]
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    sort(lo, mid);
    sort(mid + 1, hi);
    const merged = [];
    let i = lo, j = mid + 1;
    while (i <= mid || j <= hi) {
      if (j > hi || (i <= mid && nums[i] <= nums[j])) merged.push(nums[i++]);
      else merged.push(nums[j++]);
    }
    for (let k = 0; k < merged.length; k++) nums[lo + k] = merged[k];
  };
  sort(0, nums.length - 1);
  return nums;
}
```

```py
def sortArray(nums):
    def sort(lo, hi):  # sorts nums[lo..hi]
        if lo >= hi:
            return
        mid = (lo + hi) // 2
        sort(lo, mid)
        sort(mid + 1, hi)
        merged = []
        i, j = lo, mid + 1
        while i <= mid or j <= hi:
            if j > hi or (i <= mid and nums[i] <= nums[j]):
                merged.append(nums[i])
                i += 1
            else:
                merged.append(nums[j])
                j += 1
        nums[lo:hi + 1] = merged

    sort(0, len(nums) - 1)
    return nums
```

```cpp
void mergeSort(vector<int>& nums, int lo, int hi) { // sorts nums[lo..hi]
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(nums, lo, mid);
    mergeSort(nums, mid + 1, hi);
    vector<int> merged;
    int i = lo, j = mid + 1;
    while (i <= mid || j <= hi) {
        if (j > hi || (i <= mid && nums[i] <= nums[j])) merged.push_back(nums[i++]);
        else merged.push_back(nums[j++]);
    }
    copy(merged.begin(), merged.end(), nums.begin() + lo);
}

vector<int> sortArray(vector<int>& nums) {
    mergeSort(nums, 0, (int)nums.size() - 1);
    return nums;
}
```

## Walk through an example

Take `[5, 2, 3, 1]`.
1. Split into [5, 2] and [3, 1], and then into single elements.
1. Merge 5 and 2: [2, 5]. Merge 3 and 1: [1, 3].
1. Merge [2, 5] and [1, 3]: take 1, then 2, then 3, then 5.
1. The result is [1, 2, 3, 5].

## Why it works, and what it costs

Halving n elements until one remains takes about log n levels. On each level, every element is merged once, which is n steps. Together that is O(n log n), for every input. The merging needs a helper array: O(n) memory. Other choices: **quicksort** needs less memory and is usually faster, but has a worst case of O(n²). **Heapsort** needs only O(1) extra memory and is always O(n log n).

## What stays true at every step

When merging, both halves are sorted, and the output contains the smallest elements of both. For equal values, take the left one first. Then equal elements keep their order (stable), and that matters as soon as you sort objects.

## Common mistakes

- Forgetting the case with one element. The recursion would never end.
- Forgetting the rest of one half after the other is used up.
- Using < and not ≤ when comparing. Equal elements would change their order, and the sort would no longer be **stable**.

## An input that breaks a tempting shortcut

`nums = [9,10,2]`. In JavaScript, `sort()` without a comparison sorts as **text**: [10,2,9]. The right answer is **[2,9,10]**. Quicksort with the first element as the pivot is correct but needs n² steps for a list that is already sorted. A random pivot helps.

## What the interviewer asks next

- **Why not simply quicksort?** With an unlucky pivot it is n². Choose it at random.
- **Nearly sorted?** Insertion sort, or the built-in methods that use sorted runs.

## Remember this

Split until it is trivial, then merge sorted halves with two pointers.

## Similar problems to practise

- [Merge Sorted Array](/problems/merge-sorted-array) (easy). Only the merge step, filled from the back to stay in place.
- [Count of Smaller Numbers After Self](/problems/count-of-smaller-numbers-after-self) (hard). Count jumps from the right half during the merge.
- [Reverse Pairs](https://leetcode.com/problems/reverse-pairs/) (hard). One extra counting sweep before each merge.
- [Sort List](/problems/sort-list) (medium). Merge sort on a linked list, splitting with slow and fast pointers.
- [Relative Sort Array](/problems/relative-sort-array) (easy). Counting sort when values are small.
