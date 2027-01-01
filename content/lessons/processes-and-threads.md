---
tags: ["process", "thread", "context switch", "race condition", "user thread", "kernel thread"]
sources: [["Python: threads", "https://docs.python.org/3/library/threading.html"], ["JEP 444: virtual threads", "https://openjdk.org/jeps/444"], ["JEP 491: virtual threads without pinning", "https://openjdk.org/jeps/491"], ["Go runtime: goroutines and threads", "https://go.dev/src/runtime/HACKING"]]
---

When you start a program, the operating system creates a **process**. A process is a running program with its own memory. Inside a process, one or more **threads** do the actual work.

## Process and thread, with a picture
Think of a restaurant. The process is the whole restaurant: the building, the kitchen, the supplies. The threads are the cooks who work in it. All cooks use the same fridge, so they can work together easily, but they can also take away each other's ingredients. A second restaurant next door (another process) has its own kitchen. If there is a fire in one, the other can go on working.

- A **process** has its own memory. Other processes cannot read it. If it crashes, the others continue. This is why a browser runs different websites in different processes.
- A **thread** shares the memory of its process with the other threads. It is cheaper to create, and threads can exchange data simply by reading the same variable.
- Each thread has its own **stack** for its function calls and local variables. The **heap**, where larger objects live, is shared.

## Context switch
A computer often has far more threads than processor cores. So the operating system lets each thread run for a short time and then changes to the next one. This change is a **context switch**. The system saves the state of the first thread (its registers and its position in the program) and loads the state of the second.

It takes only a few microseconds, but afterwards the thread finds its data no longer in the fast processor cache and has to fetch it again. With thousands of threads, a computer can lose a large part of its time in this way.

## The states of a process
- **New**: it is being created.
- **Ready**: it could run, but no core is free.
- **Running**: a core is working on it.
- **Waiting**: it is waiting for something outside, such as a disk or the network.
- **Ended**: it is finished.

## A server with 2,000 threads, in numbers
Each request gets its own thread, and each one waits 200 ms for a database. 2,000 users at the same time mean 2,000 threads.

- **Memory**: each thread reserves a stack, on Linux usually 8 MB. That is 16 GB of address space, but only what is touched costs real memory, perhaps 100 KB each, so 200 MB.
- **Switching**: one switch costs about 2 to 5 microseconds, and afterwards the caches are cold. With 50,000 switches per second, that is up to 25% of one core that produces nothing.

**What goes wrong.** The database becomes slow, 2 seconds and not 200 ms. The same traffic now needs 20,000 threads. The system refuses new ones ("cannot create thread"), and even requests that need no database fail.

**What helps**: a fixed pool with a limited queue, so that request 2,001 gets a quick "please try later". Or one thread that waits for many connections at once ([epoll](/lessons/system-calls-epoll-and-io-uring)).

See for yourself:
```
ps -o nlwp,rss,vsz -p <pid>     # threads, real memory, reserved memory
pidstat -w -p <pid> 1           # cswch = waited voluntarily, nvcswch = was interrupted
```
Many voluntary switches mean waiting. Many involuntary ones mean that too many want to calculate at once.

## Two kinds of threads: kernel and user
A **kernel thread** is known to the operating system, which decides when it runs. A **user thread** is known only to the runtime of your language. The system does not see it at all.

Think of a taxi company. The kernel threads are the taxis, the user threads are the passengers. A passenger who waits for an hour at the doctor does not keep the taxi: it drives somebody else meanwhile.

| | Kernel thread | User thread |
|---|---|---|
| Who plans it | operating system | runtime of the language |
| Stack at the beginning | usually 8 MB reserved | about 2 KB in Go, and it grows |
| Change to another | through the kernel, microseconds | inside the program, much cheaper |
| Sensible number | thousands | hundreds of thousands |
| Example | Java platform thread, pthread | goroutine in Go, virtual thread in Java 21 |

Many user threads share a few kernel threads (**M:N**). When a goroutine waits for the network, the runtime parks it and runs another one on the same kernel thread. For 2,000 requests that wait for a database, a handful of kernel threads is enough. And you still write simple code, line by line, without callbacks.

**What it does not solve**
- **Calculating.** With 8 cores, only 8 threads calculate at the same time, whatever they are called.
- **Limits elsewhere.** 100,000 virtual threads and a database with 100 connections: 99,900 of them wait. Use a semaphore for the scarce thing, and not a pool for the threads.
- **Being stuck.** In Java 21, a virtual thread that waited inside `synchronized` kept its kernel thread (**pinning**). Java 24 removed this for `synchronized`. Calls into native code can still do it.

## Interview questions
**What is the difference between a process and a thread?** A process has its own memory, a thread shares the memory of its process. So processes are safer and heavier, and threads are lighter but can disturb each other. Choose processes when a crash or a secret must stay inside. Choose threads when workers share a lot of data.

**Two threads each increase the same counter a million times. What is the final value?** Often less than two million, and different each time. Increasing consists of three steps: read, add 1, write. Both threads can read 5 at the same time, both calculate 6, and both write 6. One increase is lost. This is called a **race condition**. The solution is a lock or an atomic counter.

**What happens during a context switch, and why is it expensive?** The system saves the registers of one thread and loads those of the other. For a different process, the memory tables change too. The direct cost is small. The larger cost comes afterwards, because the caches contain the data of the other thread.

**Which design would you choose for a server?** One process per user is safe but heavy. A pool of threads is lighter. An event loop avoids most of the switching, and is good when the program mainly waits.

**Goroutines or virtual threads: why are they cheaper than normal threads?** They begin with a small stack, and the runtime changes between them without going through the kernel. If one waits for the network, its kernel thread takes another one. So waiting is almost free. Calculating is not: for that, the number of cores decides.
