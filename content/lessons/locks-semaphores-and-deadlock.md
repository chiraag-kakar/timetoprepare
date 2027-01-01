---
tags: ["mutex", "semaphore", "monitor", "deadlock", "livelock"]
sources: [["Linux kernel: lock dependencies and deadlocks", "https://docs.kernel.org/locking/lockdep-design.html"], ["Python: locks and conditions", "https://docs.python.org/3/library/threading.html"]]
---

If several threads change the same data at the same time, the data can become wrong. **Locks** make sure that only one of them, or a limited number, enters the critical part of the code.

## The tools
- **Mutex**: like the key to a toilet in a café. Only one person can have it. Everybody else waits until it is given back. Only the one who took it may return it.
- **Semaphore**: like a car park with 10 places and a counter at the entrance. Up to 10 may enter, the next one waits.
- **Spinlock**: the thread asks "is it free?" again and again without going to sleep. This is good only for extremely short waits.
- **Condition variable**: a thread sleeps until another one wakes it up, because something has changed, for example "there is new work".

## Deadlock
Two people meet on a narrow bridge. Neither of them can continue, and neither goes back. In a program: thread 1 holds lock A and waits for B. Thread 2 holds lock B and waits for A. Both wait forever.

A deadlock needs **four conditions at the same time**:

1. **Mutual exclusion**: only one thread can hold the lock.
2. **Hold and wait**: a thread holds one lock while it waits for another.
3. **No preemption**: nobody can take the lock away from it.
4. **Circular wait**: the waiting threads form a circle.

If you prevent only one of them, no deadlock is possible. The easiest one is the circle: **everybody takes the locks in the same order**, for example always A before B.

## Example: a transfer between two accounts
Transfer 1 goes from account 5 to account 9, and transfer 2 goes from 9 to 5. If each one first locks its source account, they can block each other. The solution: always lock the account with the smaller number first. Then both begin with 5, and one simply waits for the other.

## Find a deadlock in a real program
```
"worker-1" waiting to lock <0x9> (account 9), locked <0x5> (account 5)
"worker-2" waiting to lock <0x5> (account 5), locked <0x9> (account 9)
Found 1 deadlock.
```
This is what a thread dump of Java shows (`jstack <pid>`). In PostgreSQL, the log contains `deadlock detected` after one second, and one of the two transactions gets the error `40P01`. Your program must recognise this code and **repeat the whole transaction**, not only the last statement.

**What a lock costs.** Without competition, about 20 ns. If a thread has to sleep and be woken up: some microseconds, so a hundred times more. If 8 threads spend 20% of their time in the same lock, the lock alone limits them to 5 times the speed of one thread, however many cores you buy.

## Interview questions
**What is the difference between a mutex and a semaphore?** A mutex lets in exactly one thread, and it belongs to the thread that locked it. A semaphore is a counter that lets in up to N threads, and any thread may release it. So a semaphore can also be used as a signal between threads.

**How do you handle deadlocks?** There are three ways. **Prevent** them with a fixed order of locks. **Avoid** them by checking before you give a lock. Or **detect** them and stop one side. Databases do the last one: they find the circle, cancel one transaction, and this one is tried again. A time limit when waiting for a lock is a simple form of detection.

**Solve the producer-consumer problem.** Producers put work into a queue with limited space, and consumers take it out. Use one mutex that protects the queue, and two condition variables: "not full" and "not empty". A producer waits while the queue is full, puts something in, and signals "not empty". A consumer waits while the queue is empty, takes something out, and signals "not full". Important: check the condition in a **while** loop and not with `if`, because it may have changed again by the time the thread wakes up.

**What should you never do while you hold a lock?** Anything slow, such as a call over the network. All others have to wait during this time.
