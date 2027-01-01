---
tags: ["reachability", "generational GC", "scavenger", "write barrier", "heap snapshot"]
sources: [["V8: the garbage collector", "https://v8.dev/blog/trash-talk"]]
---

In JavaScript, Java, Go or Python you never have to free memory yourself. A **garbage collector** looks for objects that nobody needs any more, and removes them.

## When may an object go?
When it can no longer be **reached**. The collector begins at the roots: global variables and everything on the call stack. From there it follows all pointers. What it finds stays. What it does not find is garbage. So two objects that only point to each other are also garbage.

## Young and old
Experience shows that most objects live only very briefly, for example a small object within a loop. So the memory is divided:

- The **young** part is small and is cleaned often. The survivors are copied into a fresh area, and the rest is declared empty at once. This takes about a millisecond, because there are few survivors.
- Whoever survives this twice moves into the **old** part. It is large and is cleaned rarely: mark everything that is reachable, free the gaps, and sometimes push the rest together (**mark, sweep, compact**). Much of this happens in the background while your code runs.

## Finding a leak in ten minutes
A Node service grows by 50 MB per hour.

1. Start it with `node --inspect`, connect the developer tools, and take a heap snapshot.
2. Send exactly **1,000** requests. Press "collect garbage". Second snapshot.
3. Choose "Comparison", and sort by the number of **new** objects.
4. You see: `+1,000 Session`, `+1,000 Array`. Exactly your number. This is the leak and not chance.
5. Click on one of them. Below stand its **retainers**: `Session ← value in Map ← cache ← module users.js`.

A `Map` that is never emptied. The repair: a limit with LRU, or a `WeakMap` if the key is an object that belongs to somebody else.

**The four usual suspects**: a Map as a cache without a limit, listeners that are never removed, timers, and closures that hold a large object.

**When it is not a leak**: the memory rises to 1.4 GB and stays there. V8 cleans up the old part only when it becomes tight. A saw-tooth pattern is healthy. Look at the **lowest points**: if they rise, it is a leak.

And 200 ms pauses usually mean: too much survives the young part. Create fewer objects in the hot loop, rather than turning knobs.

## Interview questions
**How does the collector decide?** By reachability from the roots and not by usefulness. This is the reason for memory leaks: an object that you no longer need but that something still points to stays forever.

**The memory of your Node service grows all day. How do you find the leak?**

1. Look at the curve. Does the memory **after** each cleaning also rise? Only then is it a leak.
2. Take a **heap snapshot**, repeat the same action a hundred times, and take another one.
3. Compare them: which kind of object has become more numerous?
4. Look at the **retainers**. This is the chain of pointers that keeps the object alive.
5. Usual culprits: a cache without a limit, a `Map` with an entry per request, event listeners that are never removed, timers.
6. Repair it, for example with an LRU cache with a maximum size, and measure again.

**Why can garbage collection cause slow requests?** Part of the work has to stop your code. If a request arrives at that moment, it waits. In the average you do not see this, but in the slowest 1% you do. It helps to create fewer short-lived objects in frequent code, to process data as a stream and not load everything, and to give the program enough memory.

**What is a WeakMap for?** To attach additional data to an object without keeping it alive. If the object is no longer needed, the entry disappears too.

**What about Go and Java?** Go has very short pauses and does not move objects. Java offers several collectors: G1 as a compromise, and ZGC for pauses of less than a millisecond.
