---
sources: [["CP-Algorithms: finding a cycle", "https://cp-algorithms.com/others/tortoise_and_hare.html"]]
---

A **linked list** is a chain of nodes. Each node stores a value and a pointer to the **next** node. In contrast to an array, the elements do not lie next to each other in memory.

## Strengths and weaknesses
Think of a treasure hunt. Each note tells you only where the next note is.

- Putting something in or taking something out is cheap if you are already there: you change one or two pointers. In an array, everything after it would have to be moved.
- But there is no direct way to element number 50. You must follow 50 pointers: O(n).

## Three tools for almost all problems
**1. The dummy node.** Put an artificial node in front of the first one. Then the first node is no special case any more. At the end, return `dummy.next`.

**2. A fast and a slow pointer.** The fast one takes two steps, the slow one takes one. When the fast one is at the end, the slow one is in the **middle**. If the list has a circle, the fast one meets the slow one again.

**3. Turning the arrows around.** To reverse a list, let each node point to the previous one:

```
prev = nothing
while node exists:
    next = node.next      // remember the rest
    node.next = prev      // turn the arrow around
    prev = node
    node = next
return prev
```

Take 1 → 2 → 3. After the first step: 1 points to nothing, and you go on with 2. After the second: 2 → 1. After the third: 3 → 2 → 1.

## Common mistakes
- Losing the rest of the list. Store `next` before you change a pointer.
- Reading `node.next.next` without checking whether `node.next` exists.
- Forgetting to end the last node with "nothing". This creates a circle.


## Draw three boxes
Nearly every mistake comes from changing a link too early. So draw before, current and next, and number the changes. For inserting X between A and B:

1. X → B
2. A → X

In the other order, B is lost after the first step, and X points to itself.

## A failure, traced
Find the middle of 1 → 2 → 3 → 4 in order to cut the list. With `fast` starting at the head, `slow` stops at **3**. The first half is then 1, 2, 3. With two nodes, 1 → 2, `slow` stops at 2, and the first half is the entire list. Merge sort then never ends. Start `fast` at `head.next`, and `slow` stops at the **last node of the first half**.

| You need | Start fast at |
|---|---|
| the middle itself, or the second of two | head |
| the end of the first half, for cutting | head.next |

## Honest comparison with an array
Going through a million elements takes an array about a millisecond. A list whose nodes are spread over memory can need ten times as long or more, because the processor has to wait for each node. So in practice a list is good when nodes are moved that you already hold, as in an LRU cache, and rarely otherwise.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Reverse Linked List](/problems/reverse-linked-list): turn arrows around without losing the list.
2. [Merge Two Sorted Lists](/problems/merge-two-sorted-lists): build a list with a dummy head and a tail.
3. [Remove Nth Node From End of List](/problems/remove-nth-node-from-end-of-list): keep two pointers a fixed distance apart.
4. [Reverse Linked List II](/problems/reverse-linked-list-ii): move the next node to the front of the part, again and again.
5. [Sort List](/problems/sort-list): merge sort only needs links.
6. [Reverse Nodes in k-Group](/problems/reverse-nodes-in-k-group): reverse a section and join both ends again.

## The code to know by heart

[[template build-a-linked-list-from-scratch]]

## Interview questions
**What goes wrong most often?** The connection to the rest is overwritten too early. Draw three boxes with arrows and go through your code step by step.

**When would you use a linked list in practice?** Rarely alone. It is useful together with a hash map: the map finds a node at once, and the list keeps the order. An LRU cache is built like this.

**Find the beginning of the circle, and say why it works.** Let fast and slow meet. Then send one of them back to the start, and let both take single steps. They meet at the beginning. Reason: with a steps to the circle and a meeting b steps into it, the fast one has walked twice as far as the slow one, so a + b is a whole number of rounds. After a further a steps, you are therefore exactly at the entrance.

**You may delete a node, but you only have this node and not the one before it. What do you do?** Copy the value of the next node and remove the next one. It does not work for the last node, and it is dangerous if somebody else is holding a reference to the next one. Say both.
