---
tags: ["cron", "lease", "leader election"]
sources: [["Google SRE book: distributed cron", "https://sre.google/sre-book/distributed-periodic-scheduling/"]]
---

**The question.** Design cron for a whole company: millions of schedules, no run lost, none run twice by accident. Example: "every day at 9 a.m. in Mumbai, send the report".

## What we need
- Create a schedule: a rule, a time zone and what is to be done.
- Start it on time, a few seconds late at most.
- Show what ran and what failed.
- Continue to work if a server fails.

## The numbers
10 million schedules, on average once an hour: about 2,800 starts per second. But many choose the full hour or midnight. Then perhaps 1 million are due **in one second**. The peaks are the real problem.

## The design

```diagram
p (0,0) Schedules
s (1,0) Schedulers
q (2,0) Queue
w (3,0) Workers
r (2,1) Runs
s -> p
s -> r
s -> q
q -> w
w -> r
```

1. Each schedule is a row with the column **next run**, and there is an index on it.
2. Several **schedulers** ask every second: "What is due in the next few seconds?" Each is responsible for its own part of the schedules.
3. For each one, in **one** transaction: create the run, and calculate the next time.
4. The run goes into a queue. **Workers** do the actual work.
5. They report "started", "finished" or "failed".

Finding and doing are separate. So a slow job never delays the clock.


## The interface and the data

### The interface

```wrap
PUT /schedules/{id} {cron, time_zone, target, on_missed}
POST /schedules/{id}/run
GET /schedules/{id}/runs
```

### Data tables

```wrap
schedules(id, customer, priority, cron, time_zone, next_run_at, shard, version) index (shard, next_run_at)
runs(schedule_id, planned_at, state, attempt) unique (schedule_id, planned_at)
```

## Going deeper
**Never twice.** Two schedulers might both believe they are responsible. The run therefore has a unique key made of the **schedule and planned time**: "report-7, 9:00 on 3 May". Both try to insert it, and the database lets only one through. No separate lock is needed.

**Midnight.** Load what is due in the next minutes into memory beforehand and start from there. Schedules that allow it are spread over a few minutes, always with the same shift for each schedule, so that they stay regular. Prefer to ask the user: "Around midnight or exactly at midnight?"

**Time zones.** Store the rule and the **time zone** and not only the moment in UTC. "9 a.m. in Berlin" is a different moment in UTC in summer than in winter. On the night of the clock change, 2:30 may not exist, or may exist twice. Decide on a rule and write it down: run at the next valid time, and only once.

**Fair and important at the same time.** 100 workers, each job takes 10 seconds. At 9:00, customer A starts 900 jobs. One second later, customer B starts 10.

- **One queue, first come first served**: B waits until A is nearly through, about 90 seconds.
- **One queue per customer, in turns**: each free worker takes the next job from the next customer. B's jobs get 10 of the next 20 workers that become free, so they start after about 10 seconds. A hardly notices.

Four rules, in this order:

1. **A ceiling per customer**: at most 50 jobs running at once. This also helps B in the first 10 seconds, because 50 workers stay free.
2. **Turns between customers**, with weights if somebody pays for more: three from A, then one from B.
3. **Priority inside one customer**, not across all of them. Otherwise everybody marks everything as urgent.
4. **Ageing**: a job that has waited for 10 minutes moves up one step. Without this, a low priority can wait forever (**starvation**).

Measure the waiting time **per customer and priority**. The average of all jobs looks fine even when one customer is stuck.

## When something fails
- **A scheduler dies**: another one takes over its part after a few seconds.
- **The system was down for two hours**: what happens to the missed runs? Decide for each schedule: make up for one, make up for all, or skip. A report: one. A payment: all. A health check: skip.
- **The job is still running when the next time comes**: skip, wait or run both. Again a setting.

## Common wrong answers
- One scheduler with a loop over all jobs. If it dies, nothing runs.
- No answer to: what about runs that were missed during a break?
- Local time without the change to summer time.

## Interview questions
**No run lost, none twice. Can you really promise this?** You can promise that each run is **created** exactly once, with the unique key. But the work itself can happen twice if a worker crashes just before reporting success. So a job must be safe to repeat, and gets the key of the run to recognise this.

**How do you find due jobs quickly with 10 million?** An index on the next time. The query only touches what is due. Divide into parts by schedule number, so that several schedulers do not get in each other's way.

**One customer creates 100,000 jobs for 9 a.m.** Limit how many of their jobs may run at the same time, and take turns between customers.

**When is a workflow engine better?** If a job consists of many steps, waits for days, or continues depending on results.

## What is expected at each level

**Mid.** A table with the next run time, a loop that finds what is due, and workers behind a queue.

**Senior.** Prevents double starts with a unique key, splits the schedules in shards, handles missed runs and clock changes, and shares the workers fairly between customers.

**Architect.** Separates promise of start time from promise of completion, isolates customers, and explains when a workflow engine is the better tool.
