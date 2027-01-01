## The problem

Write a class `ReadWriteLock`. `read()` and `write()` return promises that end when you may enter. `doneReading()` and `doneWriting()` report that you leave.

Any number of readers may be inside together. A writer is alone. Requests are served in the order in which they come, but readers next to each other enter together.

## Examples

### Example 1

r1 and r2 read together. w1 comes at 10 and waits until 35. r3 and r4 come later and may **not** overtake him. They read together from 55.

### Example 2

Two readers at the same time, and never a writer next to anybody.

[[try-first]]

## Understand it first

A museum. Visitors may look together. To hang up a new picture, the room must be empty. If visitors keep coming, the picture never gets onto the wall. So the door closes as soon as the worker stands there.

## The limit that decides

“In the order in which they come” is the sentence that prevents starving.

## Start simple: brute force

[[cost Correct but slow]]

An ordinary lock is right, but 100 readers then wait one after the other for no reason.

## The best way: the key idea

[[cost O(1) on average | O(waiting)]]

One queue for both kinds. Let people in from the front as long as they fit to those inside. The first who does not fit stops everybody behind him.

## The solution, step by step

1. Join the queue, and try to let people in.
1. A writer inside: nobody enters.
1. A writer in front: he enters only if the room is empty.
1. A reader in front: he enters, then look at the next.
1. After each exit, try again.

## The full code

```js
class ReadWriteLock {
  constructor() {
    this.readers = 0;
    this.writing = false;
    this.queue = [];
  }
  read() { return this.enter('r'); }
  write() { return this.enter('w'); }
  enter(kind) {
    return new Promise(go => {
      this.queue.push([kind, go]);
      this.admit();
    });
  }
  admit() {
    while (this.queue.length && !this.writing) {
      const [kind, go] = this.queue[0];
      if (kind === 'w' && this.readers) return;
      this.queue.shift();
      if (kind === 'w') this.writing = true;
      else this.readers++;
      go();
    }
  }
  doneReading() { this.readers--; this.admit(); }
  doneWriting() { this.writing = false; this.admit(); }
}
```

## Walk through an example

r1, r2 inside. w1 waits in front, r3, r4, w2 behind him. At 35 the room is empty: w1. At 55: r3 and r4 together. At 65: w2.

## Why it works, and what it costs

The queue keeps the order, so everybody gets his turn.

## What stays true at every step

Either one writer and no reader is inside, or no writer.

## Common mistakes

- Letting readers in whenever no writer is **inside**. The writer then starves.
- Waking only one reader after a writer.

## An input that breaks a tempting shortcut

New readers enter as long as only readers are inside. Then r3 and r4 begin at 15 and 16 and w1 waits longer. With a steady stream he never gets in. The right answer is **w1 at 35**.

## What the interviewer asks next

- **Readers are 99 %?** Consider versions: readers look at an old copy and never wait. This is [MVCC](/lessons/mvcc-snapshots-and-vacuum).
- **May a reader become a writer?** Dangerous. If two try it, each waits for the other to leave.

## Remember this

One queue, and the first who does not fit closes it.

## Similar problems to practise

- [Mutex](/problems/co-mutex) (easy). Without the difference between reading and writing.
