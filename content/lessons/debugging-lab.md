---
sources: [["Google SRE book: effective troubleshooting", "https://sre.google/sre-book/effective-troubleshooting/", "2016"]]
---

## The method
1. **What exactly?** Which numbers, since when, for whom?
2. **What changed?** Release, configuration, traffic, data, a certificate, a provider.
3. **Reduce the damage first**: go back, switch off, limit. Look for the cause afterwards.
4. **One assumption, one check that can disprove it.** Then the next one.
5. Write down what you do and when.

## Case 1: everything slow, the processor at 10%
**Seen**: p99 from 200 ms to 30 s. Processor and memory calm. The database is also bored.

If nobody is working and everybody is waiting, people are standing in front of a **door**. Threads: 200 of 200 in `getConnection()`. The pool has 20 connections, all in use.

**By whom?** One request calls a slow partner **while** it holds a connection. 20 such requests, and nobody else gets one.

**Now**: a time limit of 1 s for the partner. **Permanently**: never make a network call while holding a connection or a transaction.

## Case 2: slow every 60 seconds
**Seen**: every minute for 2 seconds, all copies at the same time.

Regular means: something with a clock. A cache with a lifetime of 60 seconds expires everywhere at once, and all of them ask the database. **Check**: the hit rate has gaps at the same moments. **Repair**: a random part in the lifetime, and only one loads again.

## Case 3: memory grows until the restart
**Seen**: every 7 hours exit code 137.

Two heap snapshots with 1,000 requests in between. The largest growth: 1,000 objects `Session`, held by a `Map` in the measuring library. Its key contains the number of the request, so each one is new. **Repair**: the pattern `/orders/:id` as the key and not the complete address. The same error also makes metrics systems expensive (cardinality).

## Case 4: only one customer is slow
**Seen**: 99.9% good, customer 812 waits 12 seconds.

A trace shows 4,300 database calls in one request. The list loads the owner for each project (**N+1**). Most have 5 projects, 812 has 4,300. **Repair**: one query with `WHERE id = ANY(...)`, and pages. **Lesson**: test data must contain a very large customer.

## Case 5: after the release, 1% errors, only sometimes
**Seen**: "column does not exist", only for some minutes after a release.

During a rolling release, old and new versions run at the same time. The new one had already renamed the column. The old one still asks for the old name. **Repair**: expand first, then switch, then remove, in [separate releases](/lessons/ci-cd-docker-and-kubernetes).

## The tools, by question

| Question | Tool |
|---|---|
| What is waiting? | thread dump, `pg_stat_activity` |
| Where does the time go within one request? | trace |
| What is the processor doing? | flame graph |
| Who holds the memory? | two heap snapshots |
| What does the program say to the system? | `strace`, `ss -s` |

**Read a flame graph**: width is time, height is only the depth of the calls. Look for a **wide plateau** at the top.

## Interview questions
**You have no idea. What do you say?** The method aloud: "I first compare affected and unaffected requests." The interviewer wants to see how you narrow it down and not whether you guess.

**When do you wake somebody else up?** When customers are affected and you have made no progress after 15 minutes. Nobody is annoyed about a call that was too early.

**You found the cause. Are you finished?** No. Why was it possible, why did we not notice it ourselves, and what else has the same error? One measure for each, with a name and a date.

**The restart helps. Is that all right?** As first aid, yes. But first save the evidence: thread dump, heap, logs. After the restart, it is gone.
