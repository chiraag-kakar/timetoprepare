## The problem

If a service you depend on has failed, it makes no sense to send it a request each time and wait until the time limit is over. A **circuit breaker** notices this, and refuses the requests immediately for a while.

Write the class `CircuitBreaker(limit, wait)`. It has three states and begins with "closed". The time never goes backwards.

- **closed**: everything is normal. All calls are allowed. After `limit` failures **in a row**, it changes to "open".
- **open**: all calls are refused. From the time of the last failure + wait on, it is "half-open".
- **half-open**: exactly **one** test call is allowed. Until its result is reported, all others are refused. If it is successful, the state is "closed" again. If it fails, it is "open" again for `wait`.

The functions are:

- `allow(now)` returns whether a call is allowed.
- `report(ok, now)` reports the result of a call. While the state is open, reports change nothing, except that a success sets the number of failures to 0.
- `state(now)` returns the name of the state.

## Examples

### Example 1

[[example 1]]

Two failures in a row open the circuit. The next call is refused.

### Example 2

[[example 2]]

Each success sets the counter back to 0, so there are never two failures in a row.

## Limits

- limit ≥ 1
- wait ≥ 1
- the time never goes backwards

[[try-first]]

## Understand it first

The name comes from the fuse in your house. If something is wrong with the electricity, the fuse opens the circuit before there is a fire. After some time, you switch it on again carefully. If it stays on, everything is fine. If not, you wait again. "Closed" means that the electricity flows, so it is the **good** state.

## The limit that decides

The time never goes backwards, which makes the comparison safe.

## Start simple: brute force

[[cost O(1), but waits for every timeout]]

Send each call anyway. If the other service hangs, each of your requests waits for the full time limit. Soon all your threads are waiting, and your own service fails too. One failure becomes many.

## The best way: the key idea

[[cost O(1) | O(1)]]

This is a small **state machine** with only a few variables: the state, the number of failures in a row, the time until which it is open, and whether the test call is already on its way. The change from open to half-open needs no timer. You notice it at the next call, by comparing the time.

## The solution, step by step

1. state(now): if it is open and now >= until, change to half-open, and set testing = false.
1. allow(now): closed returns true. Open returns false. Half-open returns true only the first time and sets testing = true.
1. report with success: set failures = 0. If half-open, change to closed.
1. report with a failure: if half-open, or if closed and the limit has been reached, change to open, and set until = now + wait.

## The full code

```js
class CircuitBreaker {
  constructor(limit, wait) {
    Object.assign(this, { limit, wait, mood: 'closed', failures: 0, until: 0, testing: false });
  }
  state(now) {
    if (this.mood === 'open' && now >= this.until) {
      this.mood = 'half-open';
      this.testing = false;
    }
    return this.mood;
  }
  allow(now) {
    const mood = this.state(now);
    if (mood === 'closed') return true;
    if (mood === 'open' || this.testing) return false;
    return (this.testing = true); // exactly one test call
  }
  report(ok, now) {
    const mood = this.state(now);
    if (ok) {
      this.failures = 0;
      if (mood === 'half-open') this.mood = 'closed';
    } else if (mood === 'half-open' || (mood === 'closed' && ++this.failures >= this.limit)) {
      this.mood = 'open';
      this.until = now + this.wait;
      this.failures = 0;
    }
  }
}
```

```py
class CircuitBreaker:
    def __init__(self, limit, wait):
        self.limit, self.wait = limit, wait
        self.mood, self.failures, self.until, self.testing = 'closed', 0, 0, False

    def state(self, now):
        if self.mood == 'open' and now >= self.until:
            self.mood, self.testing = 'half-open', False
        return self.mood

    def allow(self, now):
        mood = self.state(now)
        if mood == 'closed':
            return True
        if mood == 'open' or self.testing:
            return False
        self.testing = True                     # exactly one test call
        return True

    def report(self, ok, now):
        mood = self.state(now)
        if ok:
            self.failures = 0
            if mood == 'half-open':
                self.mood = 'closed'
            return
        if mood == 'closed':
            self.failures += 1
        if mood == 'half-open' or self.failures >= self.limit:
            self.mood, self.until, self.failures = 'open', now + self.wait, 0
```

```cpp
class CircuitBreaker {
    int limit, wait, failures = 0, until = 0;
    string mood = "closed";
    bool testing = false;

public:
    CircuitBreaker(int limit, int wait) : limit(limit), wait(wait) {}

    string state(int now) {
        if (mood == "open" && now >= until) {
            mood = "half-open";
            testing = false;
        }
        return mood;
    }
    bool allow(int now) {
        string m = state(now);
        if (m == "closed") return true;
        if (m == "open" || testing) return false;
        return testing = true;                   // exactly one test call
    }
    void report(bool ok, int now) {
        string m = state(now);
        if (ok) {
            failures = 0;
            if (m == "half-open") mood = "closed";
            return;
        }
        if (m == "closed") failures++;
        if (m == "half-open" || failures >= limit) {
            mood = "open";
            until = now + wait;
            failures = 0;
        }
    }
};
```

## Walk through an example

Take limit 2, wait 10.
1. Failure at 0: one in a row. Failure at 1: two in a row, open until 11.
1. allow(5): false, immediately and without waiting.
1. allow(11): half-open, true for the test call. allow(11) again: false.
1. Success at 12: closed. Everything is normal again.

## Why it works, and what it costs

Each function needs only a few comparisons: O(1) time and memory.

## What stays true at every step

In the closed state, the counter is the number of failures **in a row**: a success sets it to 0. In the open state, nobody gets through before the time is over. After that, exactly one test call decides.

## Common mistakes

- Letting all calls through in the half-open state. A service that has just recovered would be overloaded immediately.
- Counting failures in total and not in a row.
- Mixing up open and closed. Open means: no electricity flows.

## An input that breaks a tempting shortcut

Limit 2: failure, success, failure. If the success does not reset the counter, the circuit opens, although there were never two failures in a row. And if **all** waiting calls get through in the half-open state, they crush the service that is just recovering.

## What the interviewer asks next

- **Why let only one call through after the wait?** A service that is just coming back would fall over again under full load.
- **Count errors or the share of errors?** The share, with a minimum number of calls. Ten errors of a million are nothing.

## Remember this

Closed counts, open refuses, half-open tests with exactly one call.
