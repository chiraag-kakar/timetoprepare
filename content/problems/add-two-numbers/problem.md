## The problem

Two non-negative integers are given as linked lists, `l1` and `l2`. Each node holds one digit. The digits are stored in **reverse order**, so the first node is the ones digit, the second is the tens digit, and so on.

Add the two numbers and return the sum as a linked list in the same form. Neither number has leading zeros, except the number 0 itself.

## Examples

### Example 1

[[example 1]]

The lists stand for 342 and 465. The sum is 807, which is written in reverse as 7, 0, 8.

### Example 2

[[example 2]]

999 + 1 = 1000, written in reverse as 0, 0, 0, 1. The result is longer than both inputs.

## Limits

- 1 ≤ number of nodes in each list ≤ 100
- 0 ≤ Node.val ≤ 9
- no leading zeroes except for 0 itself

[[try-first]]

## Understand it first

This is the addition you learned at school. You write the numbers below each other, start at the right with the ones, and carry a 1 to the next column when a sum reaches 10. The reverse order is a gift: the ones digit comes first, just where you have to begin.

## The limit that decides

Up to 100 digits: no usual number type is large enough.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Turn both lists into numbers, add them, and turn the result back into a list. With lists of up to 100 digits, an ordinary number type cannot hold the value, so you would need big integers.

```js
function addTwoNumbers(l1, l2) {
  const toBig = node => {
    let text = '';
    for (; node; node = node.next) text = node.val + text;
    return BigInt(text);
  };
  const digits = [...String(toBig(l1) + toBig(l2))]; // largest digit first
  return digits.reduce((next, d) => new ListNode(Number(d), next), null);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Go through both lists at the same time and add one column per step: the digit from l1, the digit from l2, and the carry. The new node gets the ones digit of this sum (`sum % 10`), and the carry is 1 if the sum is 10 or more. If one list is shorter, treat its missing digits as 0. Continue as long as there is a digit **or a carry**.

## The solution, step by step

1. Create a dummy node for the result, and set carry = 0.
1. While l1 or l2 has a node, or carry is not 0: add both digits (0 if missing) and the carry.
1. Create a node with sum % 10 and attach it. Set carry to 1 if the sum is at least 10, otherwise 0.
1. Move forward in both lists where possible.
1. Return dummy.next.

## The full code

```js
function addTwoNumbers(l1, l2) {
  const dummy = new ListNode();
  let tail = dummy, carry = 0;
  while (l1 || l2 || carry) {
    const sum = (l1 ? l1.val : 0) + (l2 ? l2.val : 0) + carry;
    carry = sum >= 10 ? 1 : 0;
    tail = tail.next = new ListNode(sum % 10);
    l1 = l1 && l1.next;
    l2 = l2 && l2.next;
  }
  return dummy.next;
}
```

```py
def addTwoNumbers(l1, l2):
    dummy = tail = ListNode()
    carry = 0
    while l1 or l2 or carry:
        total = (l1.val if l1 else 0) + (l2.val if l2 else 0) + carry
        carry, digit = divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next
        l1 = l1 and l1.next
        l2 = l2 and l2.next
    return dummy.next
```

```cpp
ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
    ListNode dummy, *tail = &dummy;
    int carry = 0;
    while (l1 || l2 || carry) {
        int sum = (l1 ? l1->val : 0) + (l2 ? l2->val : 0) + carry;
        carry = sum / 10;
        tail = tail->next = new ListNode(sum % 10);
        if (l1) l1 = l1->next;
        if (l2) l2 = l2->next;
    }
    return dummy.next;
}
```

## Walk through an example

Add 2 → 4 → 3 and 5 → 6 → 4.
1. Ones: 2 + 5 = 7. Write 7, carry 0.
1. Tens: 4 + 6 = 10. Write 0, carry 1.
1. Hundreds: 3 + 4 + 1 = 8. Write 8, carry 0.
1. Both lists are at the end and there is no carry. The result is 7 → 0 → 8.

## Why it works, and what it costs

One step per digit of the longer number, and maybe one more for the last carry: O(max(m, n)) time. Apart from the result list, only the carry is stored: O(1) memory.

## What stays true at every step

After each place, the finished digits are the right last digits of the sum, and the carry is what belongs to the next place. It is never larger than 1, because 9 + 9 + 1 = 19.

## Common mistakes

- Forgetting the last carry. 5 + 5 gives 0 → 1, not just 0.
- Stopping when the shorter list ends.

## An input that breaks a tempting shortcut

`l1 = [5]`, `l2 = [5]`. Both lists are at the end, but there is still a carry. Whoever stops there returns [0]. The right answer is **[0,1]**. Also, turning the lists into normal numbers fails with 100 digits.

## What the interviewer asks next

- **The digits stand the other way round?** Use two stacks, or reverse both lists first.
- **Multiply them?** One box for each digit of the result, as on paper.

## Remember this

Add column by column, and go on while any digit or a carry is left.

## Similar problems to practise

- [Add Two Numbers II](https://leetcode.com/problems/add-two-numbers-ii/) (medium). Digits in normal order: reverse first or use stacks.
- [Add Strings](https://leetcode.com/problems/add-strings/) (easy). Same loop from the right end of two strings.
- [Add Binary](https://leetcode.com/problems/add-binary/) (easy). Base 2.
- [Plus One](https://leetcode.com/problems/plus-one/) (easy). The other number is 1.
- [Multiply Strings](/problems/multiply-strings) (medium). Digit i times digit j lands in slot i + j + 1.
