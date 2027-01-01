## The problem

You have a linked list. Return `true` if its values read the same from the front and from the back.

Can you do it with constant extra memory?

## Examples

### Example 1

[[example 1]]

1, 2, 2, 1 is the same backwards.

### Example 2

[[example 2]]

Backwards it is 2, 1.

## Limits

- 1 ≤ number of nodes ≤ 100,000
- 0 ≤ value ≤ 9

[[try-first]]

## Understand it first

In an array you would walk from both ends. In this list you can only go forward. So make the second half go the other way.

## The limit that decides

The word “list” is the limit: you cannot jump to the end. And O(1) memory rules out the copy.

## Start simple: brute force

[[cost O(n) | O(n)]]

Copy all values into an array. Then compare the first with the last, and so on. This is fine if memory does not matter.

```js
function isPalindrome(head) {
  const values = [];
  for (; head; head = head.next) values.push(head.val);
  return values.every((v, i) => v === values[values.length - 1 - i]);
}
```

```py
def isPalindrome(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    return values == values[::-1]
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Three small tools that you already know: a slow and a fast pointer find the middle, a reversal turns the second half, and then two pointers compare the halves.

## The solution, step by step

1. Move `slow` by one and `fast` by two. When `fast` is at the end, `slow` is at the middle.
1. Reverse the list from `slow` on.
1. Compare the first half with the reversed half.
1. If all pairs are equal, return true.

## The full code

```js
function isPalindrome(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  let back = null;
  while (slow) [slow.next, back, slow] = [back, slow, slow.next];
  for (let a = head, b = back; b; a = a.next, b = b.next)
    if (a.val !== b.val) return false;
  return true;
}
```

```py
def isPalindrome(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    back = None
    while slow:
        following = slow.next
        slow.next = back
        back, slow = slow, following
    while back:
        if head.val != back.val:
            return False
        head, back = head.next, back.next
    return True
```

```cpp
bool isPalindrome(ListNode* head) {
    ListNode *slow = head, *fast = head, *back = nullptr;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    while (slow) {
        ListNode* following = slow->next;
        slow->next = back;
        back = slow;
        slow = following;
    }
    for (ListNode *a = head, *b = back; b; a = a->next, b = b->next)
        if (a->val != b->val) return false;
    return true;
}
```

## Walk through an example

Take 1, 2, 3, 2, 1.
1. `slow` stops at 3.
1. The second half 3, 2, 1 becomes 1, 2, 3.
1. Compare 1 with 1, 2 with 2, 3 with 3. All are equal: true.

## Why it works, and what it costs

Three walks over at most n nodes: O(n). The links are changed in place.

## What stays true at every step

While reversing, `back` is the reversed part and `slow` is the rest. Together they hold every node of the second half.

## Common mistakes

- Not saving the next node before changing the link.
- Leaving the list broken. In real code, turn the half back before you return, and say so.
- Comparing until the first half ends. With an odd length this half is connected to the middle. Stop when the reversed half ends.

## An input that breaks a tempting shortcut

`1, 2, 1, 1`. Comparing only the first and the last value gives true. The right answer is **false**, because 2 and 1 differ.

## What the interviewer asks next

- **Put the list back afterwards.** Reverse the second half again. It costs one more walk.
- **Two threads read the list at the same time?** Then you must not change it. Use the array.

## Remember this

Middle, reverse, compare.

## Similar problems to practise

- [Reorder List](/problems/reorder-list) (medium). The same three steps, then weave the halves together.
- [Valid Palindrome](/problems/valid-palindrome) (easy). In text you can simply start at both ends.
- [Reverse Linked List](/problems/reverse-linked-list) (easy). The middle step alone.
