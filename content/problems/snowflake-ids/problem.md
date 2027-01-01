## The problem

A system runs on many servers, and each of them creates new entries that need a **unique id**. The servers should not have to ask each other. The ids should also be roughly in the order of time.

Write the class `SnowflakeIds(machine)` with the function `next(now)`, which returns a new id:

id = time · 64 + machine · 4 + counter

- The counter begins at 0 in each new millisecond and goes up to 3.
- If `now` is the same as or **earlier** than the last time used, keep the last time and raise the counter.
- If the counter is already at 3, use the next millisecond with the counter 0.

## Examples

### Example 1

[[example 1]]

1 · 64 = 64. The second id in the same millisecond has the counter 1, so 65. 2 · 64 = 128.

### Example 2

[[example 2]]

10 · 64 + 5 · 4 = 660. Then the clock goes back to 9, so the 10 is kept and the counter rises: 661. 11 · 64 + 20 = 724.

## Limits

- 0 ≤ machine ≤ 15
- 0 ≤ now ≤ 2000000000000
- ids fit in 53 bits

[[try-first]]

## Understand it first

Think of a ticket that is made of three parts: the date, the number of the ticket window, and a running number for today. Two windows can never create the same ticket, because their numbers are different. And one window never creates the same one twice, because the running number is different. Nobody has to ask anybody.

## The limit that decides

53 bits, because JavaScript counts exactly only up to there.

## Start simple: brute force

[[cost O(1) + a network trip | O(1)]]

Ask a central database for the next number. This is always correct, but each id needs a trip over the network. If the database fails, nobody can create anything.

## A better way

[[cost O(1) | O(1)]]

Random ids with 128 bits (UUID). They need no coordination, but they are long, and they have no order. New entries are scattered all over the index of a database, which makes writing slower.

## The best way: the key idea

[[cost O(1) | O(1)]]

Pack the three parts into **one number**. The time is at the front, so later ids are larger and new entries stand next to each other in the index. Here the multiplication by 64 leaves room for 16 machines with 4 ids each. The original by Twitter uses 41 bits for the time, 10 for the machine and 12 for the counter, so 4096 ids per millisecond and machine.

## The solution, step by step

1. Store last = -1 and count = 0.
1. If now > last: set last = now and count = 0.
1. Otherwise raise count. If it is larger than 3, raise last by 1 and set count = 0.
1. Return last · 64 + machine · 4 + count.

## The full code

```js
class SnowflakeIds {
  constructor(machine) {
    this.machine = machine; // 0 to 15
    this.last = -1;
    this.count = 0; // 0 to 3
  }
  next(now) {
    if (now > this.last) {
      this.last = now;
      this.count = 0;
    } else if (++this.count > 3) { // full, or the clock went back
      this.last++;
      this.count = 0;
    }
    return this.last * 64 + this.machine * 4 + this.count; // no <<, that is 32 bit
  }
}
```

```py
class SnowflakeIds:
    def __init__(self, machine):
        self.machine, self.last, self.count = machine, -1, 0

    def next(self, now):
        if now > self.last:
            self.last, self.count = now, 0
        else:                                  # same time, or the clock went back
            self.count += 1
            if self.count > 3:                 # full: borrow the next millisecond
                self.last += 1
                self.count = 0
        return self.last << 6 | self.machine << 2 | self.count
```

```cpp
class SnowflakeIds {
    long long machine, last = -1, count = 0;

public:
    SnowflakeIds(int machine) : machine(machine) {}

    long long next(long long now) {
        if (now > last) {
            last = now;
            count = 0;
        } else if (++count > 3) {              // full, or the clock went back
            last++;
            count = 0;
        }
        return last << 6 | machine << 2 | count;
    }
};
```

## Walk through an example

Take machine 0 and five calls at the time 1.
1. 64, 65, 66, 67: the counter goes from 0 to 3.
1. Fifth call: the counter is full. Use the time 2 with the counter 0: 128.
1. If the real time 2 now arrives, it is not larger than last, so the counter goes on: 129.

## Why it works, and what it costs

A few calculations for each id: O(1) time and O(1) memory, without a network.

## What stays true at every step

Within one millisecond, the counter makes the difference, between machines the machine number, otherwise the time. Because the time is at the front, later numbers are larger, at least on the same machine.

## Common mistakes

- Trusting the clock. Clocks are corrected and can go backwards. If you used the smaller time, an id could appear twice.
- In JavaScript, using `<<`. It works only with 32 bits, but these numbers are larger. So multiply.
- Giving two servers the same machine number.

## An input that breaks a tempting shortcut

The clock is set back by 5 milliseconds. The time repeats, the counter starts again at 0, and the **same** numbers appear a second time. So remember the last time. If the clock is behind it, wait or refuse. Two machines with the same number lead to the same error.

## What the interviewer asks next

- **The clock goes back?** Wait, or refuse. Never give out the same time again.
- **How do machines get their number?** From a service with a lease, or from a file at the start.

## Remember this

Time at the front, machine in the middle, counter at the end. Never go back in time.
