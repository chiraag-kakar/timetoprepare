---
tags: ["min-heap", "lazy deletion", "worker pool"]
sources: [["Python: event scheduler", "https://docs.python.org/3/library/sched.html"], ["Python: priority queue", "https://docs.python.org/3/library/heapq.html"]]
---

**The question.** Design a scheduler that runs tasks at a given time or repeatedly, for example "in 10 minutes" or "every hour".

## Requirements
- `at(time, job)`, optionally with repetition.
- `cancel(id)`.
- A slow or faulty task must not stop the others.
- Do not constantly look, but sleep until something is due.

## The classes
- **Task**: id, time, job, repetition.
- **Heap**: always knows the earliest task.
- **Scheduler**: `at`, `cancel` and `runDue(now)`.
- **Workers**: a few threads that do the actual work.

```classes
S (1,0) Scheduler
H (2,0) Heap
T (1,1) Task
W (0,1) Workers
J (2,1) Job
S has H
H has T
T has J
S uses W
```

## How we get there
**Look at everything every second**: with a million tasks, that is a million looks for perhaps one due task.

**A heap**: the earliest task is always at the top. You only look there. If it is due in 40 seconds, sleep for 40 seconds. Adding and removing takes O(log n): about 20 steps with a million.

## The complete code
[[class-design]]

## Walk through an example
Tasks: A at 10, B at 5 every 5, C at 12.

- `runDue(5)`: B is at the top and due. Run it, put it back with 10. Next: A at 10: not yet.
- `cancel(A)`: A is only noted as cancelled.
- `runDue(10)`: A is at the top, but cancelled: throw it away. B at 10: run, back with 15.
- `runDue(12)`: C.

## What typically breaks, and a test for it
A task throws an error, and the worker thread ends because of it. After 8 such tasks, all 8 workers are gone, and nothing runs any more, without any message. Catch everything around each task. The second one: a task every hour that is planned "from now" and takes 5 minutes moves by 5 minutes each time. After 12 runs, it is an hour late. Always calculate from the **planned** time. If several runs were missed (the computer was asleep), carry out one and not twelve at once.

## Interview questions
**Why not remove a cancelled task immediately?** Finding something in the middle of a heap takes O(n). Marking costs one step, and it disappears when it comes to the top.

**Every hour: do you count from the planned time or from now?** From the **planned** time. If the task starts 2 seconds late each time and you count from "now", after a day it is almost a minute late. This is called drift.

**The scheduler is sleeping for 40 seconds, and a task for in 5 seconds is added.** It must be woken up. So do not use `sleep`, but wait on a **condition variable** with a time limit. `at` wakes it, and it calculates again how long it may sleep.

**The last run is not finished when the next one is due.** There are three possibilities: skip it, wait, or let both run. Skipping is usually best. The most important thing is that you decide and say it.

**A task throws an error.** Catch it in the worker, log it and carry on. With a repeating task: also enter the next time, otherwise it is quietly never run again.

**A million very short timers, such as for network connections?** A **timing wheel**: a ring with, for example, 60 fields for the seconds. Adding means calculating the field and appending: O(1).

## The same question at large scale
A service for an entire company with 100 million jobs a day.

```diagram
u (0,1) Teams
a (1,1) Entry
d (2,1) Jobs
s (2,0) Planners
q (3,0) Queue
w (3,1) Workers
h (3,2) History
u -> a
a -> d
s -> d
s -> q
q -> w
w -> h
w -> d
```

Planners each look after a part of the jobs, and put due ones into a queue. A unique key made of job and planned time prevents a double start. The detailed answer is on the page "Design a distributed job scheduler".
