---
tags: ["FCFS", "SJF", "round robin", "priority", "starvation"]
sources: [["Linux kernel: the EEVDF scheduler", "https://docs.kernel.org/scheduler/sched-eevdf.html"], ["Linux kernel: CFS bandwidth control", "https://docs.kernel.org/scheduler/sched-bwc.html"]]
---

The **scheduler** is the part of the operating system that decides which thread may use the processor next, and for how long.

## The most important methods
Imagine a single supermarket checkout.

- **First come, first served (FCFS)**: whoever comes first is served first. It is simple, but if the first customer has a full trolley, everybody with one item waits.
- **Shortest job first (SJF)**: the customer with the fewest items goes first. This gives the shortest average waiting time. But you rarely know in advance how long a job takes, and large jobs may wait forever.
- **Round robin**: everybody is served for a short time, for example 10 milliseconds, and then goes to the end of the queue. Nobody waits long for the first reaction.
- **Priority**: important jobs go first.

## Example
Three jobs arrive at the same time: A needs 10 seconds, B needs 1, C needs 1.

- FCFS: A is finished after 10, B after 11, C after 12. The average is 11 seconds.
- SJF: B is finished after 1, C after 2, A after 12. The average is 5 seconds.

## What Linux does
For many years, Linux used the **Completely Fair Scheduler**. Its rule: the thread that has had the least processor time so far runs next. Newer versions of the kernel use a method called EEVDF. It keeps the idea of fairness and also considers how urgently a thread needs its turn.

## Concurrency and parallelism
- **Concurrency**: several tasks make progress during the same period. One cook looks after three pots.
- **Parallelism**: several tasks run at the same instant. Three cooks work at the same time. This needs several cores.

## When the limit slows you down
A container may use 2 cores. That is not "two cores belong to you", but a budget: 200 ms of computing time in every 100 ms.

1. A request wakes 8 threads that all calculate at once.
2. After 25 ms, they have used up 8 · 25 = 200 ms. The budget is empty.
3. All of them have to stop for **75 ms**, until the next period begins.
4. The average use shows 60%. The 99th percentile shows 75 ms more.

This is **throttling**, and it hides behind a harmless average. You see it here:
```
cat /sys/fs/cgroup/cpu.stat     # nr_throttled and throttled_usec are rising
```
**What helps**: as many worker threads as cores in the budget (many runtimes otherwise count the cores of the **machine**), or a higher limit.

Newer Linux versions (from 6.6) use a further development called EEVDF. Like its predecessor, it divides the time fairly, but also considers who needs an answer **soon**. For interviews, the idea is enough: whoever has received the least gets the next turn.

## Interview questions
**Which method suits an interactive system?** Round robin, usually with priorities. A person at a screen wants a quick reaction. FCFS could make them wait for a long calculation. SJF has good average times, but it needs knowledge about the future.

**What is starvation, and how does aging help?** A job starves if others are always preferred, so it never runs. This can happen with priorities and with SJF. **Aging** means that the priority of a job slowly rises while it waits. At some point it is high enough, and the job runs.

**Why is it important whether work is CPU-bound or I/O-bound?** CPU-bound work calculates all the time. More threads than cores bring nothing. I/O-bound work mostly waits for a disk or network. Here you can have many more threads than cores, or one event loop.

**Why do more cores not always help?** Some parts of the work must happen one after the other. If 10% of the work cannot be divided, even a thousand cores make it at most 10 times faster. This is **Amdahl's law**. Threads that wait for the same lock also get no benefit from new cores.

**Why are a few requests much slower than the rest?** They often waited in a queue and did not do more work. This is called **tail latency**. It is measured as p99: 99% of the requests were faster than this value.
