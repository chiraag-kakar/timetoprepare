---
tags: ["event sourcing", "deterministic replay", "activity", "timer", "saga"]
sources: [["Temporal: workflow definition and determinism", "https://docs.temporal.io/workflow-definition"]]
---

**The question.** Design a system like Temporal that runs business processes written as normal code: order, pay, wait 30 days, remind, cancel. 10 million processes are open at the same time, and any machine may die at any time.

## The problem
You would like to write simply:

```js
await charge(order);
await sleep("30 days");
await sendReminder(order);
```

But no program runs for 30 days without a restart. If it crashes, it forgets where it was. And if you begin again, the customer pays twice.

## The numbers
1 million new processes a day · 20 steps · 3 events = 60 million events a day = 700 per second. The 10 million sleeping ones are only rows in a table. They need neither memory nor a thread.

## The basic idea: a diary
The system does not store the variables, but **what has happened**:

1. Process started with order 77.
2. "charge" started.
3. "charge" finished, result: receipt 501.
4. Timer set until 14 June.

After a crash, the function is started again from the beginning on another machine. At `charge`, the system looks into the diary: "This is already done, the result was 501," and returns this **without** charging again. The function runs through in milliseconds up to the place where it was, and continues from there. This is called **replay**.

## The design

```diagram
a (0,0) App
f (1,0) Front
h (2,0) History
d (3,0) Store
m (2,1) Queues
w (1,1) Workers
t (3,1) Timers
a -> f
f -> h
h -> d
h -> m
m -> w
w -> f
t -> h
t -> d
```

1. The app starts a process. The **history service** creates its diary.
2. The next task goes into a queue.
3. A **worker** (the customer's program) fetches it, runs the function up to the next step, and reports: "Please carry out 'charge'."
4. This is entered into the diary, and a worker does the actual work.
5. The result is entered, the function continues.
6. A timer service wakes up processes whose time has come.

The diaries are divided into thousands of parts. Each part belongs to exactly one machine at a time.


## The interface and the data

### The interface

```wrap
start(workflow, id, input)
signal(id, name, data)
query(id, name)
cancel(id)
in code: activity(), sleep(), waitFor(signal)
```

### Data tables

```wrap
execution(id, run_id, state, next_event, shard)
event(run_id, n, kind, data), PK (run_id, n)
timer(shard, fire_at, run_id)
task(queue, id, run_id, kind)
```

## A failure, step by step
A process waits 30 days for the end of a trial period. In the meantime, somebody changes the code: a new email **before** the waiting.

1. After 30 days, a worker plays back the diary: "start, wait 30 days".
2. The new code says: "start, **email**, wait".
3. The diary does not fit. The engine stops the process, because it cannot know what is right.

40,000 processes are stuck. The way out: ask in the code for a version. `if (version('email-first') >= 2) sendEmail()`. Old processes have no such note and go the old way. And before each release, play back the diaries of 1,000 real processes with the new code. This takes seconds and finds exactly this error.

## Interview questions
**How does a function go on after its machine is gone?** Through replay, as described. Any other worker can do it, because everything necessary is in the diary.

**Why must the code be deterministic?** During replay, it has to take **exactly the same way** as the first time. If it asks the clock "before noon?" and gets a different answer this time, it takes a different branch, and the diary no longer fits. So in the function itself: no clock, no random numbers, no network calls. All of this goes through the system, which records the results. The actual work, for example calling the bank, is in separate steps (**activities**), which may do anything.

**You change the code while old processes are still running.** A process from 20 days ago has a diary that fits the old code. If you insert a step in the middle, the replay fails. Solutions: a version query in the code, "if version ≥ 2, then the new step", and old processes remember version 1. Or old processes stay with workers that have the old code until they are finished. Before a release, test the new code against real old diaries.

**How is this different from a queue with workers?** A queue knows **one** task. If a process has six steps with waiting times, conditions and undoing, you have to store the state yourself, set timers and link everything. After a year, you have built a poor version of such a system. For single, independent tasks, a queue is enough and simpler.

**A step was carried out, but the report got lost.** It is repeated. So activities must be safe to repeat, for example with the process id as the key at the bank.

**How do you undo?** After each successful step, note the opposite step. If a later one fails, carry them out in reverse order. This is a **saga**, written as normal `try` and `catch`.

## What is expected at each level

**Mid.** Has states in a database, a queue and retries.

**Senior.** Explains event history, replay, determinism, leases and versions.

**Architect.** Decides which processes deserve it, who runs it, and how it replaces a hundred home-made cron jobs.
