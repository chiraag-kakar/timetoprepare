## The problem

Many workers take jobs out of a common queue. If a worker crashes in the middle of a job, the job must not be lost. So a worker does not own a job, it only **borrows** it for a limited time.

Write the class `JobQueue(timeout)`. The time never goes backwards.

- `push(id, priority, readyAt)` adds a job that may begin at the time readyAt.
- `pop(now)` lends the ready job with the **highest priority**. If several have the same priority, take the one that has been ready longest, and then the one with the smaller id. It returns the id, or -1 if no job is ready. A job that has been lent is hidden. If it is not confirmed, it is ready again at the time now + timeout.
- `done(id, now)` confirms a job. It is removed, and the function returns true, but only if the job is lent at the moment and its time is not over. Otherwise it returns false.

## Examples

### Example 1

[[example 1]]

Job 2 has the higher priority. It is confirmed in time. Then job 1 is lent. At the time 5 it is still hidden, so there is nothing.

### Example 2

[[example 2]]

Job 7 is lent at 0 and hidden until 10. At 10 it is lent again, until 20. The confirmations at 20 and 21 are too late.

## Limits

- each id is pushed once
- timeout ≥ 1
- up to 10000 calls

[[try-first]]

## Understand it first

Think of a library. A book that has been lent is not on the shelf. If it is not returned in time, the library considers it available again, and somebody else may have it. The interesting question is how you quickly find the best job that is ready **now**, because jobs become ready by themselves as time passes.

## The limit that decides

Each id comes once, but a job can be given out several times.

## Start simple: brute force

[[cost O(n) per pop | O(n)]]

With each pop, go through all jobs and choose the best one that is ready: O(n).

## The best way: the key idea

[[cost O(log n) | O(n)]]

Use **two heaps**, because there are two different orders. The heap `waiting` is sorted by time: whose turn is next? It contains new jobs and lent jobs. The heap `ready` is sorted by priority: who is the most important? Before each pop, move all jobs whose time has come from the first heap to the second one. A map contains the truth about each job, so that you can recognise old entries in the heap.

## The solution, step by step

1. push: write the job into the map and put it into `waiting`.
1. pop: while the first job in waiting has at <= now, take it out. If it was confirmed or has a different time in the map, ignore it. Otherwise put it into `ready`.
1. If ready is empty, return -1. Otherwise take the best job, mark it as lent, set its time to now + timeout, and put it into waiting again.
1. done: if the job does not exist, is not lent, or now >= its time, return false. Otherwise delete it from the map and return true.

## The full code

```js
class JobQueue {
  constructor(timeout) {
    this.timeout = timeout;
    this.jobs = new Map(); // id -> { id, priority, at, lent }
    this.waiting = new Heap((a, b) => a.at - b.at || a.id - b.id);
    this.ready = new Heap((a, b) => b.priority - a.priority || a.at - b.at || a.id - b.id);
  }
  push(id, priority, readyAt) {
    this.jobs.set(id, { id, priority, at: readyAt, lent: false });
    this.waiting.push({ id, at: readyAt });
  }
  pop(now) {
    while (this.waiting.size && this.waiting.peek().at <= now) {
      const { id, at } = this.waiting.pop(), job = this.jobs.get(id);
      if (!job || job.at !== at) continue; // confirmed in the meantime
      job.lent = false;
      this.ready.push({ id, priority: job.priority, at });
    }
    if (!this.ready.size) return -1;
    const { id } = this.ready.pop(), job = this.jobs.get(id);
    job.lent = true;
    job.at = now + this.timeout;
    this.waiting.push({ id, at: job.at });
    return id;
  }
  done(id, now) {
    const job = this.jobs.get(id);
    if (!job || !job.lent || now >= job.at) return false;
    return this.jobs.delete(id);
  }
}
```

```py
import heapq

class JobQueue:
    def __init__(self, timeout):
        self.timeout = timeout
        self.jobs = {}                      # id -> [priority, at, lent]
        self.waiting = []                   # (at, id)
        self.ready = []                     # (-priority, at, id)

    def push(self, id, priority, readyAt):
        self.jobs[id] = [priority, readyAt, False]
        heapq.heappush(self.waiting, (readyAt, id))

    def pop(self, now):
        while self.waiting and self.waiting[0][0] <= now:
            at, id = heapq.heappop(self.waiting)
            job = self.jobs.get(id)
            if job is None or job[1] != at:      # confirmed in the meantime
                continue
            job[2] = False
            heapq.heappush(self.ready, (-job[0], at, id))
        if not self.ready:
            return -1
        id = heapq.heappop(self.ready)[2]
        job = self.jobs[id]
        job[1], job[2] = now + self.timeout, True
        heapq.heappush(self.waiting, (job[1], id))
        return id

    def done(self, id, now):
        job = self.jobs.get(id)
        if job is None or not job[2] or now >= job[1]:
            return False
        del self.jobs[id]
        return True
```

```cpp
class JobQueue {
    struct Job { int priority, at; bool lent; };
    int timeout;
    unordered_map<int, Job> jobs;
    using Wait = pair<int, int>;                 // at, id
    using Ready = tuple<int, int, int>;          // -priority, at, id
    priority_queue<Wait, vector<Wait>, greater<>> waiting;
    priority_queue<Ready, vector<Ready>, greater<>> ready;

public:
    JobQueue(int timeout) : timeout(timeout) {}

    void push(int id, int priority, int readyAt) {
        jobs[id] = {priority, readyAt, false};
        waiting.push({readyAt, id});
    }
    int pop(int now) {
        while (!waiting.empty() && waiting.top().first <= now) {
            auto [at, id] = waiting.top();
            waiting.pop();
            auto it = jobs.find(id);
            if (it == jobs.end() || it->second.at != at) continue;   // confirmed meanwhile
            it->second.lent = false;
            ready.push({-it->second.priority, at, id});
        }
        if (ready.empty()) return -1;
        int id = get<2>(ready.top());
        ready.pop();
        Job& job = jobs[id];
        job.lent = true;
        job.at = now + timeout;
        waiting.push({job.at, id});
        return id;
    }
    bool done(int id, int now) {
        auto it = jobs.find(id);
        if (it == jobs.end() || !it->second.lent || now >= it->second.at) return false;
        jobs.erase(it);
        return true;
    }
};
```

## Walk through an example

Take timeout 10 and one job, 7.
1. pop(0): 7 moves from waiting to ready and is lent until 10. It is in waiting with the time 10.
1. pop(9): the time 10 has not come. Return -1.
1. pop(10): 7 is ready again and is lent until 20.
1. done(7, 20): 20 is not before 20, so false.

## Why it works, and what it costs

Each lending puts one entry into each heap: O(log n) for each operation. The map and the heaps need O(n) memory.

## What stays true at every step

Each job is in exactly one state: waiting, ready, lent or done. When a lease ends, the job goes through the heap `waiting` a second time, with its new time. An entry whose time no longer fits the job is old and is skipped. So nothing ever has to be searched for or removed in the middle of a heap.

## Common mistakes

- Accepting a late confirmation. Another worker may already be working on the job.
- Forgetting that a job can be done twice: the first worker may have finished, only its confirmation came too late. So jobs must be **idempotent**, which means that doing them twice does no harm.
- Not checking old entries in the heap against the map.

## An input that breaks a tempting shortcut

Timeout 10. Worker A gets job 1 at time 0 and becomes slow. At time 12, worker B gets job 1. At 13, A reports `done(1, 13)`. By the rules here, this counts, because only the number of the job is checked, although B is still working. In a real queue, this is an error: each **lease** needs its own number, and only the newest one may confirm. Amazon SQS calls it the receipt handle. Mention it, it is the best follow-up question for this problem.

## What the interviewer asks next

- **A worker was only slow and reports too late?** Check the number of the loan, and refuse the old one.
- **A job fails every time?** After some attempts, move it to a separate list.

## Remember this

Lend, do not give away. One heap for "when", one heap for "how important".
