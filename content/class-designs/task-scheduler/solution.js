class Heap {                                 // the smallest one is always on top
  constructor(less) { this.a = []; this.less = less; }
  get top() { return this.a[0]; }

  push(x) {
    const a = this.a;
    let i = a.push(x) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (!this.less(a[i], a[up])) break;
      [a[i], a[up]] = [a[up], a[i]];
      i = up;
    }
  }

  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ; ) {
        let k = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && this.less(a[c], a[k])) k = c;
        if (k === i) break;
        [a[i], a[k]] = [a[k], a[i]];
        i = k;
      }
    }
    return top;
  }
}

class Scheduler {
  heap = new Heap((a, b) => (a.time - b.time || a.id - b.id) < 0);
  cancelled = new Set();
  last = 0;

  at(time, job, every = 0) {
    this.heap.push({ id: ++this.last, time, job, every });
    return this.last;
  }

  cancel(id) { this.cancelled.add(id); }     // only a mark; it goes when it comes up

  nextDue(now) {
    while (this.heap.top && this.heap.top.time <= now) {
      const task = this.heap.pop();
      if (this.cancelled.delete(task.id)) continue;
      if (task.every)                        // from the planned time, so it never drifts
        this.heap.push({ ...task, time: task.time + task.every });
      return task;
    }
    return null;
  }

  runDue(now) {                              // a real one sleeps until the top is due
    for (let task; (task = this.nextDue(now)); ) {
      try {
        task.job();
      } catch (e) {
        console.log("failed:", e.message);   // one bad job stops nobody
      }
    }
  }
}

// try it
const s = new Scheduler();
s.at(5, () => console.log("tea"));
const beat = s.at(2, () => console.log("beat"), 2);
s.at(3, () => { throw new Error("no paper"); });
const never = s.at(4, () => console.log("never"));
s.cancel(never);
s.runDue(4);
console.log("--");
s.cancel(beat);
s.runDue(10);
