## The problem

If a call to another service fails, you try it again after a pause. The pauses should become longer and longer, so that a service with problems has time to recover. This is called **exponential back-off**.

Write a function that returns the list of pauses in milliseconds. It has these parameters:

- `base`: the first pause.
- `factor`: each further pause is factor times as long as the one before.
- `cap`: no pause may be longer than this.
- `budget`: all pauses together must not be longer than this.
- `attempts`: the largest number of pauses.

Stop at the first pause that no longer fits into the budget.

## Examples

### Example 1

[[example 1]]

The pauses double. The fifth one would be 1600, but it is limited to 1000.

### Example 2

[[example 2]]

100 + 300 + 900 = 1300. The next pause would be 1000 and would go beyond the budget of 1500.

## Limits

- 1 ≤ base, cap, budget ≤ 2147483647
- 1 ≤ factor ≤ 10
- 0 ≤ attempts ≤ 1000

[[try-first]]

## Understand it first

If you call a friend and the line is busy, you do not call again every second. You wait one minute, then two, then four. If a service is overloaded and a thousand clients try again at once, they make it worse. Growing pauses take the pressure away.

## The limit that decides

The budget limits the sum of all pauses and not their number.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Calculate each pause from the beginning as base · factor · factor and so on: O(n²) multiplications.

## The best way: the key idea

[[cost O(n) | O(n)]]

Each pause follows from the one before: multiply and limit it. So one loop is enough, with two variables: the current pause and the sum so far.

## The solution, step by step

1. Set delay to the smaller of base and cap, and used = 0.
1. While there are fewer than `attempts` entries, and used + delay <= budget:
1. Append delay, and add it to used.
1. Set delay to the smaller of cap and delay · factor.
1. Return the list.

## The full code

```js
function retryDelays(base, factor, cap, budget, attempts) {
  const out = [];
  let delay = Math.min(base, cap), used = 0;
  while (out.length < attempts && used + delay <= budget) {
    out.push(delay);
    used += delay;
    delay = Math.min(cap, delay * factor);
  }
  return out;
}
```

```py
def retryDelays(base, factor, cap, budget, attempts):
    out, used, delay = [], 0, min(base, cap)
    while len(out) < attempts and used + delay <= budget:
        out.append(delay)
        used += delay
        delay = min(cap, delay * factor)
    return out
```

```cpp
vector<int> retryDelays(int base, int factor, int cap, int budget, int attempts) {
    vector<int> out;
    long long delay = min(base, cap), used = 0;
    while ((int)out.size() < attempts && used + delay <= budget) {
        out.push_back((int)delay);
        used += delay;
        delay = min((long long)cap, delay * factor);
    }
    return out;
}
```

## Walk through an example

Take base 100, factor 3, cap 1000, budget 1500.
1. 100: the sum is 100. The next one is 300.
1. 300: the sum is 400. The next one is 900.
1. 900: the sum is 1300. The next one would be 2700, limited to 1000.
1. 1300 + 1000 is more than 1500. Stop.

## Why it works, and what it costs

One step for each pause: O(n) time and memory.

## What stays true at every step

Each delay is the previous one times the factor, but never above the cap. The sum so far never goes above the budget. As soon as the next one would not fit, no later one fits either, because they do not get smaller.

## Common mistakes

- Overflow: without a limit, the pause becomes larger than an int after a few steps. In C++ and Java, use a 64-bit type.
- In real life: also add a random part, called **jitter**. Otherwise all clients that failed at the same time will come back at the same time.
- Repeating calls that must not happen twice, such as payments, without a protection (an idempotency key).

## An input that breaks a tempting shortcut

With exact delays, a thousand clients that failed together all come back **together**. So the server fails again. This function is right, but in a real system you add chance: wait a random time between 0 and the delay.

## What the interviewer asks next

- **Why add chance?** Otherwise all clients come back at the same moment.
- **Which errors do you repeat?** Time-outs, 429 and 503. Not 400.

## Remember this

Multiply, limit, check the budget. And in real systems, add some randomness.
