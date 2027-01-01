## The problem

Write `retry(fn, times, base)`. It calls `fn(attempt)`, with attempt 0, 1, 2, … If it fails, wait `base` ms, then 2 · `base`, then 4 · `base`, and so on, and try again. In total there are at most `times` calls. When the last one fails, throw its error. `fn` may throw directly or return a promise.

## Examples

### Example 1

Two failures, then success. Calls at 0, 100 and 300 ms: the pauses are 100 and 200.

### Example 2

It always fails and may be tried 3 times. After the third failure the last error is thrown, without another pause.

[[try-first]]

## Understand it first

A phone line is busy. Calling again every second keeps it busy. Waiting longer each time gives the other side a chance.

## The limit that decides

`times` counts the calls and not the repeats. Ask about this.

## Start simple: brute force

[[cost Dangerous]]

Trying again at once. If a server is overloaded, a thousand clients that do this make it worse. This has a name: retry storm.

## The best way: the key idea

[[cost O(times) calls | O(1)]]

A loop with `try` and `await` handles both kinds of errors. After a failure, check whether another attempt is allowed. If yes, wait for the base times 2 to the number of the attempt.

## The solution, step by step

1. Try `return await fn(attempt)`.
1. Error: was this the last attempt? Throw it.
1. Otherwise wait base · 2^attempt and go on.

## The full code

```js
async function retry(fn, times, base) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      if (attempt + 1 >= times) throw error;
      await new Promise(go => setTimeout(go, base * 2 ** attempt));
    }
  }
}
```

## Walk through an example

base 100.
1. 0 ms: fails. Wait 100.
1. 100 ms: fails. Wait 200.
1. 300 ms: success.

## Why it works, and what it costs

At most `times` calls. The pauses together are base · (2^(times-1) - 1).

## What stays true at every step

Before attempt k, there were k failures and k pauses.

## Common mistakes

- `return fn()` without `await`. The error then escapes the `try`.
- A pause after the last failure.
- Repeating everything. An error such as “wrong password” does not get better.

## An input that breaks a tempting shortcut

`return fn(attempt)` without `await`, and `fn` returns a promise that fails after 10 ms. The `catch` never sees it, and there is no second attempt: the error comes at 10 ms. The right answer is **70 ms**: 10, a pause of 50, and 10.

## What the interviewer asks next

- **Why add chance to the pause (jitter)?** Otherwise a thousand clients that failed together come back together.
- **Which errors do you repeat?** Time-outs, 429 and 503. Not 400 or 401. And never a payment without an idempotency key.
- **When do you stop completely?** With a circuit breaker.

## Remember this

Await inside of try, double the pause, know when to stop.

## Similar problems to practise

- [Promise pool](/problems/js-promise-pool) (medium). Limit the calls at the same time.
- [Logger Rate Limiter](https://leetcode.com/problems/logger-rate-limiter/) (easy). Time as part of the rule.
