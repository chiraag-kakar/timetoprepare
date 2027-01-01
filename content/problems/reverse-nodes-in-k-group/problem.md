## The problem

You are given `head`, the first node of a linked list, and an integer `k`.

Reverse the nodes in groups of `k`: the first k nodes, then the next k, and so on. If fewer than k nodes remain at the end, leave these nodes in their original order. Return the first node of the changed list.

You may not change the values in the nodes, only the links. Follow-up: use O(1) extra memory.

## Examples

### Example 1

[[example 1]]

The groups 1, 2 and 3, 4 are reversed. The 5 is alone and stays.

### Example 2

[[example 2]]

The group 1, 2, 3 is reversed. 4 and 5 are only two nodes, so they stay as they are.

## Limits

- 1 ≤ k ≤ number of nodes ≤ 5000. Follow-up: O(1) extra memory

[[try-first]]

## Understand it first

Reversing a list is something you already know. What is new is the bookkeeping at the borders. After reversing a group, the node before the group has to point to its new first node, and its new last node has to point to whatever comes after the group. Draw it on paper: most mistakes happen at these two connections.

## The limit that decides

O(1) memory is the follow-up, so no recursion over the groups.

## Start simple: brute force

[[cost O(n) | O(n)]]

Copy the values into an array, reverse each block of k values, and write them back. This changes the values and not the links, which the question does not allow, but it helps you to understand the expected result.

```js
function reverseKGroup(head, k) {
  const values = [];
  for (let node = head; node; node = node.next) values.push(node.val);
  for (let i = 0; i + k <= values.length; i += k)
    values.splice(i, k, ...values.slice(i, i + k).reverse());
  let i = 0;
  for (let node = head; node; node = node.next) node.val = values[i++];
  return head;
}
```

```py
def reverseKGroup(head, k):
    values, node = [], head
    while node:
        values.append(node.val)
        node = node.next
    for i in range(0, len(values) - k + 1, k):
        values[i:i + k] = values[i:i + k][::-1]
    node = head
    for value in values:
        node.val = value
        node = node.next
    return head
```

```cpp
ListNode* reverseKGroup(ListNode* head, int k) {
    vector<int> values;
    for (auto node = head; node; node = node->next) values.push_back(node->val);
    for (int i = 0; i + k <= values.size(); i += k) reverse(values.begin() + i, values.begin() + i + k);
    int i = 0;
    for (auto node = head; node; node = node->next) node->val = values[i++];
    return head;
}
```

## A better way

[[cost O(n) | O(n/k)]]

With recursion: check whether k nodes are there. If so, solve the rest of the list first, then reverse this group and attach the solved rest. It is elegant and uses one waiting call per group: O(n / k) memory.

```js
function reverseKGroup(head, k) {
  const solve = first => {
    let after = first;
    for (let i = 0; i < k; i++) {
      if (!after) return first; // group too short
      after = after.next;
    }
    let prev = solve(after), node = first;
    while (node !== after) [node.next, prev, node] = [prev, node, node.next];
    return prev;
  };
  return solve(head);
}
```

```py
def reverseKGroup(head, k):
    node = head
    for _ in range(k):  # is there a full group?
        if not node:
            return head
        node = node.next
    rest = reverseKGroup(node, k)
    for _ in range(k):
        head.next, rest, head = rest, head, head.next
    return rest
```

```cpp
ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode* node = head;
    for (int i = 0; i < k; i++) { // is there a full group?
        if (!node) return head;
        node = node->next;
    }
    ListNode* rest = reverseKGroup(node, k);
    for (int i = 0; i < k; i++) {
        ListNode* next = head->next;
        head->next = rest;
        rest = head;
        head = next;
    }
    return rest;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Use a loop with a dummy node. `before` is always the last node of the finished part. Look k nodes ahead: if they do not all exist, you are done. Otherwise reverse the group with the usual three-pointer step. One trick helps: start with **prev = the node after the group**. Then the group's first node, which becomes its last, points to the rest automatically.

## The solution, step by step

1. Create a dummy in front of head, and set before = dummy.
1. Walk k steps from before to find `last`. If you run out of nodes, return dummy.next.
1. Remember first = before.next and after = last.next.
1. Reverse all nodes from first until after, starting with prev = after.
1. Connect: before.next = last. Then set before = first, which is now the end of the group.

## The full code

```js
function reverseKGroup(head, k) {
  const dummy = new ListNode(0, head);
  let before = dummy;
  while (true) {
    let last = before;
    for (let i = 0; i < k && last; i++) last = last.next;
    if (!last) return dummy.next; // group too short
    const first = before.next, after = last.next;
    let prev = after, node = first;
    while (node !== after) {
      const next = node.next;
      node.next = prev;
      prev = node;
      node = next;
    }
    before.next = last;
    before = first; // first is now the end of its group
  }
}
```

```py
def reverseKGroup(head, k):
    dummy = ListNode(0, head)
    before = dummy
    while True:
        last = before
        for _ in range(k):
            last = last.next
            if not last:
                return dummy.next  # group too short
        first, after = before.next, last.next
        prev, node = after, first
        while node is not after:
            next_node = node.next
            node.next = prev
            prev = node
            node = next_node
        before.next = last
        before = first  # first is now the end of its group
```

```cpp
ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode dummy(0, head), *before = &dummy;
    while (true) {
        ListNode* last = before;
        for (int i = 0; i < k && last; i++) last = last->next;
        if (!last) return dummy.next; // group too short
        ListNode *first = before->next, *after = last->next;
        ListNode *prev = after, *node = first;
        while (node != after) {
            ListNode* next = node->next;
            node->next = prev;
            prev = node;
            node = next;
        }
        before->next = last;
        before = first; // first is now the end of its group
    }
}
```

## Walk through an example

Take 1 → 2 → 3 → 4 → 5 and k = 2.
1. before = dummy, first = 1, last = 2, after = 3.
1. Reverse: 1 points to 3, 2 points to 1. The dummy points to 2: 2 → 1 → 3 → 4 → 5. before = 1.
1. first = 3, last = 4, after = 5. Reverse: 3 points to 5, 4 points to 3, 1 points to 4. before = 3.
1. Only 5 is left, fewer than 2 nodes. The result is 2 → 1 → 4 → 3 → 5.

## Why it works, and what it costs

Each node is visited once when looking ahead and once when reversing: O(n) time. Only a few pointers: O(1) memory.

## What stays true at every step

Before each group: everything in front of it is finished and correctly connected, and `before` is its last node. After reversing, the **old first** node of the group is its last one. So it becomes the new `before`.

## Common mistakes

- Reversing a group before you know that it is complete. The last short group must stay unchanged.
- Losing the connection between two groups. before.next has to be set to the new first node.

## An input that breaks a tempting shortcut

`head = [1,2,3,4,5]`, `k = 3`. If you reverse without counting first whether k nodes exist, the rest [4, 5] is turned around too, and you get [3,2,1,5,4]. The right answer is **[3,2,1,4,5]**.

## What the interviewer asks next

- **The rest should be reversed, too?** Leave out the check whether k nodes are left.
- **How many steps?** Each node is touched twice: for counting and for turning.

## Remember this

Check the group, reverse it, connect both ends, move on.

## Similar problems to practise

- [Swap Nodes in Pairs](https://leetcode.com/problems/swap-nodes-in-pairs/) (medium). k = 2.
- [Reverse Linked List II](/problems/reverse-linked-list-ii) (medium). Exactly one group at a given position.
- [Reverse Nodes in Even Length Groups](https://leetcode.com/problems/reverse-nodes-in-even-length-groups/) (medium). Group sizes grow, and only some are reversed.
- [Rotate List](https://leetcode.com/problems/rotate-list/) (medium). Reconnect without reversing.
