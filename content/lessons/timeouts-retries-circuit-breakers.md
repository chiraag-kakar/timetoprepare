---
tags: ["timeout", "back-off", "jitter", "bulkhead", "circuit breaker"]
sources: [["Google SRE book: addressing cascading failures", "https://sre.google/sre-book/addressing-cascading-failures/", "2016"]]
---

Sooner or later, every program fails, and so does every service you depend on. This page shows how to keep one failure from becoming many.

## Separate programs from each other
- A **process** has its own memory.
- A **container** (such as Docker) adds its own view of files, users and network, called **namespaces**, and limits for processor and memory, called **cgroups**. All containers share the kernel of the host.
- A **virtual machine** has its own kernel. It is heavier, but better separated.

Set limits for each part. Without a limit, one program with a memory leak can take all the memory. Linux then ends a process to save itself, and this may be the wrong one.

## Four tools against failures of others
**1. Timeout.** Never wait forever. Set a limit for every call over the network, a little above the normal slowest time.

**2. Retry with back-off and jitter.** Many failures are short. Try again, but wait longer each time: 1, 2, 4 seconds. Add a random part. And limit the number of attempts.

**3. Circuit breaker.** If a service fails again and again, stop asking for a while and answer with an error at once. Later, send a single test request. This saves your threads and gives the other service time to recover.

**4. Graceful degradation.** Offer less in place of nothing. If the recommendations do not work, show the bestsellers. The shop still sells.

## Example: how one slow service takes down everything
Your shop calls a recommendation service, which suddenly needs 30 seconds and not 50 milliseconds. Your server has 200 threads. After a few seconds, all 200 are waiting for recommendations. Now nobody can pay either, although the payment works perfectly. With a timeout of 200 milliseconds and a circuit breaker, customers would only miss the recommendations.

A separate, limited pool of threads for each service you call also helps. This is called a **bulkhead**, after the walls in a ship that keep water in one part.

## Worked example: time limits that fit together
A page may take 2 seconds. It calls orders, and orders calls payments.

| Level | Time limit | Attempts | Worst case |
|---|---|---|---|
| Browser to page | 2,000 ms | 1 | |
| Page to orders | 800 ms | 2 | 1,600 ms |
| Orders to payments | 350 ms | 2 | 700 ms |

Each level must finish **before** the level above gives up. If payments had 3 seconds, orders would continue to work long after nobody is waiting any more. Better still: pass on the **remaining time** with the request, so that each service can stop at the right moment.

**How long should a time limit be?** Take the 99.9th percentile in normal times, not the average. If it is 200 ms, choose about 300 ms. Then one in a thousand requests is cut off for no reason, and this is what the single repetition is for.

## Interview questions
**A service you depend on becomes slow. How do you stop it from taking you down?** A short timeout, a limited pool of connections for this service, a circuit breaker, and a simple replacement answer. Then watch the numbers and inform the team.

**Why do retries need exponential back-off with jitter?** If a thousand clients fail at the same moment and all try again after exactly one second, the next wave hits the service together. Growing pauses reduce the load, and the random part spreads the requests over time.

**Container or virtual machine?** Containers start in under a second and need little memory. They are good for your own programs. Virtual machines are better if you run code from strangers, because they do not share a kernel.

**A service is slow. Where do you look first?** Ask what is full: processor, memory, disk, network, or a lock or connection pool. Then ask what has changed: a new version, more users, or more data.
