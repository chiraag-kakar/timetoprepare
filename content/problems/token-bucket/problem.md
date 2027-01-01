## The problem

A **rate limiter** protects a service from too many requests. The token bucket is the most common method: each request costs tokens, and the bucket is filled up regularly.

Write the class `TokenBucket(capacity, refill, every)`:

- At the time 0 the bucket is full, so it contains `capacity` tokens.
- At the times every, 2 · every, 3 · every and so on, `refill` tokens are added. The bucket never holds more than `capacity`.
- `allow(need, now)` takes `need` tokens and returns true if there are enough. If not, it takes **nothing** and returns false.

The time `now` never goes backwards.

## Examples

### Example 1

[[example 1]]

Two tokens are used at the time 0. At 5 there is none. At 10 a new one arrives.

### Example 2

[[example 2]]

At the time 3, two tokens arrive, and both are used. At 6, two more arrive.

## Limits

- 1 ≤ capacity, refill, every ≤ 1000000
- need ≥ 1
- now ≤ 1000000000
- whole numbers only

[[try-first]]

## Understand it first

Think of a water bucket under a tap that drips slowly. You can take out a lot of water at once if the bucket is full. This is a short burst, and it is allowed. But over a long time you cannot use more than drips in. This is exactly what you want for users: a page may load ten files at once, but nobody may send requests without a limit all day.

## The limit that decides

Whole numbers only: calculate how many refills have passed, and keep the rest of the time.

## Start simple: brute force

[[cost O(calls in window) | O(calls)]]

Store the times of all requests and count the recent ones each time. This needs memory for every single request of every user.

## The best way: the key idea

[[cost O(1) | O(1)]]

You do not need a clock that adds tokens in the background. When a request arrives, **calculate** how many refills have happened since the last time. Add them, but at most up to the capacity. So two numbers for each user are enough: the tokens and the time of the last refill.

## The solution, step by step

1. Store tokens = capacity and last = 0.
1. allow: times = (now - last) / every, rounded down.
1. If times > 0: tokens = the smaller of capacity and tokens + times · refill. Move last forward by times · every.
1. If need > tokens, return false. Otherwise subtract need and return true.

## The full code

```js
class TokenBucket {
  constructor(capacity, refill, every) {
    Object.assign(this, { capacity, refill, every, tokens: capacity, last: 0 });
  }
  allow(need, now) {
    const times = Math.floor((now - this.last) / this.every);
    if (times > 0) {
      this.tokens = Math.min(this.capacity, this.tokens + times * this.refill);
      this.last += times * this.every; // keep the remainder
    }
    if (need > this.tokens) return false;
    this.tokens -= need;
    return true;
  }
}
```

```py
class TokenBucket:
    def __init__(self, capacity, refill, every):
        self.capacity, self.refill, self.every = capacity, refill, every
        self.tokens, self.last = capacity, 0

    def allow(self, need, now):
        times = (now - self.last) // self.every
        if times > 0:
            self.tokens = min(self.capacity, self.tokens + times * self.refill)
            self.last += times * self.every        # keep the remainder
        if need > self.tokens:
            return False
        self.tokens -= need
        return True
```

```cpp
class TokenBucket {
    long long capacity, refill, every, tokens, last = 0;

public:
    TokenBucket(int capacity, int refill, int every)
        : capacity(capacity), refill(refill), every(every), tokens(capacity) {}

    bool allow(int need, int now) {
        long long times = (now - last) / every;
        if (times > 0) {
            tokens = min(capacity, tokens + times * refill);
            last += times * every;                 // keep the remainder
        }
        if (need > tokens) return false;
        tokens -= need;
        return true;
    }
};
```

## Walk through an example

Take capacity 5, refill 2, every 3.
1. Time 0: need 5. The bucket is empty now. true.
1. Time 2: no refill yet. false.
1. Time 3: one refill, 2 tokens. Need 2: true. last = 3.
1. Time 4: 0 tokens. false. Time 6: 2 new tokens. true.

## Why it works, and what it costs

Each call needs only a few calculations: O(1) time and O(1) memory for each user.

## What stays true at every step

The number of tokens lies always between 0 and the capacity. Only **full** intervals count, and the time of the last refill moves on by exactly these intervals. So the started rest of an interval is not lost.

## Common mistakes

- Setting last = now. If somebody calls at 5 when every = 3, the remainder of 2 seconds would be lost each time. With frequent calls, tokens would never be added.
- Subtracting tokens although the request was refused.
- With several servers: reading and writing must happen as one unit, for example with a Lua script in Redis. Otherwise two servers use the same token.

## An input that breaks a tempting shortcut

Capacity 1, 1 token every 10. Calls at 0, 9, 18, 20. If you set the last refill to **now** at each call, the time begins again each time, and there is never a new token. With the rest kept, the one from time 10 is there at 18.

## What the interviewer asks next

- **On several servers?** Keep the bucket in Redis and change it with one script.
- **Bucket or window?** The bucket allows a short burst and limits the average.

## Remember this

Do not fill the bucket all the time. Calculate at each request what should be in it.
