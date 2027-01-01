## The problem

You are given `head`, the first node of a linked list, and an integer `n`.

Remove the `n`-th node **counted from the end** and return the first node of the list. For n = 1 this is the last node. `n` is always valid, so it is at least 1 and at most the length of the list.

Follow-up: can you do it with only one pass through the list?

## Examples

### Example 1

[[example 1]]

Counted from the end, the nodes are 5, 4, ... The second one is 4, so it is removed.

### Example 2

[[example 2]]

The list has one node, and it is removed. The result is empty.

## Limits

- 1 ≤ number of nodes ≤ 30
- 1 ≤ n ≤ number of nodes

[[try-first]]

## Understand it first

In a linked list you can only walk forward, so "from the end" is awkward. And to remove a node, you do not need the node itself but the one **before** it, because its arrow has to skip the removed node. So the task is: find the node that stands just before the n-th from the end.

## The limit that decides

n is always valid, so there is no error case.

## Start simple: brute force

[[cost O(n) | O(n)]]

Walk through the list and store all nodes in an array. Then you can reach the right position directly from the end. It needs O(n) extra memory.

```js
function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head), nodes = [];
  for (let node = dummy; node; node = node.next) nodes.push(node);
  const before = nodes[nodes.length - n - 1];
  before.next = before.next.next;
  return dummy.next;
}
```

## A better way

[[cost O(n) | O(1)]]

Walk through the list twice. The first pass counts the length L. The node before the target has L - n nodes in front of it, counted with a dummy node. The second pass goes there and changes the arrow. This is O(n) time and O(1) memory, and it is a good answer.

```js
function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let length = 0;
  for (let node = head; node; node = node.next) length++;
  let before = dummy;
  for (let i = 0; i < length - n; i++) before = before.next;
  before.next = before.next.next;
  return dummy.next;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

One pass is enough with two pointers that keep a **fixed distance**. Send `lead` n steps ahead. Then move both pointers together. When lead reaches the end, the other pointer is exactly n nodes behind. It is like carrying a stick of length n through the list: when its front touches the end, its back marks the place.

## The solution, step by step

1. Create a dummy node in front of head. Set before = dummy and lead = head.
1. Move lead n steps forward.
1. Move lead and before together until lead is null.
1. Now before stands just before the target. Skip it: before.next = before.next.next.
1. Return dummy.next.

## The full code

```js
function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let lead = head, before = dummy;
  while (n-- > 0) lead = lead.next;
  while (lead) {
    lead = lead.next;
    before = before.next;
  }
  before.next = before.next.next;
  return dummy.next;
}
```

```py
def removeNthFromEnd(head, n):
    dummy = ListNode(0, head)
    lead, before = head, dummy
    for _ in range(n):
        lead = lead.next
    while lead:
        lead = lead.next
        before = before.next
    before.next = before.next.next
    return dummy.next
```

```cpp
ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0, head);
    ListNode *lead = head, *before = &dummy;
    while (n-- > 0) lead = lead->next;
    while (lead) {
        lead = lead->next;
        before = before->next;
    }
    before->next = before->next->next;
    return dummy.next;
}
```

## Walk through an example

Take 1 → 2 → 3 → 4 → 5 and n = 2.
1. lead starts at 1 and moves two steps, to 3. before is at the dummy.
1. Together: lead 4, before 1. lead 5, before 2. lead null, before 3.
1. before is at 3, and the next node is 4. Let 3 point to 5.
1. The result is 1 → 2 → 3 → 5.

## Why it works, and what it costs

lead walks through the list once: O(n) time. Two pointers: O(1) memory.

## What stays true at every step

The distance between the two pointers always stays the same. So when the front one is at the end, the back one stands exactly **before** the node to be removed. That is where you need it, because its arrow has to be changed.

## Common mistakes

- Working without a dummy node. If the first node has to go, there is no node before it. The dummy provides one.
- Stopping at the target itself and not one node earlier.

## An input that breaks a tempting shortcut

`head = [1,2]`, `n = 2`. The **first** node has to go, and nobody stands before it. Without a dummy node at the front, this ends with an error. The right answer is **[2]**.

## What the interviewer asks next

- **With recursion?** Count on the way back. It costs memory for each node.
- **Why the extra node in front?** So that removing the first node needs no special code.

## Remember this

To measure from the end, keep two pointers at a fixed distance.

## Similar problems to practise

- [Middle of the Linked List](https://leetcode.com/problems/middle-of-the-linked-list/) (easy). The gap grows instead of staying fixed.
- [Rotate List](https://leetcode.com/problems/rotate-list/) (medium). Find the k-th from the end and make it the new head.
- [Delete the Middle Node of a Linked List](https://leetcode.com/problems/delete-the-middle-node-of-a-linked-list/) (medium). Slow and fast, keeping the previous node.
- [Swapping Nodes in a Linked List](https://leetcode.com/problems/swapping-nodes-in-a-linked-list/) (medium). k-th from the start and k-th from the end.
- [Intersection of Two Linked Lists](https://leetcode.com/problems/intersection-of-two-linked-lists/) (easy). Switching heads cancels the length difference.
