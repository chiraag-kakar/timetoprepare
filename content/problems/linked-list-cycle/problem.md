## The problem

You are given `head`, the first node of a linked list. Find out whether the list contains a **cycle**.

There is a cycle if you can come back to a node you have already visited by following the `next` pointers again and again. Usually this happens because the last node does not point to `null`, but back to some earlier node.

Return `true` if there is a cycle, and `false` if the list ends normally. Follow-up: solve it with O(1) memory.

## Examples

### Example 1

For 3 → 2 → 0 → -4, where the last node points back to the node with value 2, the answer is `true`. You would walk 2, 0, -4, 2, 0, -4 forever.

### Example 2

For 1 → 2, where the last node points to `null`, the answer is `false`.

## Limits

- 0 ≤ number of nodes ≤ 10,000

[[try-first]]

## Understand it first

If the list ends, everything is easy: you reach null. The difficult case is a loop, because you walk forever and nothing tells you to stop. Think of two runners. On a straight road, the faster one simply runs away. On a circular track, the faster one comes around and meets the slower one again.

## The limit that decides

O(1) memory is the follow-up. It rules out the set.

## Start simple: brute force

[[cost O(n) | O(n)]]

Put every node you visit into a set. Before adding a node, check whether it is already there. If it is, you have come back, so there is a cycle. This takes O(n) time, but also O(n) memory. Compare the nodes themselves and not their values, because different nodes may hold equal values.

```js
function hasCycle(head) {
  const seen = new Set();
  for (let node = head; node; node = node.next) {
    if (seen.has(node)) return true;
    seen.add(node);
  }
  return false;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Send two pointers through the list. `slow` moves one node per step, `fast` moves two. If the list has an end, fast reaches it, and the answer is false. If there is a cycle, both end up inside it, and fast catches up with slow. This is called Floyd's cycle detection, or the tortoise and the hare.

## The solution, step by step

1. Set slow and fast to head.
1. While fast and fast.next are not null: move slow one step and fast two steps.
1. If slow and fast are now the same node, return true.
1. If the loop ends, the list has an end, so return false.

## The full code

```js
function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}
```

```py
def hasCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
```

```cpp
bool hasCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}
```

## Walk through an example

Take 1 → 2 → 3 → 4, where 4 points back to 2.
1. Start: slow 1, fast 1.
1. Step 1: slow 2, fast 3.
1. Step 2: slow 3, fast 2 (from 3 to 4, then back to 2).
1. Step 3: slow 4, fast 4 (from 2 to 3 to 4). They meet: return true.

## Why it works, and what it costs

Once both are inside the cycle, the distance from fast to slow gets smaller by exactly one at each step. So it cannot jump over slow, and they meet after at most one round. The time is O(n) and the memory is O(1).

## What stays true at every step

As soon as both are in the circle, the distance between them becomes smaller by exactly 1 with every step. So the fast one cannot jump over the slow one, and they meet after at most one round.

## Common mistakes

- Moving fast without checking fast.next first. In a list that ends, that is a null pointer error.
- Comparing before the first move. Both start at the same node, and you would always return true.
- Comparing the values and not the nodes.

## An input that breaks a tempting shortcut

A list with the values 1, 1 and no circle. Whoever remembers the **values** already seen reports a circle. What counts is whether the same **node** comes again. And check both `fast` and its successor before you jump two steps.

## What the interviewer asks next

- **Where does it begin?** Put one walker back to the head and move both by one.
- **How long is it?** After the meeting, walk around once and count.

## Remember this

Two speeds: if they meet again, the road is a circle.

## Similar problems to practise

- [Linked List Cycle II](/problems/linked-list-cycle-ii) (medium). Also find where the loop starts.
- [Middle of the Linked List](https://leetcode.com/problems/middle-of-the-linked-list/) (easy). The same two speeds.
- [Happy Number](/problems/happy-number) (easy). A loop in a chain of numbers.
- [Palindrome Linked List](/problems/palindrome-linked-list) (easy). Two speeds to find the middle.
