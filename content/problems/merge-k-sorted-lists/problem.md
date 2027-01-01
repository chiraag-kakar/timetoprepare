## The problem

You are given an array `lists` with `k` linked lists. Each of these lists is sorted from small to large. Some of them may be empty.

Join all the lists into **one** sorted linked list, and return its first node.

## Examples

### Example 1

[[example 1]]

The lists 1 → 4 → 5, 1 → 3 → 4 and 2 → 6 become one sorted list with eight nodes.

### Example 2

[[example 2]]

There are no lists, so the result is empty.

## Limits

- 0 ≤ k ≤ 10,000
- the total number of nodes is at most 10,000

[[try-first]]

## Understand it first

With two sorted lists, you compare the two front nodes and take the smaller one. With k lists it is the same: the next node of the result is always the smallest of the k front nodes. The only new question is how to find the smallest of k nodes quickly, again and again.

## The limit that decides

Up to 10,000 lists, so looking at all first nodes in each step is too slow.

## Start simple: brute force

[[cost O(N log N) | O(N)]]

Collect all N values, sort them, and build a new list: O(N log N). It does not use the fact that the lists are sorted.

```js
function mergeKLists(lists) {
  const values = [];
  for (let node of lists) for (; node; node = node.next) values.push(node.val);
  values.sort((a, b) => a - b);
  const dummy = new ListNode();
  let tail = dummy;
  for (const v of values) tail = tail.next = new ListNode(v);
  return dummy.next;
}
```

```py
def mergeKLists(lists):
    values = []
    for node in lists:
        while node:
            values.append(node.val)
            node = node.next
    head = None
    for value in sorted(values, reverse=True):
        head = ListNode(value, head)
    return head
```

```cpp
ListNode* mergeKLists(vector<ListNode*>& lists) {
    vector<int> values;
    for (ListNode* node : lists)
        for (; node; node = node->next) values.push_back(node->val);
    sort(values.rbegin(), values.rend());
    ListNode* head = nullptr;
    for (int value : values) head = new ListNode(value, head);
    return head;
}
```

## A better way

[[cost O(N·k) | O(1)]]

Merge the first two lists, then the result with the third, and so on. The result gets longer and longer, and its nodes are read again in every round: O(N · k). A better version merges in **pairs**: list 1 with 2, 3 with 4, and so on, then the results in pairs. That needs only log k rounds, so O(N log k), without a heap.

```js
function mergeKLists(lists) {
  const mergeTwo = (a, b) => {
    const dummy = new ListNode();
    let tail = dummy;
    while (a && b) {
      if (a.val <= b.val) [tail.next, a] = [a, a.next];
      else [tail.next, b] = [b, b.next];
      tail = tail.next;
    }
    tail.next = a || b;
    return dummy.next;
  };
  return lists.reduce(mergeTwo, null);
}
```

```py
def mergeKLists(lists):
    def merge(a, b):
        head = tail = ListNode()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return head.next

    result = None
    for node in lists:
        result = merge(result, node)
    return result
```

```cpp
ListNode* merge(ListNode* a, ListNode* b) {
    ListNode head, *tail = &head;
    while (a && b) {
        ListNode*& smaller = a->val <= b->val ? a : b;
        tail = tail->next = smaller;
        smaller = smaller->next;
    }
    tail->next = a ? a : b;
    return head.next;
}

ListNode* mergeKLists(vector<ListNode*>& lists) {
    ListNode* result = nullptr;
    for (ListNode* node : lists) result = merge(result, node);
    return result;
}
```

## The best way: the key idea

[[cost O(N log k) | O(k)]]

Put the front node of each list into a **min-heap**. A heap always gives you the smallest element and needs only O(log k) steps to add or remove one. Take the smallest node, attach it to the result, and put its successor into the heap. So the heap always holds the current front of each list.

## The solution, step by step

1. Put the first node of each list that is not empty into the heap.
1. Create a dummy node and set tail to it.
1. While the heap is not empty: take the smallest node, attach it to tail, and move tail.
1. If this node has a next node, put that one into the heap.
1. Return dummy.next.

## The full code

```js
function mergeKLists(lists) {
  const heap = new Heap((a, b) => a.val - b.val);
  for (const node of lists) if (node) heap.push(node);
  const dummy = new ListNode();
  let tail = dummy;
  while (heap.size) {
    const node = heap.pop();
    tail = tail.next = node;
    if (node.next) heap.push(node.next);
  }
  return dummy.next;
}
```

```py
import heapq

def mergeKLists(lists):
    # i breaks ties, because nodes cannot be compared
    heap = [(node.val, i, node) for i, node in enumerate(lists) if node]
    heapq.heapify(heap)
    dummy = tail = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next
```

```cpp
ListNode* mergeKLists(vector<ListNode*>& lists) {
    auto later = [](ListNode* a, ListNode* b) { return a->val > b->val; };
    priority_queue<ListNode*, vector<ListNode*>, decltype(later)> heap(later);
    for (auto node : lists) if (node) heap.push(node);
    ListNode dummy, *tail = &dummy;
    while (!heap.empty()) {
        auto node = heap.top();
        heap.pop();
        tail = tail->next = node;
        if (node->next) heap.push(node->next);
    }
    return dummy.next;
}
```

## Walk through an example

Take 1 → 4, 1 → 3 and 2.
1. Heap: 1, 1, 2. Take a 1 and add its successor 4. Heap: 1, 2, 4.
1. Take the 1 and add its successor 3. Heap: 2, 3, 4.
1. Take 2. It has no successor. Heap: 3, 4.
1. Take 3, then 4. The result is 1, 1, 2, 3, 4.

## Why it works, and what it costs

Each of the N nodes goes into the heap once and out once, and each step costs O(log k): O(N log k) time. The heap holds at most k nodes: O(k) memory.

## What stays true at every step

The heap always holds the first node of every list that has not been used up. The smallest of all remaining nodes must be one of these, because each list is sorted. So the node taken is always the next in the result.

## Common mistakes

- Putting empty lists into the heap.
- In Python, comparing two nodes with equal values. Python then tries to compare the node objects and fails. Add a counter as a second part of the entry.

## An input that breaks a tempting shortcut

`lists = [[2],[],[1]]`. Whoever puts the first node of **every** list into the heap without checking crashes at the empty one. The right answer is **[1,2]**. The empty input `[]` must also work.

## What the interviewer asks next

- **Without a heap?** Merge in pairs: log k rounds over N nodes.
- **The lists are files?** The same method. Read each file in blocks.

## Remember this

To merge many sorted sources, keep only their front elements in a min-heap.

## Similar problems to practise

- [Merge Two Sorted Lists](/problems/merge-two-sorted-lists) (easy). The k = 2 case, no heap.
- [Kth Smallest Element in a Sorted Matrix](https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/) (medium). Rows are the sorted lists; stop after k pops.
- [Find K Pairs with Smallest Sums](https://leetcode.com/problems/find-k-pairs-with-smallest-sums/) (medium). Heap over pairs, expanding one step at a time.
- [Smallest Range Covering Elements from K Lists](https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/) (hard). Same heap, also track the current maximum.
- [Ugly Number II](https://leetcode.com/problems/ugly-number-ii/) (medium). Merge three generated sequences.
- [Design Twitter](https://leetcode.com/problems/design-twitter/) (medium). Merge the newest posts of everyone you follow.
