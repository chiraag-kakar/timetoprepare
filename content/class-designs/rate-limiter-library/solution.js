class TokenBucket {                              // a rule: allow(now)
  constructor(size, perSecond) {
    Object.assign(this, { size, speed: perSecond, tokens: size, seen: 0 });
  }

  allow(now) {
    if (now > this.seen) {                       // what dripped in since then?
      this.tokens = Math.min(this.size, this.tokens + (now - this.seen) * this.speed);
      this.seen = now;
    }
    if (this.tokens < 1) return false;
    this.tokens--;
    return true;
  }
}

class Window {                                   // exact, but remembers each call
  constructor(limit, seconds) { Object.assign(this, { limit, seconds, calls: [] }); }

  allow(now) {
    while (this.calls.length && this.calls[0] <= now - this.seconds) this.calls.shift();
    if (this.calls.length >= this.limit) return false;
    this.calls.push(now);
    return true;
  }
}

class Limiter {
  constructor(makeRule) {
    this.makeRule = makeRule;                    // a small factory: key -> rule
    this.rules = new Map();
  }

  allow(key, now) {
    if (!this.rules.has(key)) this.rules.set(key, this.makeRule(key));
    return this.rules.get(key).allow(now);
  }
}

// try it
const show = (limiter, calls) =>
  console.log(calls.map(([k, t]) => (limiter.allow(k, t) ? "yes" : "no")).join(" "));

show(new Limiter(() => new TokenBucket(2, 1)),
  [["ann", 0], ["ann", 0], ["ann", 0], ["ben", 0], ["ann", 1], ["ann", 1]]);
show(new Limiter(() => new Window(2, 60)),
  [["ann", 58], ["ann", 59], ["ann", 60], ["ann", 118], ["ann", 118]]);
