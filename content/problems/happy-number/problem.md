## The problem

Take a positive whole number. Replace it by the sum of the squares of its digits. Repeat.

If you reach 1, the number is happy: return `true`. If you never reach 1, return `false`.

## Examples

### Example 1

[[example 1]]

1 + 81 = 82, then 64 + 4 = 68, then 36 + 64 = 100, then 1.

### Example 2

[[example 2]]

2, 4, 16, 37, 58, 89, 145, 42, 20, 4: here 4 comes back, so it goes in a circle forever.

## Limits

- 1 ≤ n ≤ 2,147,483,647

[[try-first]]

## Understand it first

How do you know that you will never reach 1? The numbers cannot grow forever: a number with ten digits gives at most 10 × 81 = 810. So soon all numbers are small, and there are only few of them. One of them must come back. From then on everything repeats.

## The limit that decides

n has at most ten digits, so the next number is at most 810. That one line of arithmetic proves that the loop ends.

## Start simple: brute force

[[cost O(log n) | O(log n)]]

Keep all numbers that you have seen in a set. If a number comes back before you reach 1, you are in a circle. This is a good answer. The next step only saves the memory.

```js
function isHappy(n) {
  const seen = new Set();
  while (n !== 1 && !seen.has(n)) {
    seen.add(n);
    n = [...String(n)].reduce((sum, d) => sum + d * d, 0);
  }
  return n === 1;
}
```

```py
def isHappy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1
```

## The best way: the key idea

[[cost O(log n) | O(1)]]

Think of the numbers as a chain, each pointing to the next. The question is whether the chain ends in 1 or in a circle. Let one walker take one step, and another two steps. In a circle the fast one catches the slow one.

## The solution, step by step

1. Write a small function for the next number.
1. Start `slow` at n and `fast` one step ahead.
1. Move `slow` one step and `fast` two steps, until `fast` is 1 or they meet.
1. The number is happy exactly if `fast` is 1.

## The full code

```js
function isHappy(n) {
  const next = x => {
    let sum = 0;
    for (; x > 0; x = Math.floor(x / 10)) sum += (x % 10) ** 2;
    return sum;
  };
  let slow = n, fast = next(n);
  while (fast !== 1 && slow !== fast) {
    slow = next(slow);
    fast = next(next(fast));
  }
  return fast === 1;
}
```

```py
def isHappy(n):
    def following(x):
        total = 0
        while x:
            x, digit = divmod(x, 10)
            total += digit * digit
        return total

    slow, fast = n, following(n)
    while fast != 1 and slow != fast:
        slow = following(slow)
        fast = following(following(fast))
    return fast == 1
```

```cpp
bool isHappy(int n) {
    auto next = [](int x) {
        int sum = 0;
        for (; x > 0; x /= 10) sum += (x % 10) * (x % 10);
        return sum;
    };
    int slow = n, fast = next(n);
    while (fast != 1 && slow != fast) {
        slow = next(slow);
        fast = next(next(fast));
    }
    return fast == 1;
}
```

## Walk through an example

Take 19. The chain is 19, 82, 68, 100, 1, 1, …
1. Start: slow 19, fast 82.
1. slow 82, fast 100.
1. slow 68, fast 1. Stop and return true.

## Why it works, and what it costs

After the first step the number is at most 810, so the number of steps has a fixed limit. Only the first step depends on the number of digits, O(log n). Two numbers are stored.

## What stays true at every step

`fast` is always further along the same chain than `slow`. If the chain reaches 1, `fast` stays at 1.

## Common mistakes

- Starting both walkers at the same number and comparing at once. They are equal, and the loop never runs.
- Assuming that the numbers could grow without end. Say why they cannot: interviewers ask.

## An input that breaks a tempting shortcut

`n = 7` goes 49, 97, 130, 10, 1. A common shortcut says “only one-digit result 1 is happy, so stop when the number has one digit”. You would stop at once with 7 and return false. The right answer is **true**.

## What the interviewer asks next

- **Without extra memory?** That is the two-walker version.
- **For all numbers up to a million?** Store the result of each chain member. Every chain falls below 810 after one step, so 810 results are enough.

## Remember this

If a process can only reach few states, it must repeat. A repeat is a cycle.

## Similar problems to practise

- [Linked List Cycle](/problems/linked-list-cycle) (easy). The same two walkers on a list.
- [Find the Duplicate Number](/problems/find-the-duplicate-number) (medium). The array itself is the chain.
- [Add Digits](https://leetcode.com/problems/add-digits/) (easy). A similar process with a formula.
