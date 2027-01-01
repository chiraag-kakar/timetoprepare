---
tags: ["container", "orchestration", "rolling", "blue-green", "canary", "feature flag"]
sources: [["Kubernetes: probes", "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"]]
---

How does a change get from your computer to a million people, without anything breaking? The answer: automatically, in small steps, and with a way back.

## CI and CD
- **CI (continuous integration)**: with every change, a server builds the program and runs all the tests.
- **CD (continuous delivery or deployment)**: what has passed can go to production automatically.

Small steps are safer. If something breaks after a change of 20 lines, you find the reason quickly.

## Containers and Kubernetes
A **container** packs a program together with everything it needs: libraries, settings, the right version of the language. So it runs the same everywhere.

**Kubernetes** looks after many containers. You say, "I want 5 copies." If one fails, it starts a new one. The most important words: a **pod** is one copy, a **deployment** manages the copies, a **service** gives them one common address. The **readiness probe** answers, "May I receive requests?" and the **liveness probe** answers, "Do I have to be restarted?"

## Three ways to bring out a new version
- **Rolling**: replace the copies one after the other. Simple and cheap. For some minutes, old and new versions run at the same time.
- **Blue-green**: the new version is set up completely next to the old one. Then you switch over at once. The way back is immediate, but you need double the machines for a while.
- **Canary**: first only 1% of the users get the new version. You watch errors and speed, then 10%, then everybody. Few people are affected if something is wrong.

A **feature flag** separates installing from switching on. The new code is there but switched off. You activate it for some people, and you can switch it off again in a second.

## A canary that gets it wrong
The new version gets 1% of the traffic. Errors before: 0.1%. You wait 5 minutes and compare.

With 100 requests per second, that is 300 requests for the new version. You expect 0.3 errors. You see 0, and publish it to everybody. In fact it makes 0.5% errors: **1.5** expected, and in 22% of the cases you see none.

So first decide how many you need. For a difference between 0.1% and 0.5%, you want about 5,000 requests, so 5% for 17 minutes. And do not compare with yesterday, but with an **equally large, freshly started** group of the old version. Otherwise you measure cold caches.

**What a rollback cannot undo**: the new version has written data in a new format. The old one cannot read it. So the order is always:

1. Release: can read **both** formats, writes the old one.
2. Release: writes the new one.
3. Release, weeks later: the old one goes.

Between 1 and 2 you can always go back. Whoever does both in one release cannot.

## Interview questions
**What is the difference between a container and a virtual machine?** Containers share the kernel of the host. They start in seconds and are small. A virtual machine has its own kernel. It is larger, but better separated.

**Compare rolling, blue-green and canary.** See above. In short: rolling is the standard, blue-green for a quick way back, canary for risky changes with many users.

**How do you go back if the database has already been changed?** By never making a change that prevents going back. The method is called **expand and contract**. Example: a column is to be renamed. 1. Add the new column. 2. The program writes to both. 3. Copy the old data. 4. The program reads from the new one. 5. Some weeks later, delete the old one. After each of the first four steps, the previous version still works.

**Is Kubernetes always the right choice?** No. For a few services, a simple platform is cheaper and easier to understand. Kubernetes is worth it with many services and teams.
