## The problem

Sort a linked list from small to large and return its new first node. Aim for O(n log n) time.

## Examples

### Example 1

[[example 1]]

1, 2, 3, 4.

### Example 2

[[example 2]]

-1, 0, 3, 4, 5.

## Limits

- 0 ≤ number of nodes ≤ 50,000

[[try-first]]

## Understand it first

Quick ways to sort an array jump around in it. In a list you can only go forward. Merge sort fits: merging two sorted lists never jumps, and needs no second list, only other links.

## The limit that decides

O(n log n) on a list rules out inserting one by one.

## Start simple: brute force

[[cost O(n log n) | O(n)]]

Copy the values into an array, sort it, write them back. Say this first. It is honest and often the better code in practice.

```py
def sortList(head):
    values, node = [], head
    while node:
        values.append(node.val)
        node = node.next
    node = head
    for v in sorted(values):
        node.val, node = v, node.next
    return head
```

## The best way: the key idea

[[cost O(n log n) | O(log n)]]

Find the middle with a slow and a fast pointer, **cut** the list there, sort both halves with the same function, and merge.

## The solution, step by step

1. No node or one node: already sorted.
1. `slow` goes one step, `fast` two. Then `slow` ends the first half.
1. Cut after `slow`.
1. Sort both halves and merge them.

## The full code

```js
function sortList(head) {
  if (!head || !head.next) return head;
  let slow = head, fast = head.next;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  const middle = slow.next;
  slow.next = null; // cut
  let a = sortList(head), b = sortList(middle);
  const start = new ListNode();
  let end = start;
  while (a && b) {
    if (a.val <= b.val) { end.next = a; a = a.next; }
    else { end.next = b; b = b.next; }
    end = end.next;
  }
  end.next = a || b;
  return start.next;
}
```

```py
def sortList(head):
    if not head or not head.next:
        return head
    slow, fast = head, head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    middle, slow.next = slow.next, None  # cut
    a, b = sortList(head), sortList(middle)
    start = end = ListNode()
    while a and b:
        if a.val <= b.val:
            end.next, a = a, a.next
        else:
            end.next, b = b, b.next
        end = end.next
    end.next = a or b
    return start.next
```

```cpp
ListNode* sortList(ListNode* head) {
    if (!head || !head->next) return head;
    ListNode *slow = head, *fast = head->next;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    ListNode *a = head, *b = slow->next, start, *end = &start;
    slow->next = nullptr; // cut
    a = sortList(a);
    b = sortList(b);
    while (a && b) {
        if (a->val <= b->val) { end->next = a; a = a->next; }
        else { end->next = b; b = b->next; }
        end = end->next;
    }
    end->next = a ? a : b;
    return start.next;
}
```

## Walk through an example

Take 4, 2, 1, 3.
1. Cut: 4, 2 and 1, 3.
1. Sorted: 2, 4 and 1, 3.
1. Merge: 1, 2, 3, 4.

## Why it works, and what it costs

There are log2(n) levels, and each level merges n nodes. The calls are log2(n) deep.

## What stays true at every step

When a call returns, its part is sorted and ends with null.

## Common mistakes

- Starting `fast` at `head`. With two nodes, the first half then has both, and the function calls itself forever.
- Forgetting to cut.

## An input that breaks a tempting shortcut

`2, 1`. With `fast = head`, `slow` stops at the second node, and the first half is again 2, 1. It never ends. The right answer is **1, 2**.

## What the interviewer asks next

- **Really constant memory?** Work from below: merge pieces of 1, then 2, then 4. Without recursion.
- **Is it stable?** Yes, if you take the left node when both are equal.

## Remember this

List and sorting: merge sort.

## Similar problems to practise

- [Merge Two Sorted Lists](/problems/merge-two-sorted-lists) (easy). The merge step alone.
- [Insertion Sort List](https://leetcode.com/problems/insertion-sort-list/) (medium). Simpler, but O(n²).
- [Sort an Array](/problems/sort-an-array) (medium). In an array you can jump.
