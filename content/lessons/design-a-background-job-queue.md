---
tags: ["worker", "visibility timeout", "dead letter queue"]
sources: [["Amazon Builders' Library: avoiding insurmountable queue backlogs", "https://builder.aws.com/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs"], ["Azure Architecture Center: competing consumers", "https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers"]]
---

**The question.** Design a system for background jobs, with retries, priorities and delayed jobs. Examples: send an email, create an invoice, resize a picture.

## Why you need it
A user clicks "Order". Creating the invoice takes 5 seconds, the email 2. If they had to wait for it, many would leave. So we write the tasks down, answer immediately, and workers do them afterwards.

## What we need
- Create a job, also for later ("in 24 hours").
- Priorities: login codes before advertising.
- Retry failed jobs.
- No accepted job is lost, even if a worker crashes.

## The numbers
10 million jobs a day = 115 per second on average, 1,000 at peak. If a job takes 2 seconds, you need 1,000 · 2 = **2,000 jobs at the same time** at peak, for example 100 workers with 20 each.

## The design

```diagram
a (0,0) Application
t (1,0) Job table
w (2,0) Workers
x (3,0) Outside
f (2,1) Parked
a -> t
t -> w
w -> t
w -> x
w -> f
```

1. The application writes the job into a table, in the **same transaction** as the order. So there is never an order without its job.
2. A worker looks for the next job that is due and **borrows** it for 60 seconds.
3. It does the work. If it takes longer, it extends the loan.
4. Success: mark it as done. Failure: enter a new time and increase the number of attempts.
5. If the worker crashes, the loan expires, and another one takes the job.

A table in PostgreSQL is enough for thousands of jobs per second. With `FOR UPDATE SKIP LOCKED`, each worker takes a different row without waiting for the others. Only with much more do you need a special system such as SQS or Kafka.


## The interface and the data

### The interface

```wrap
enqueue(type, payload, run_at, unique_key)
lease(queue, n, seconds) → jobs
complete(job, lease_id) and fail(job, lease_id, reason)
```

### Data tables

```wrap
jobs(id, queue, state, run_at, priority, attempts, lease_until, lease_id, payload)
index (queue, state, run_at)
dead_jobs with the last error
```

## Going deeper
**Jobs can run twice.** The worker sends the email and crashes before it marks the job as done. The next one sends it again. This cannot be completely prevented, so jobs must be **safe to repeat**. For example, use the job's number as the key with the payment provider, or check first whether the invoice already exists.

**Retries with growing pauses.** After 10 seconds, 1 minute, 10 minutes, 1 hour, each with a random part. If a mail server has just failed, a thousand workers should not hit it every second.

**Poison jobs.** One job crashes every worker. Count the attempts **before** the work begins, not after, otherwise you never count the crash. After five attempts it goes into the **dead letter queue**, where a person looks at it.

**Priorities.** Separate queues with their own workers. With one queue, a million newsletters would stand in front of a login code.

## When something fails
- **The queue is growing**: look at the **age of the oldest job** and not at the number. 10,000 quick jobs are fine, 10 that have been waiting for an hour are not. Add workers according to this value.
- **The database is the bottleneck**: workers fetch several jobs at once, and completed ones are moved to an archive.

## Common wrong answers
- Deleting the job before it is done.
- No limit for the attempts. One broken job blocks a worker for ever.
- Jobs that do harm when they run twice.

## Interview questions
**How do you build delayed jobs?** With a column "due at" and an index on it. Workers only take jobs whose time has come. This also solves retries.

**How do you avoid the same job being created twice?** With a unique key, for example "invoice-77". The database refuses the second one.

**One customer creates a million jobs. What about the others?** Take turns between customers (**fair queue**), and limit how many jobs of one customer may run at the same time.

**Table, broker or workflow engine?** Table: simplest, same transaction, up to a few thousand per second. Broker (SQS, RabbitMQ): higher throughput, but you need an outbox. Workflow engine (Temporal): for processes with many steps over days, which have to remember their state.

## What is expected at each level

**Mid.** Persistent jobs, workers with a lease, retries with growing delays, and jobs that can run twice safely.

**Senior.** Explains lost workers, unique keys, separate queues, and scaling by age of the oldest job and not by queue length.

**Architect.** Compares a table, a broker and a workflow engine for the company's needs, and sets targets for waiting time per class of work.
