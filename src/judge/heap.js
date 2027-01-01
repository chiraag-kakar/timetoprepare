class Heap {
  // before(a, b) < 0 means a comes out first, like a sort comparator
  constructor(before = (a, b) => a - b) {
    this.before = before;
    this.items = [];
  }
  get size() {
    return this.items.length;
  }
  peek() {
    return this.items[0];
  }
  push(value) {
    const h = this.items;
    let i = h.push(value) - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.before(h[i], h[parent]) >= 0) break;
      [h[i], h[parent]] = [h[parent], h[i]];
      i = parent;
    }
  }
  pop() {
    const h = this.items,
      top = h[0],
      last = h.pop();
    if (h.length) {
      h[0] = last;
      let i = 0;
      while (true) {
        let next = i;
        for (const child of [2 * i + 1, 2 * i + 2]) if (child < h.length && this.before(h[child], h[next]) < 0) next = child;
        if (next === i) break;
        [h[i], h[next]] = [h[next], h[i]];
        i = next;
      }
    }
    return top;
  }
}
