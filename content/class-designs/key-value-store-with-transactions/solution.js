class Store {
  layers = [new Map()];                            // the lowest one is the truth

  set(key, value, now = 0, ttl = Infinity) {
    this.layers.at(-1).set(key, { value, until: now + ttl });
  }

  delete(key) {                                    // hide it, also in lower layers
    this.layers.at(-1).set(key, { value: null, until: Infinity });
  }

  get(key, now = 0) {
    for (let i = this.layers.length - 1; i >= 0; i--) {   // the first one found wins
      const entry = this.layers[i].get(key);
      if (entry) return now < entry.until ? entry.value : null;
    }
    return null;
  }

  begin() { this.layers.push(new Map()); }

  rollback() {
    if (this.layers.length === 1) throw new Error("Nothing was begun");
    return this.layers.pop();
  }

  commit() {
    const top = this.rollback(), below = this.layers.at(-1);
    for (const [key, entry] of top) {              // at the bottom, "gone" is really gone
      if (this.layers.length === 1 && entry.value === null) below.delete(key);
      else below.set(key, entry);
    }
  }
}

// try it
const show = value => console.log(value ?? "-");

const s = new Store();
s.set("a", 1);
s.begin();
s.set("a", 2);
s.begin();
s.delete("a");
show(s.get("a"));
s.rollback();
show(s.get("a"));
s.commit();
show(s.get("a"));
s.set("b", 7, 100, 10);
show(s.get("b", 109));
show(s.get("b", 110));
try {
  s.rollback();
} catch (e) {
  console.log(e.message);
}
