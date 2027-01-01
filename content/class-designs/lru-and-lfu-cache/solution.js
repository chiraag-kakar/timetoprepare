class Lru {                                   // a policy: used(key), evict()
  order = new Set();                          // a Set keeps the order of adding

  used(key) {
    this.order.delete(key);
    this.order.add(key);                      // newest at the end
  }

  evict() {
    const [key] = this.order;
    this.order.delete(key);
    return key;
  }
}

class Lfu {
  count = new Map();
  groups = new Map();                         // how often -> keys, oldest first
  least = 0;

  used(key) {
    const n = this.count.get(key) ?? 0;
    if (n) {
      const group = this.groups.get(n);
      group.delete(key);
      if (!group.size) {
        this.groups.delete(n);
        if (this.least === n) this.least = n + 1;
      }
    } else {
      this.least = 1;                         // a new key was used once
    }
    this.count.set(key, n + 1);
    if (!this.groups.has(n + 1)) this.groups.set(n + 1, new Set());
    this.groups.get(n + 1).add(key);
  }

  evict() {
    const group = this.groups.get(this.least);
    const [key] = group;
    group.delete(key);
    this.count.delete(key);
    return key;
  }
}

class Cache {
  constructor(size, policy) { Object.assign(this, { size, policy, data: new Map() }); }

  get(key) {
    if (!this.data.has(key)) return undefined;
    this.policy.used(key);
    return this.data.get(key);
  }

  put(key, value) {
    if (!this.data.has(key) && this.data.size === this.size)
      this.data.delete(this.policy.evict());
    this.data.set(key, value);
    this.policy.used(key);
  }
}

// try it
for (const policy of [new Lru(), new Lfu()]) {
  const c = new Cache(2, policy);
  c.put("a", 1);
  c.get("a");
  c.get("a");
  c.put("b", 2);
  c.get("b");
  c.put("c", 3);                              // full: who has to go?
  console.log([..."abc"].filter(k => c.get(k)).join(" "));
}
