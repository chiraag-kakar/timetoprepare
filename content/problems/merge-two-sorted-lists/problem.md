## The problem

You are given the first nodes of two linked lists, `list1` and `list2`. The values in both lists are already sorted from small to large.

Join them into **one** sorted list by linking the existing nodes together. Return the first node of the merged list. Each of the lists may be empty.

## Examples

### Example 1

[[example 1]]

The smallest front node is taken again and again: 1, 1, 2, 3, 4, 4.

### Example 2

[[example 2]]

Two empty lists give an empty list.

## Limits

- 0 ≤ number of nodes in each list ≤ 50
- both lists are sorted in non-decreasing order

[[try-first]]

## Understand it first

Picture two queues of children, each sorted by height, that must become one sorted queue. You only ever compare the two children at the front. The smaller one goes first. You never have to look further back, because everyone behind is at least as tall.

## The limit that decides

Both lists are sorted, so each step is one comparison.

## Start simple: brute force

[[cost O(n log n) | O(n)]]

Collect all values in an array, sort it, and build a new list. This works, but it ignores that both lists are sorted already, and costs O(n log n).

```js
function mergeTwoLists(list1, list2) {
  const values = [];
  for (let node = list1; node; node = node.next) values.push(node.val);
  for (let node = list2; node; node = node.next) values.push(node.val);
  values.sort((a, b) => a - b);
  return values.reduceRight((next, v) => new ListNode(v, next), null);
}
```

## A better way

[[cost O(n) | O(n)]]

With recursion: compare the two first nodes. The smaller one is the start of the result, and its next is the merge of all the rest. It is only a few lines long, but each node adds one waiting call: O(n) memory.

```js
function mergeTwoLists(list1, list2) {
  const merge = (a, b) => {
    if (!a || !b) return a || b;
    if (a.val > b.val) [a, b] = [b, a];
    a.next = merge(a.next, b);
    return a;
  };
  return merge(list1, list2);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Use a loop and a **dummy node**. The dummy is a helper node in front of the result, so that you do not need a special case for the first node. `tail` always points to the last node of the result. At each step, attach the smaller front node to tail and move forward. When one list is empty, attach the other one in one go, because it is already sorted.

## The solution, step by step

1. Create a dummy node and set tail to it.
1. While both lists have nodes: compare the front values and attach the smaller node to tail. Move that list and tail one step.
1. Attach whatever list still has nodes.
1. Return dummy.next, the first real node.

## The full code

```js
function mergeTwoLists(list1, list2) {
  const dummy = new ListNode();
  let tail = dummy;
  while (list1 && list2) {
    if (list1.val <= list2.val) {
      tail.next = list1;
      list1 = list1.next;
    } else {
      tail.next = list2;
      list2 = list2.next;
    }
    tail = tail.next;
  }
  tail.next = list1 || list2;
  return dummy.next;
}
```

```py
def mergeTwoLists(list1, list2):
    dummy = tail = ListNode()
    while list1 and list2:
        if list1.val <= list2.val:
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 or list2
    return dummy.next
```

```cpp
ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
    ListNode dummy, *tail = &dummy;
    while (list1 && list2) {
        if (list1->val <= list2->val) {
            tail->next = list1;
            list1 = list1->next;
        } else {
            tail->next = list2;
            list2 = list2->next;
        }
        tail = tail->next;
    }
    tail->next = list1 ? list1 : list2;
    return dummy.next;
}
```

## Walk through an example

Take 1 → 4 and 2 → 3.
1. Compare 1 and 2: attach 1. Left: 4 and 2 → 3.
1. Compare 4 and 2: attach 2. Left: 4 and 3.
1. Compare 4 and 3: attach 3. The second list is empty.
1. Attach the rest: 4. The result is 1 → 2 → 3 → 4.

## Why it works, and what it costs

Each step attaches one node: O(n + m) time for lists with n and m nodes. The nodes are reused, so the memory is O(1).

## What stays true at every step

The finished part is sorted and contains the smallest nodes of both lists. The front nodes of the two rests are at least as large as its end. So the smaller one of the two is always the next.

## Common mistakes

- Returning dummy and not dummy.next. The result would begin with a meaningless node.
- Forgetting to move tail. Then each new node replaces the one before.

## An input that breaks a tempting shortcut

`list1 = [1]`, `list2 = [2,3]`. The loop ends as soon as **one** list is empty. Whoever forgets the rest returns only [1]. The right answer is **[1,2,3]**.

## What the interviewer asks next

- **k lists?** A heap with the first node of each, or merge in pairs.
- **Is it stable?** Yes, if equal values are taken from the first list.

## Remember this

A dummy node in front removes the special case of the first element.

## Similar problems to practise

- [Merge k Sorted Lists](/problems/merge-k-sorted-lists) (hard). A heap picks the smallest of k fronts.
- [Merge Sorted Array](/problems/merge-sorted-array) (easy). Arrays, so fill from the back.
- [Partition List](https://leetcode.com/problems/partition-list/) (medium). Two dummy lists, joined at the end.
- [Merge In Between Linked Lists](https://leetcode.com/problems/merge-in-between-linked-lists/) (medium). Pure relinking.
- [Merge Strings Alternately](https://leetcode.com/problems/merge-strings-alternately/) (easy). The same weaving on text.
