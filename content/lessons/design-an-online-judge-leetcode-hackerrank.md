---
tags: ["sandbox", "queue", "isolation", "resource limit"]
sources: [["isolate: a sandbox for programs", "https://github.com/ioi/isolate"], ["gVisor: a sandbox for containers", "https://gvisor.dev/docs/"]]
---

**The question.** Design a site like LeetCode: people submit code in several languages and get a verdict against hidden tests in a few seconds. 1 million submissions a day, and contests where 50,000 people submit within minutes.

## What we need
- Accept code, translate it and run it against the tests.
- Verdict: accepted, wrong answer, too slow, too much memory, crash.
- A ranking for contests.
- **Safety**: we run code from strangers. It could do anything.

## The numbers
- 1 million a day = 12 per second.
- Contest: 50,000 people · 3 attempts in 10 minutes = **250 per second**.
- 5 seconds of computing time each: 250 · 5 = **1,250 processor cores** at peak, but only 60 on a normal day.

## The design

```diagram
u (0,0) User
a (1,0) Entry
q (2,0) Queue
r (2,1) Runners
t (3,1) Tests
v (1,1) Results
b (0,1) Ranking
u -> a
a -> q
q -> r
r -> t
r -> v
v -> b
v -> u
```

1. The submission is stored with the state "waiting" and put into a queue. The person immediately gets a number.
2. A **runner** takes the job. It has the tests for this problem in its local memory.
3. It starts a fresh, closed **sandbox**, translates the code and runs it test by test. It stops at the first mistake.
4. **The runner outside** the sandbox compares the output with the right answer. The code never sees the right answers.
5. The verdict is stored, and the sandbox is destroyed.
6. The browser is informed through an open connection.
7. In a contest, the ranking in Redis is updated.


## The interface and the data

### The interface

```wrap
POST /submissions {problem, language, code} → id
GET /submissions/{id}
stream /submissions/{id}/events
GET /contests/{id}/ranking?page
```

### Data tables

```wrap
submission(id, user_id, problem_id, lang, code_ref, status, time_ms, memory_kb, created_at)
problem(id, limits, tests_version)
contest_score(contest_id, user_id, points, penalty)
```

## Going deeper
**The sandbox in several layers.** No network. A file system that can only be read. A user without rights. Only a few permitted system calls (**seccomp**). Limits for time, memory, processes and output. A normal container shares the core of the operating system with the host, so a gap there would be dangerous. Better are very small virtual machines (Firecracker) or an additional layer such as gVisor.

**Typical attacks**: an endless loop (time limit), a program that keeps starting itself (limit for processes), a gigabyte of output (limit for output).

## When something fails
- **A runner crashes**: the job returns to the queue after a time. Running it twice does no harm, because the result is the same.
- **A test was wrong**: tests have version numbers. Run all affected submissions again.

## Interview questions
**How do you stop a submission from reading the tests or the network?** The input arrives only through the standard input, one test after the other. The expected answers are never inside the sandbox. There is no network interface in it. And you never show the input of hidden tests, only "wrong answer at test 17", because otherwise people could collect them.

**How are time limits fair on different machines?** Measure **processor time** and not the time on the clock, because otherwise a busy neighbour costs you the verdict. All judging machines are the same type. Each run has its own core. Slower languages get more time, for example Python three times as much. If somebody is just above the limit, run it again.

**The contest begins. How do you scale from 10 to 100 times the load?** The time is known, so start machines 15 minutes earlier. Prepare warm sandboxes. Contests get their own queue, so that normal submissions do not disturb them. During the contest, run only a few important tests, and all of them afterwards. If it is still too much, show honestly "waiting time 40 seconds".

**How do you find copied solutions?** Comparing the text is not enough, because people rename variables. Break the code down into its elements, replace all names by a placeholder, and compare short sequences of these (**fingerprinting**, as in the MOSS tool). A person decides in the end, because with easy problems honest solutions also look alike.

## What is expected at each level

**Mid.** Uses a queue and separate runners, and says why code never runs in the web server.

**Senior.** Explains the layers of isolation, fair timing and scaling before a known peak.

**Architect.** Weighs container against micro-VM by risk and cost, plans abuse, cheating and a multi-region contest.
