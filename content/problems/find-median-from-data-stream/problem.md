## The problem

Numbers arrive one after the other, and at any time you may be asked for the median of all numbers so far. The median is the middle value of the sorted numbers. If their count is even, it is the average of the two middle values.

Create a class `MedianFinder` with:

- `addNum(num)` adds a number.
- `findMedian()` returns the median of all numbers added so far.

## Examples

### Example 1

[[example 1]]

For 1 and 2, the median is 1.5. After 3 has been added, the middle value is 2.

### Example 2

[[example 2]]

For -1 alone it is -1. For -5 and -1 it is -3.

## Limits

- -100,000 ≤ num ≤ 100,000
- at most 50,000 calls
- findMedian is only called after at least one number

[[try-first]]

## Understand it first

You do not need the complete order of the numbers. You only need the middle. So divide the numbers into two halves of equal size: the smaller ones and the larger ones. The median is where the halves meet: the **largest of the small half** and the **smallest of the large half**.

## The limit that decides

50,000 calls: inserting into a sorted array would also be possible, with O(n) for each.

## Start simple: brute force

[[cost O(n log n) median | O(n)]]

Store the numbers in a list, and sort it at every call of findMedian: O(n log n) per call.

```js
class MedianFinder {
  constructor() { this.nums = []; }
  addNum(num) { this.nums.push(num); }
  findMedian() {
    const a = [...this.nums].sort((x, y) => x - y), n = a.length;
    return (a[(n - 1) >> 1] + a[n >> 1]) / 2;
  }
}
```

```py
class MedianFinder:
    def __init__(self):
        self.nums = []

    def addNum(self, num):
        self.nums.append(num)

    def findMedian(self):
        self.nums.sort()
        n = len(self.nums)
        return (self.nums[(n - 1) // 2] + self.nums[n // 2]) / 2
```

```cpp
class MedianFinder {
    vector<int> nums;

public:
    MedianFinder() {}

    void addNum(int num) { nums.push_back(num); }

    double findMedian() {
        sort(nums.begin(), nums.end());
        int n = nums.size();
        return (nums[(n - 1) / 2] + nums[n / 2]) / 2.0;
    }
};
```

## A better way

[[cost O(n) add, O(1) median | O(n)]]

Keep the list sorted all the time. Finding the place for a new number is quick with binary search, but making room for it moves many numbers: O(n) per number. The median is then one access.

```js
class MedianFinder {
  constructor() { this.nums = []; }
  addNum(num) {
    let i = this.nums.length;
    while (i > 0 && this.nums[i - 1] > num) i--;
    this.nums.splice(i, 0, num);
  }
  findMedian() {
    const n = this.nums.length;
    return (this.nums[(n - 1) >> 1] + this.nums[n >> 1]) / 2;
  }
}
```

```py
import bisect

class MedianFinder:
    def __init__(self):
        self.nums = []  # always sorted

    def addNum(self, num):
        bisect.insort(self.nums, num)

    def findMedian(self):
        n = len(self.nums)
        return (self.nums[(n - 1) // 2] + self.nums[n // 2]) / 2
```

```cpp
class MedianFinder {
    vector<int> nums; // always sorted

public:
    MedianFinder() {}

    void addNum(int num) { nums.insert(lower_bound(nums.begin(), nums.end(), num), num); }

    double findMedian() {
        int n = nums.size();
        return (nums[(n - 1) / 2] + nums[n / 2]) / 2.0;
    }
};
```

## The best way: the key idea

[[cost O(log n) add, O(1) median | O(n)]]

Use **two heaps**. A max-heap `small` holds the smaller half and shows its largest number. A min-heap `large` holds the larger half and shows its smallest number. The numbers you need are always on top. After each insertion, make sure that the two sizes differ by at most one.

## The solution, step by step

1. addNum: put the number into `small`. Then move the largest of `small` to `large`. Now every number in small is at most as large as every number in large.
1. If `large` has more elements than `small`, move the smallest of `large` back to `small`.
1. findMedian: if `small` has one element more, its top is the median.
1. Otherwise the median is the average of the two tops.

## The full code

```js
class MedianFinder {
  constructor() {
    this.small = new Heap((a, b) => b - a); // smaller half, largest on top
    this.large = new Heap((a, b) => a - b); // larger half, smallest on top
  }
  addNum(num) {
    this.small.push(num);
    this.large.push(this.small.pop());
    if (this.large.size > this.small.size) this.small.push(this.large.pop());
  }
  findMedian() {
    if (this.small.size > this.large.size) return this.small.peek();
    return (this.small.peek() + this.large.peek()) / 2;
  }
}
```

```py
import heapq

class MedianFinder:
    def __init__(self):
        self.small = []  # smaller half, stored negated so the largest is on top
        self.large = []  # larger half, smallest on top

    def addNum(self, num):
        moved = -heapq.heappushpop(self.small, -num)
        heapq.heappush(self.large, moved)
        if len(self.large) > len(self.small):
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def findMedian(self):
        if len(self.small) > len(self.large):
            return -self.small[0]
        return (self.large[0] - self.small[0]) / 2
```

```cpp
class MedianFinder {
    priority_queue<int> small;                            // smaller half, largest on top
    priority_queue<int, vector<int>, greater<int>> large; // larger half, smallest on top
public:
    void addNum(int num) {
        small.push(num);
        large.push(small.top());
        small.pop();
        if (large.size() > small.size()) {
            small.push(large.top());
            large.pop();
        }
    }
    double findMedian() {
        if (small.size() > large.size()) return small.top();
        return (small.top() + large.top()) / 2.0;
    }
};
```

## Walk through an example

Add 5, then 2, then 8.
1. Add 5: into small, then to large. large is bigger, so 5 goes back. small [5], large [].
1. Add 2: into small [5, 2]. Move the largest, 5, to large. small [2], large [5]. The median is 3.5.
1. Add 8: into small [8, 2]. Move 8 to large: [5, 8]. large is bigger, so 5 moves to small. small [5, 2], large [8]. The median is 5.

## Why it works, and what it costs

Each insertion makes at most three heap moves: O(log n) time. The median needs only the two tops: O(1). All numbers are stored: O(n) memory.

## What stays true at every step

After every step, two things hold: everything in the lower heap is at most as large as everything in the upper one, and their sizes differ by at most 1. Then the median is at the top. The detour through the other heap (put it in here, move the top over there) secures the first condition without any comparison.

## Common mistakes

- Putting a new number directly into the smaller heap without comparing. A large number could end up in the small half. The detour through the other heap prevents this.
- In Python, `heapq` is always a min-heap. Store negative numbers to get a max-heap.

## An input that breaks a tempting shortcut

Numbers 5, 1, 9 one after the other. Suppose you put them into the two heaps in turn, without the detour. The lower one gets 5 and 9, the upper one 1. The tops are 9 and 1, and you report 9. The right median is 5. Equal sizes are not enough.

## What the interviewer asks next

- **All values lie between 0 and 100?** 101 counters are enough.
- **The median of the last k values?** Two heaps with delayed removal, or an ordered list.

## Remember this

For the middle of a stream, keep two halves in two heaps that show each other their border.

## Similar problems to practise

- [Sliding Window Median](https://leetcode.com/problems/sliding-window-median/) (hard). Also delete old values, using lazy deletion.
- [IPO](https://leetcode.com/problems/ipo/) (hard). Two heaps: one by cost, one by profit.
- [Finding MK Average](https://leetcode.com/problems/finding-mk-average/) (hard). Three ordered parts instead of two.
- [Total Cost to Hire K Workers](https://leetcode.com/problems/total-cost-to-hire-k-workers/) (medium). Two heaps, one for each end.
