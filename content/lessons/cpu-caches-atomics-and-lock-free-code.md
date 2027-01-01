---
tags: ["cache line", "false sharing", "compare-and-swap", "memory ordering", "ABA"]
sources: [["Linux kernel: false sharing", "https://docs.kernel.org/kernel-hacking/false-sharing.html"]]
---

Two threads never touch the same variable, and still they slow each other down. To understand this, you have to know how processors read memory.

## Cache lines
The main memory is about a hundred times slower than the fastest cache of a processor. So each core works with copies. It never fetches single bytes, but always a whole **cache line** of usually 64 bytes.

If a core wants to **write**, it must own the line alone. All copies in other cores become invalid.

## Compare and swap (CAS)
This is an instruction of the processor that does three things as one unit: "**If** the value is still A, write B. Otherwise tell me that it has changed." With it you can build data structures without locks: read, calculate, CAS, and try again if somebody was faster.

## Two counters that disturb each other
Two threads, each increases **its own** counter 100 million times. No lock, nothing in common.
```
struct { long a; long b; } c;          // both in the same 64 bytes: about 1.5 s
struct { long a; char gap[56]; long b; } c;   // each in its own line: about 0.2 s
```
The times are an example, but a factor of 5 to 10 is normal. The cores do not share variables but whole **lines** of 64 bytes. As soon as one writes, the line of the other one becomes invalid. This is called **false sharing**, and you do not see it in the code.

**The flag that is never seen**
```
// Thread 1                 // Thread 2
data = 42;                  while (!ready) {}
ready = true;               print(data);
```
Without a rule, two things can happen: thread 2 never sees `ready` (the compiler moved it out of the loop), or it sees `ready` **before** `data` and prints 0. An atomic variable with *release* when writing and *acquire* when reading promises: whoever sees the flag also sees everything that was written before it.

**In an interview**, use a normal lock first. It already includes these promises. Mention lock-free only if you have measured that the lock is the bottleneck.

## Interview questions
**What is false sharing, and how do you recognise it?** Thread 1 increases counter a, thread 2 increases counter b. Both counters lie next to each other in the same cache line. So with each write, the line moves from one core to the other. The program can become ten times slower, although the threads share nothing logically. You recognise it because more threads make the program **slower**, and with tools such as `perf c2c`, which show disputed lines. Solution: put distance between the counters (padding to 64 bytes), or count locally and add up at the end.

**Build a stack without locks. What is the ABA problem?** Push: read the top, let the new node point to it, and set the top with CAS. If this fails, start again. Pop: read the top A and its successor B, and set the top from A to B with CAS.

The problem: thread 1 reads A and B, and is paused. Meanwhile thread 2 removes A **and** B, and puts A back. Now thread 1 continues. The top is still A, so its CAS succeeds and sets the top to B. But B does not exist any more. The value was A, then something else, then A again: **ABA**. Solutions: a version number next to the pointer that rises with each change, or a method that frees nodes only when nobody looks at them any more. A garbage collector does this automatically.

**Mutex or atomics?** Begin with a mutex. If nobody is waiting, it costs only a few tens of nanoseconds. It becomes expensive when threads have to wait. If a measurement shows this: first shorten the locked part, then use several locks for different parts, and only then think about atomics. For a simple counter, an atomic is right at once.

**Why is a normal variable not enough as a signal between threads?** Compilers and processors may change the order of accesses. Another thread could see the signal before the data. Atomics with **release** (when writing) and **acquire** (when reading) prevent this. A mutex does it automatically.

**Does volatile help?** In Java, yes: it guarantees visibility and order. In C and C++, no. Use atomics there.
