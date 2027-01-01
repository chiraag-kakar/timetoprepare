---
tags: ["DAG", "runner", "cache", "artifact", "canary"]
sources: [["Amazon Builders' Library: automating safe, hands-off deployments", "https://builder.aws.com/content/3ErTKQOTKc5NIw031UePBPxTQ6I/automating-safe-hands-off-deployments"], ["GitHub Actions: secure use", "https://docs.github.com/en/actions/reference/security/secure-use"]]
---

**The question.** Design a system like GitHub Actions for 10,000 engineers: 100,000 pipelines a day, jobs that depend on each other, logs live in the browser, and safe deployments that return automatically if something is wrong.

## What it does
Somebody uploads code. Automatically: translate, test, package, deploy. A **pipeline** consists of several **jobs**. "Test" has to wait for "translate", but three kinds of tests may run at the same time.

## The numbers
- 100,000 pipelines · 10 jobs = 1 million jobs a day.
- 5 minutes each = 5 million minutes. Spread over 24 hours, that is **3,500 at the same time** on average.
- But people work during the day, so plan for 10,000 at peak.

## The design

```diagram
g (0,0) Git
o (1,0) Planner
q (2,0) Queues
r (2,1) Runners
c (3,1) Cache
l (1,1) Logs
d (1,2) Deploy
g -> o
o -> q
q -> r
r -> c
r -> l
l -> o
r -> d
```

1. Git reports: "new code". The **planner** reads the description of the pipeline and creates the jobs with their dependencies.
2. Jobs without open dependencies go into the queue.
3. A **runner** takes one, starts a fresh small virtual machine and carries out the steps.
4. The output goes live to the browser and later into storage.
5. When finished, the planner checks which jobs are now free.
6. At the end, the **deployment** brings the package out in stages.

If a runner falls silent, its loan expires, and the job starts again elsewhere.


## The interface and the data

### The interface

```wrap
POST /pipelines {commit}
GET /pipelines/{id}
stream /jobs/{id}/logs?from
POST /deployments {artifact, env}
POST /deployments/{id}/rollback
```

### Data tables

```wrap
pipeline(id, repo, commit, state)
job(id, pipeline_id, needs[], state, runner, lease_until, attempt)
artifact(digest PK, repo, commit, signature)
deployment(id, env, digest, step, state)
```

## A failure, step by step
The shared cache for packages is written by every job.

1. Somebody opens a request from outside. Its test script writes a changed `left-pad` into the cache.
2. The build of the main branch reads the cache and builds it in.
3. The result is signed, because it comes from your own system, and goes to production.

Nobody has stolen a password. The error was that foreign and trusted code shared a **writable** place. So: jobs from outside may read the cache but only write into their own one. The key of an entry is the hash of all its inputs. And jobs with secrets never run on the same machine directly after foreign ones, but always on a fresh one.

## Interview questions
**How do you run code you do not trust, next to secrets?** Each job gets a new virtual machine that is destroyed afterwards, so nothing remains for the next one. Code from strangers (for example from a fork) gets **no** secrets at all. Trusted jobs do not get permanent passwords, but a proof of identity: "I am the job for project X, main branch". With this they fetch a token that is valid for only a few minutes and only for this one task. In logs, known secrets are replaced by asterisks.

**The queue is 40 minutes long on Monday morning.** Immediate: cancel runs whose code has already been replaced by newer code. This is often 20 to 30%. Then take turns between teams, so that one with 500 jobs does not block everybody. Give a fast lane to repairs for production. Start machines at 8:45, because the pattern is the same every week. In the long run, make the pipelines themselves faster.

**How do you make builds quicker without making them wrong?** With a cache whose key is a hash of **everything** that has an influence: source code, tool versions, settings. Same hash, same result, so skip it. If something is missing from the key, for example the version of the compiler, you get wrong results that are very hard to find. In addition: run only the tests affected by the change, and spread tests over several machines so that each takes the same time.

**A roll-out goes wrong at 3 a.m. Who notices, and what happens?** The system itself. It deploys to 1% first and compares errors and response times with the old version for ten minutes. If they are clearly worse, it goes back automatically, and only then does it inform a person. So the old version must still be running, and database changes must be compatible with it. A rule: no risky deployments at night in the first place, unless this automatic return works.

**How do you deal with tests that sometimes fail for no reason?** They destroy trust, because people get used to clicking "again". Recognise them automatically (same code, different result), repeat them once, put them on a list with an owner, and count them. Do not hide them.

**How do you protect yourself against poisoned packages?** Fix the versions of all external packages by hash, use your own copy of the package server, sign your own results, and refuse unsigned ones in production.

## What is expected at each level

**Mid.** Has a graph of jobs, a queue, runners and logs.

**Senior.** Explains leases, isolation, secrets by identity, content caching and canaries.

**Architect.** Measures lead time and cost for the whole company, sets paved roads, and secures the supply chain.
