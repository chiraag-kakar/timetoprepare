## The problem

You are given `head`, the first node of a singly linked list. Each node has a value `val` and a pointer `next` to the following node. The last node points to nothing (`null`).

Reverse the list, so that all pointers go in the opposite direction, and return the new first node. If the list is empty, return `null`.

Follow-up: a linked list can be reversed with a loop or with recursion. Can you do both?

## Examples

### Example 1

[[example 1]]

The arrows 1 → 2 → 3 → 4 → 5 now point the other way: 5 → 4 → 3 → 2 → 1.

### Example 2

[[example 2]]

An empty list stays empty.

## Limits

- 0 ≤ number of nodes ≤ 5000
- -5000 ≤ Node.val ≤ 5000

[[try-first]]

## Understand it first

Imagine people in a line, each with a hand on the shoulder of the person in front. To reverse the line, nobody has to change places. Each person only turns their hand to the person behind them. The one danger: when a person lets go, you lose contact with the rest of the line, unless you remember who came next.

## The limit that decides

5,000 nodes: recursion works in most languages, but not in Python with its usual limit of 1,000.

## Start simple: brute force

[[cost O(n) | O(n)]]

Copy all values into an array and write them back into the nodes in reverse order. It is easy, but it needs O(n) extra memory and only changes the values, not the links. In an interview you will be asked to turn the pointers.

```js
function reverseList(head) {
  const values = [];
  for (let node = head; node; node = node.next) values.push(node.val);
  for (let node = head; node; node = node.next) node.val = values.pop();
  return head;
}
```

```py
def reverseList(head):
    values, node = [], head
    while node:
        values.append(node.val)
        node = node.next
    node = head
    while node:
        node.val = values.pop()
        node = node.next
    return head
```

```cpp
ListNode* reverseList(ListNode* head) {
    vector<int> values;
    for (auto node = head; node; node = node->next) values.push_back(node->val);
    for (auto node = head; node; node = node->next) {
        node->val = values.back();
        values.pop_back();
    }
    return head;
}
```

## A better way

[[cost O(n) | O(n)]]

With recursion: first reverse everything after the first node. After that, the second node is the end of the reversed part, so let it point back to the first node, and let the first node point to null. It is short, but each call waits on the call stack, so it uses O(n) memory.

```js
function reverseList(head) {
  const reverse = node => {
    if (!node || !node.next) return node;
    const newHead = reverse(node.next);
    node.next.next = node;
    node.next = null;
    return newHead;
  };
  return reverse(head);
}
```

```py
def reverseList(head):
    if not head or not head.next:
        return head
    new_head = reverseList(head.next)
    head.next.next = head
    head.next = None
    return new_head
```

```cpp
ListNode* reverseList(ListNode* head) {
    if (!head || !head->next) return head;
    ListNode* newHead = reverseList(head->next);
    head->next->next = head;
    head->next = nullptr;
    return newHead;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Walk through the list with three names. `prev` is the part that is already reversed. `node` is where you stand. `next` is the rest, which you must not lose. At each node, save the rest, turn the arrow to prev, and move both names one step forward.

## The solution, step by step

1. Set prev = null and node = head.
1. While node is not null: save next = node.next.
1. Turn the arrow: node.next = prev.
1. Move on: prev = node, node = next.
1. When node is null, prev is the last node you visited and the new head. Return it.

## The full code

```js
function reverseList(head) {
  let prev = null, node = head;
  while (node) {
    const next = node.next;
    node.next = prev;
    prev = node;
    node = next;
  }
  return prev;
}
```

```py
def reverseList(head):
    prev, node = None, head
    while node:
        next_node = node.next
        node.next = prev
        prev = node
        node = next_node
    return prev
```

```cpp
ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *node = head;
    while (node) {
        ListNode* next = node->next;
        node->next = prev;
        prev = node;
        node = next;
    }
    return prev;
}
```

## Walk through an example

Take 1 → 2 → 3.
1. At 1: save 2. 1 points to null. prev = 1, node = 2.
1. At 2: save 3. 2 points to 1. prev = 2, node = 3.
1. At 3: save null. 3 points to 2. prev = 3, node = null.
1. Return prev: 3 → 2 → 1.

## Why it works, and what it costs

Each node is visited once: O(n) time. Three variables: O(1) memory.

## What stays true at every step

Everything up to `prev` has already been turned around, everything from the current node on is untouched. The two parts are not connected, so you need both names.

## Common mistakes

- Changing node.next before saving it. The rest of the list is then lost.
- Returning head. It is now the last node. Return prev.

## An input that breaks a tempting shortcut

`head = [1,2,3]`. If you turn the arrow around **before** you have saved the next node, the rest of the list is lost, and only the first node remains. The right answer is **[3,2,1]**. Test with an empty list, too.

## What the interviewer asks next

- **Only a part?** Hold on to the node before it. See “Reverse Linked List II”.
- **Is this safe if somebody else reads the list?** No. During the change, readers can end up in the wrong half.

## Remember this

Save next, turn the arrow, step forward. Practise it until your hand does it alone, because many list problems contain this step.

## Similar problems to practise

- [Reverse Linked List II](/problems/reverse-linked-list-ii) (medium). Reverse only the section from left to right.
- [Palindrome Linked List](/problems/palindrome-linked-list) (easy). Find the middle, reverse the second half, compare.
- [Swap Nodes in Pairs](https://leetcode.com/problems/swap-nodes-in-pairs/) (medium). Reverse in groups of two.
- [Reorder List](/problems/reorder-list) (medium). Middle, reverse, then weave the halves together.
- [Add Two Numbers II](https://leetcode.com/problems/add-two-numbers-ii/) (medium). Reverse first, or use two stacks.
