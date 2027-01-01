---
sources: [["Kubernetes: pod lifecycle and termination", "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination"]]
---

A server is stopped more often than it crashes: with each release, when scaling down, when a machine is replaced. With 20 releases a day and 30 copies, that is 600 times a day.

## Why errors appear
In Kubernetes, two things happen **at the same time** when a pod ends: the program gets the signal SIGTERM, and the pod is removed from the lists of the load balancers. The second takes some seconds until everybody knows it. If the program stops immediately, it still receives requests at a closed door: error 502.

## The right order

| Second | Step |
|---|---|
| 0 | SIGTERM arrives. `/ready` answers 503 from now on. **Continue to serve.** |
| 0 to 10 | Wait until the load balancers have noticed |
| 10 | Accept no new connections. Close idle ones |
| 10 to 40 | Finish running requests, with a limit |
| 40 | Give jobs back to the queue, store positions |
| 42 | Close the pools to the database, send the last logs |
| 45 | End with code 0 |

```
process.on('SIGTERM', async () => {
  ready = false;                       // /ready -> 503
  await sleep(10_000);
  server.close();                      // no new connections
  server.closeIdleConnections();
  await Promise.race([allRequestsDone(), sleep(30_000)]);
  await worker.stop();                 // returns unfinished jobs
  await db.end();
  process.exit(0);
});
```
`terminationGracePeriodSeconds` must be **longer** than all of this, so for example 60. After this time, the system ends the program hard (SIGKILL), and nobody can react to that.

## Two traps
**The signal never arrives.** With `CMD npm start`, a shell or npm is process number 1 and does not pass the signal on. Start directly: `CMD ["node", "server.js"]`, or use a small init program such as tini.

**Connections that never end.** WebSockets and long streams do not finish by themselves. Send the client "please connect again", spread over 20 seconds with a random part. Otherwise 50,000 clients all knock on the next server in the same second.

## Jobs that take longer than the shutdown
An export takes 10 minutes, but you have 45 seconds. Do not extend the time. Make the job **interruptible**: after every 1,000 rows it stores its position. When stopping, it gives itself back, and the next worker continues at row 47,000. If each portion may be done twice without harm, even a hard crash is no problem.

This is the actual lesson: a good shutdown is **convenience**. Correctness must also hold if somebody pulls the plug.

## Interview questions
**What is the difference between liveness and readiness here?** Readiness becomes "no": no new requests, please. Liveness stays "yes": otherwise Kubernetes would kill the pod in the middle of tidying up.

**How do you test it?** Constant load, then start a release. The number of errors must be 0. Put this into the pipeline, because the next change of a library can break it.

**Why not simply let the clients repeat?** Good clients do that. But a POST without an idempotency key must not be repeated, and people in the browser see the error.

**What about the start?** The reverse: report "ready" only when the pools are connected and the most important caches are warm. Otherwise the first users after each release are slow.
