---
tags: ["blocking", "non-blocking", "epoll", "C10K"]
sources: [["Node.js: do not block the event loop", "https://github.com/nodejs/learn/blob/main/pages/asynchronous-work/dont-block-the-event-loop.md"]]
---

A server spends most of its time **waiting**: for the network, for the database, for the disk. This page explains how a single thread can look after thousands of connections while it waits.

## Blocking calls
In the simple model, a thread asks for data and stands still until it arrives. Think of a waiter who takes an order, goes to the kitchen and stands there until the food is ready. For 10,000 guests you would need 10,000 waiters. As threads, they need a lot of memory (often around 1 MB of address space each for the stack), and the system is busy with switching.

## Non-blocking calls and events
A better waiter takes an order, brings it to the kitchen, and goes on to the next table. When a dish is ready, the kitchen rings a bell. One waiter can look after many tables, because most of the time the guests are just waiting.

This is an **event loop**:

```
repeat forever:
    ask the system: which connections have something new?
    for each of them: do a small piece of work, without waiting
```

The system call that answers this question is **epoll** on Linux and **kqueue** on macOS.

## select, poll and epoll
- **select**: you hand over a list of connections each time, and the system goes through all of them. The list is limited to 1024.
- **poll**: the same, without the limit. It still goes through the entire list each time.
- **epoll**: you register each connection once. The system remembers them, and returns only those with news. With 10,000 connections, of which 10 are active, it reports 10. This is why it stays fast.

## Zero-copy
To send a file, a program would normally read it from the disk into its own memory, and then copy it into the network. With **sendfile** the operating system sends it directly, without the detour through the program. Web servers use this for pictures and videos.

## 10,000 connections, calculated
A chat server holds 10,000 open connections. At any moment, about 20 of them have something to say.

- **One thread each**: 10,000 threads, of which 9,980 wait.
- **poll**: one thread. But for each round, the kernel looks at all 10,000: about 1 ms. With 1,000 rounds per second, the core is full without any work having been done.
- **epoll**: the kernel keeps a list of those that are ready. One round looks at 20 and costs a few microseconds.

**Where it breaks.** One thread serves everybody. Somebody sends a picture, and the program makes it smaller **in this thread**: 300 ms. During this time, all 10,000 wait. So:

1. Waiting belongs in the event loop.
2. Calculating belongs in a pool of worker threads.
3. Reading files is a trap: normal files always count as "ready" and block all the same. Runtimes such as Node use a small pool of threads for them, four by default. Five slow file accesses are enough, and the fifth waits.

Measure the delay of the loop, not only the processor. A loop that is 200 ms late is the first sign.

## Interview questions
**How does nginx or Node.js serve 10,000 connections with a few threads?** With non-blocking connections and an event loop. The thread never waits for a single connection. It asks epoll which ones are ready, and does only a short piece of work for each. While a connection waits for a database, it costs only a little memory.

**When is an event loop a bad choice?** When a task calculates for a long time. All the others have to wait, because there is only one thread. Give such work to a pool of worker threads or to another service.

**Threads or async?** Threads are easier to write and to understand. They are good for few connections and for calculations. Async is good for very many connections that mainly wait. Newer solutions such as goroutines in Go or virtual threads in Java combine both: the code looks blocking, but the runtime uses events.
