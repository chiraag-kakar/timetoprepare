## The problem

Positions in a linked list are counted from 1. Reverse the nodes from position `left` to position `right` and leave the others. Return the first node. Try to do it in one walk.

## Examples

### Example 1

[[example 1]]

2, 3, 4 become 4, 3, 2.

### Example 2

[[example 2]]

A part with one node does not change.

## Limits

- 1 ≤ left ≤ right ≤ n ≤ 500

[[try-first]]

## Understand it first

The difficulty is not the reversal. It is the two seams: the node before the part and the node after it. If you hold on to the node before, you lose nothing.

## The limit that decides

“In one walk”: so do not measure the length first.

## Start simple: brute force

[[cost O(n) | O(n)]]

Copy the values, turn the part, write them back.

```py
def reverseBetween(head, left, right):
    values, node = [], head
    while node:
        values.append(node.val)
        node = node.next
    values[left - 1:right] = values[left - 1:right][::-1]
    node = head
    for v in values:
        node.val, node = v, node.next
    return head
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Stop at the node **before** the part. The first node of the part will become its last. Take the node after it out and put it directly behind `before`. Do this right - left times.

## The solution, step by step

1. Put an extra node in front of the list, so that position 1 is no special case.
1. Walk to the node before `left`.
1. `first` is the first node of the part. It never changes.
1. right - left times: take the node after `first` and put it behind `before`.

## The full code

```js
function reverseBetween(head, left, right) {
  const start = new ListNode(0, head);
  let before = start;
  for (let i = 1; i < left; i++) before = before.next;
  const first = before.next;
  for (let i = left; i < right; i++) {
    const moved = first.next;
    first.next = moved.next;
    moved.next = before.next;
    before.next = moved;
  }
  return start.next;
}
```

```py
def reverseBetween(head, left, right):
    start = before = ListNode(0, head)
    for _ in range(left - 1):
        before = before.next
    first = before.next
    for _ in range(right - left):
        moved = first.next
        first.next = moved.next
        moved.next = before.next
        before.next = moved
    return start.next
```

```cpp
ListNode* reverseBetween(ListNode* head, int left, int right) {
    ListNode start(0, head), *before = &start;
    for (int i = 1; i < left; i++) before = before->next;
    ListNode* first = before->next;
    for (int i = left; i < right; i++) {
        ListNode* moved = first->next;
        first->next = moved->next;
        moved->next = before->next;
        before->next = moved;
    }
    return start.next;
}
```

## Walk through an example

Take 1, 2, 3, 4, 5 with 2 and 4. before = 1, first = 2.
1. Move 3: 1, 3, 2, 4, 5.
1. Move 4: 1, 4, 3, 2, 5.

## Why it works, and what it costs

One walk to `right` at most: O(n).

## What stays true at every step

After each step, the part before `first` is reversed, and everything from `first.next` on is unchanged.

## Common mistakes

- No extra node in front. Then left = 1 needs its own code.
- Changing the links in the wrong order, so that the rest is lost.

## An input that breaks a tempting shortcut

`1, 2` with left = 1 and right = 2. Without the extra node you return the old first node, which is now the last: `1`. The right answer is **2, 1**.

## What the interviewer asks next

- **In groups of k?** Repeat this, with `first` as the next `before`.
- **In a list with two directions?** Swap both links of each node in the part.

## Remember this

Hold on to the node before the part.

## Similar problems to practise

- [Reverse Linked List](/problems/reverse-linked-list) (easy). The whole list.
- [Reverse Nodes in k-Group](/problems/reverse-nodes-in-k-group) (hard). Many parts, one after another.
- [Swap Nodes in Pairs](https://leetcode.com/problems/swap-nodes-in-pairs/) (medium). Parts of two.
