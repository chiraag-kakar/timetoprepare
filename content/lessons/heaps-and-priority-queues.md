---
sources: [["Python: heapq", "https://docs.python.org/3/library/heapq.html"]]
---

A **heap** is a structure that always gives you the smallest (or the largest) element immediately. New elements can be added at any time. It is also called a **priority queue**.

## How it works
Think of the emergency room of a hospital. It is not the person who came first who is treated first, but the most urgent one. Nobody needs a complete list sorted by urgency. You only need to know: who is next?

A heap is a tree with one simple rule: **each parent is smaller than its children** (min heap). So the smallest element is at the top. The children themselves are in no particular order.

- Look at the top: O(1).
- Add: put the new element at the end, and swap it upwards while it is smaller than its parent. O(log n).
- Remove the top: put the last element at the top, and swap it downwards. O(log n).

The tree is stored in a normal array. The children of position i are at 2i + 1 and 2i + 2.

## Three typical uses
**The k largest elements.** Keep a **min** heap with only k elements. On top is the weakest of the best k. If a new element is larger, it replaces the top. For [5, 1, 9, 3, 7] and k = 2: the heap holds [1, 5], then 9 replaces 1: [5, 9], 3 is too small, 7 replaces 5: [7, 9]. This takes O(n log k).

**Merging k sorted lists.** The heap contains the first element of each list. Take the smallest and add the next one from the same list.

**The median of a stream.** Use two heaps: a max heap for the smaller half, a min heap for the larger half. The middle is always at the top of one or both.

## Common mistakes
- Using a max heap for the k largest. You need quick access to the **weakest** of them.
- Expecting that the array of a heap is sorted. Only the top is certain.
- Python's `heapq` is a min heap. For a max heap, store the negative values. Since Python 3.14, there are also `heappush_max` and `heappop_max`, but many judges still run older versions.


## Which heap? It feels the wrong way round

| You want | Keep | On top |
|---|---|---|
| the k **largest** | a **min**-heap with k values | the weakest of the best |
| the k **smallest** | a **max**-heap with k values | the weakest of the best |
| always the next most urgent | a heap of everything | the most urgent |

The one on top is the one that may be thrown out.

## Calculate before you choose
The 10 largest of 10 million values:

- Sorting: 10 million · 23 = 230 million steps, and all values in memory.
- Heap with 10 places: at most 10 million · 3.3 = 33 million, and **ten** values in memory. Most values are refused by one comparison.

With k close to n, sorting wins.

## A failure, traced
A heap holds tasks by priority. Somebody changes the priority of a task **inside** the heap. The heap does not notice. The task stays in the wrong place, and the next `pop` returns something else. Repair: put in the task again with the new priority, and ignore the old entry when it comes out (“lazy deletion”). Dijkstra does exactly this.

**When not to use it:** to find an arbitrary element, or to remove one from the middle. And with priorities from 1 to 5, five simple queues are faster.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Kth Largest Element in a Stream](/problems/kth-largest-element-in-a-stream): keep only the k best. The worst of them is the answer.
2. [Kth Largest Element in an Array](/problems/kth-largest-element-in-an-array): find the k-th item without sorting everything.
3. [Top K Frequent Elements](/problems/top-k-frequent-elements): swap sorting for buckets when counts are small.
4. [Task Scheduler](/problems/task-scheduler): compute a schedule from the busiest item.
5. [Find Median from Data Stream](/problems/find-median-from-data-stream): hold the middle between two heaps.

## The code to know by heart

[[template heap]]

## Interview questions
**Why not simply sort?** Sorting costs O(n log n) and has to be repeated when new elements arrive. A heap needs O(log n) for each new element.

**How quickly can you build a heap from n elements?** In O(n), if you repair the array from the back to the front. Adding them one after the other takes O(n log n).

**The k largest of a stream: why a min-heap of size k and not a max-heap?** On top lies the smallest of the best k, so exactly the one that has to go when a better one arrives. Each number costs O(log k), and only k are stored. With a max-heap, you would have to keep all n.

**How do you change a priority in the heap?** Usually not at all: add a second entry, and throw away the outdated one when it comes to the top ("lazy deletion"). Dijkstra does this. The heap becomes somewhat larger, but the code remains simple.
