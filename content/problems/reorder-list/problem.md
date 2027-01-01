## The problem

You are given `head`, the first node of a singly linked list L0 → L1 → L2 → … → Ln.

Change the order to: L0 → Ln → L1 → Ln-1 → L2 → Ln-2 → … So you take one node from the front, one from the back, the next from the front, and so on.

You may not change the values in the nodes. Only the links may be changed. The function changes the given list and returns nothing.

## Examples

### Example 1

[[example 1]]

First node 1, last node 4, then 2, then 3.

### Example 2

[[example 2]]

1, 5, 2, 4, and the middle node 3 remains at the end.

## Limits

- 1 ≤ number of nodes ≤ 50,000

[[try-first]]

## Understand it first

Walking from the front is easy, but walking from the back is impossible in a singly linked list, since there are no arrows backwards. But if you **reverse the second half**, its first node is the old last node. Then you can walk forward in both halves and take nodes in turn, as with a zip.

## The limit that decides

Only the links may change, not the values.

## Start simple: brute force

[[cost O(n²) | O(1)]]

From each front node, walk to the last node, cut it off and insert it after the front node. Finding the last node takes a full walk each time: O(n²).

```js
function reorderList(head) {
  let node = head;
  while (node && node.next && node.next.next) {
    let before = node;
    while (before.next.next) before = before.next;
    const last = before.next;
    before.next = null;
    last.next = node.next;
    node.next = last;
    node = last.next;
  }
}
```

```py
def reorderList(head):
    node = head
    while node and node.next and node.next.next:
        before = node
        while before.next.next:
            before = before.next
        last = before.next  # move the last node behind this one
        before.next = None
        last.next = node.next
        node.next = last
        node = last.next
```

```cpp
void reorderList(ListNode* head) {
    ListNode* node = head;
    while (node && node->next && node->next->next) {
        ListNode* before = node;
        while (before->next->next) before = before->next;
        ListNode* last = before->next; // move the last node behind this one
        before->next = nullptr;
        last->next = node->next;
        node->next = last;
        node = last->next;
    }
}
```

## A better way

[[cost O(n) | O(n)]]

Put all nodes into an array. Now you can reach both ends directly with two pointers and link the nodes one after the other. This is O(n) time and O(n) memory, and quick to write.

```js
function reorderList(head) {
  const nodes = [];
  for (let node = head; node; node = node.next) nodes.push(node);
  let lo = 0, hi = nodes.length - 1;
  while (lo < hi) {
    nodes[lo++].next = nodes[hi];
    if (lo < hi) nodes[hi--].next = nodes[lo];
  }
  if (nodes.length) nodes[lo].next = null;
}
```

```py
def reorderList(head):
    nodes, node = [], head
    while node:
        nodes.append(node)
        node = node.next
    lo, hi = 0, len(nodes) - 1
    while lo < hi:
        nodes[lo].next = nodes[hi]
        lo += 1
        if lo < hi:
            nodes[hi].next = nodes[lo]
            hi -= 1
    if nodes:
        nodes[lo].next = None
```

```cpp
void reorderList(ListNode* head) {
    vector<ListNode*> nodes;
    for (auto node = head; node; node = node->next) nodes.push_back(node);
    if (nodes.empty()) return;
    int lo = 0, hi = nodes.size() - 1;
    while (lo < hi) {
        nodes[lo++]->next = nodes[hi];
        if (lo < hi) nodes[hi--]->next = nodes[lo];
    }
    nodes[lo]->next = nullptr;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Combine three small steps you already know. **Find the middle** with a slow and a fast pointer. **Reverse** the second half. **Weave** the two halves together. None of the steps needs extra memory.

## The solution, step by step

1. Middle: move slow by one and fast by two until fast cannot continue. slow is then at the end of the first half.
1. Cut: remember slow.next as the second half and set slow.next = null.
1. Reverse the second half with prev, node and next.
1. Weave: take a node from the front half, then one from the reversed half, saving both next pointers before you change them.

## The full code

```js
function reorderList(head) {
  if (!head) return;
  let slow = head, fast = head;
  while (fast.next && fast.next.next) { // slow stops at the middle
    slow = slow.next;
    fast = fast.next.next;
  }
  let node = slow.next, back = null;
  slow.next = null; // cut
  while (node) { // reverse the second half
    const next = node.next;
    node.next = back;
    back = node;
    node = next;
  }
  let front = head;
  while (back) { // weave
    const frontNext = front.next, backNext = back.next;
    front.next = back;
    back.next = frontNext;
    front = frontNext;
    back = backNext;
  }
}
```

```py
def reorderList(head):
    if not head:
        return
    slow = fast = head
    while fast.next and fast.next.next:  # slow stops at the middle
        slow = slow.next
        fast = fast.next.next
    node, back = slow.next, None
    slow.next = None  # cut
    while node:  # reverse the second half
        node.next, back, node = back, node, node.next
    front = head
    while back:  # weave
        front_next, back_next = front.next, back.next
        front.next = back
        back.next = front_next
        front, back = front_next, back_next
```

```cpp
void reorderList(ListNode* head) {
    if (!head) return;
    ListNode *slow = head, *fast = head;
    while (fast->next && fast->next->next) { // slow stops at the middle
        slow = slow->next;
        fast = fast->next->next;
    }
    ListNode *node = slow->next, *back = nullptr;
    slow->next = nullptr; // cut
    while (node) { // reverse the second half
        ListNode* next = node->next;
        node->next = back;
        back = node;
        node = next;
    }
    ListNode* front = head;
    while (back) { // weave
        ListNode *frontNext = front->next, *backNext = back->next;
        front->next = back;
        back->next = frontNext;
        front = frontNext;
        back = backNext;
    }
}
```

## Walk through an example

Take 1 → 2 → 3 → 4 → 5.
1. The middle is 3. The halves are 1 → 2 → 3 and 4 → 5.
1. The reversed second half is 5 → 4.
1. Weave: 1 → 5, then → 2 → 4, then → 3.
1. The result is 1 → 5 → 2 → 4 → 3.

## Why it works, and what it costs

Each of the three steps goes through at most n nodes: O(n) time. Only a few pointers are used: O(1) memory. The first half is as long as the second or one node longer, so the weaving ends correctly.

## What stays true at every step

After the split, the first half has the same number of nodes as the second or one more. So while weaving, a node of the second half always finds a place, and the first half ends the list.

## Common mistakes

- Not cutting the first half. The old link stays, and the list becomes a circle.
- Changing a next pointer before saving it during the weaving.

## An input that breaks a tempting shortcut

`head = [1,2,3,4]`. If you do not **cut** the first half after the middle, the old arrow still points into the second half, and a circle appears: the program never ends. The right answer is **[1,4,2,3]**.

## What the interviewer asks next

- **With an array of nodes?** Simple: one pointer at each end. It costs O(n) memory.
- **Undo it?** Take every second node, and reverse this half.

## Remember this

Middle, reverse, weave. Large list problems are usually made of small ones.

## Similar problems to practise

- [Palindrome Linked List](/problems/palindrome-linked-list) (easy). Middle and reverse, then compare.
- [Odd Even Linked List](https://leetcode.com/problems/odd-even-linked-list/) (medium). Split and join, no reversing.
- [Maximum Twin Sum of a Linked List](https://leetcode.com/problems/maximum-twin-sum-of-a-linked-list/) (medium). Pair the ends and add.
- [Rearrange Array Elements by Sign](https://leetcode.com/problems/rearrange-array-elements-by-sign/) (medium). Weaving on an array.
