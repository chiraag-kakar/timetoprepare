## The problem

In a linked list, the last node may point back to an earlier node. Then the list runs in a circle.

Return the node where the circle begins. If there is no circle, return `null`. Do not change the list.

The tests here say which position the returned node has, or -1 for none.

## Examples

### Example 1

`list = 3, 2, 0, -4`, and the last node points back to position 1. The circle begins at the node with the value 2.

### Example 2

`list = 1, 2`, and the last node points back to position 0. The whole list is a circle.

## Limits

- 0 ≤ number of nodes ≤ 10,000

[[try-first]]

## Understand it first

A list with a circle looks like a stick with a ring. Call the length of the stick `a`. You want to find the place where the stick meets the ring. Two walkers can tell you that there is a ring. A little arithmetic also tells you where it begins.

## The limit that decides

The follow-up asks for O(1) memory. Without it, the set would be the better answer in real code, because it is obvious.

## Start simple: brute force

[[cost O(n) | O(n)]]

Walk and remember every node in a set. The first node that is already in the set is the beginning. This needs memory for all nodes.

```js
function detectCycle(head) {
  const seen = new Set();
  for (let node = head; node; node = node.next) {
    if (seen.has(node)) return node;
    seen.add(node);
  }
  return null;
}
```

```py
def detectCycle(head):
    seen = set()
    while head:
        if head in seen:
            return head
        seen.add(head)
        head = head.next
    return None
```

## The best way: the key idea

[[cost O(n) | O(1)]]

The fast walker takes two steps, the slow one takes one. When they meet, the slow one has made `a + b` steps, and the fast one `2(a + b)`. The difference, `a + b`, is a number of full rounds. So from the meeting point, `a` more steps lead exactly to the beginning of the ring. And from the head it is also `a` steps.

## The solution, step by step

1. Move `slow` by one and `fast` by two until they meet, or `fast` reaches the end.
1. At the end of a list without a circle, return null.
1. Put a new walker on the head.
1. Move both by one. They meet at the beginning of the circle.

## The full code

```js
function detectCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let start = head;
      while (start !== slow) {
        start = start.next;
        slow = slow.next;
      }
      return start;
    }
  }
  return null;
}
```

```py
def detectCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            start = head
            while start is not slow:
                start = start.next
                slow = slow.next
            return start
    return None
```

```cpp
ListNode* detectCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            ListNode* start = head;
            while (start != slow) {
                start = start->next;
                slow = slow->next;
            }
            return start;
        }
    }
    return nullptr;
}
```

## Walk through an example

Take 3, 2, 0, -4 with the circle from -4 back to 2. So a = 1, and the ring has 3 nodes.
1. Steps: slow is at 2, fast at 0. Then slow at 0, fast at 2. Then slow at -4, fast at -4. They meet.
1. A new walker starts at 3. One step: it is at 2. The other goes from -4 to 2. They meet at **2**.

## Why it works, and what it costs

The first part takes at most n steps, the second part `a` steps. So O(n), with a few pointers.

## What stays true at every step

In the second part, both walkers always have the same distance to the beginning of the ring, apart from full rounds.

## Common mistakes

- Returning the meeting point. It is usually not the beginning.
- Starting `fast` one step ahead. That is fine for “is there a circle”, but the arithmetic above no longer fits.
- Comparing values in place of nodes. Values can repeat.

## An input that breaks a tempting shortcut

Seven nodes with the same value 7, and the last points to position 2. If you compare values, you “meet” at once at position 1. The right answer is **position 2**.

## What the interviewer asks next

- **How long is the circle?** After the meeting, let one walker go around once and count.
- **Can you prove that they meet?** Inside the ring the distance between them shrinks by one in each step.

## Remember this

Meet, go back to the head, walk at the same speed, meet again.

## Similar problems to practise

- [Linked List Cycle](/problems/linked-list-cycle) (easy). Only yes or no.
- [Find the Duplicate Number](/problems/find-the-duplicate-number) (medium). The same proof on an array.
- [Happy Number](/problems/happy-number) (easy). A chain of numbers in place of nodes.
