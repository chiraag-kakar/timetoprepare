---
title: "System design, staff"
level: "Staff"
summary: "An existing system must change while it runs. There is no perfect answer."
grading: [["Problem", "questioned the goal before solving it"], ["Priorities", "few steps, in an order with reasons"], ["Risk", "a way back at each step"], ["Depth", "the data, and not only the boxes"], ["People", "took resistance seriously"], ["Measure", "knew how success would be seen"]]
---


## 8 min: The task

**Interviewer:** “Our shop is one program with one database, 80 developers, a release every two weeks. Everybody is unhappy. The board wants microservices. What do you do?”

Answer questions honestly: 3,000 orders an hour. Releases are late because tests take 6 hours. Two incidents a month come from the stock module.

## 10 min: Find the real problem

Expected: measures before architecture. Which pain is it? Wait for the candidate to question the goal.

## 15 min: The plan

“Draw the first six months. Which part comes out first, and why this one?”

## 10 min: The hard part

“The stock table is read by 14 modules. How do you separate it without stopping the shop?”

## 10 min: People

“The team of the stock module is against it. And after three months the board asks for results. What do you show?”

## 7 min: End

“In which case would you stop the project?”

## Notes for the interviewer

- Separated “releases are slow” from “one program”. Faster tests and modules inside may already help.
- One first part with a clear gain, not a plan for 40 services.
- Strangler pattern, double writing or change data capture, comparison of both results, and a way back at each step.
- Ownership: who is called at night?
- Measures for the board: time from change to release, incidents.
- Named a point at which to stop.

Compare with [Break up a monolith](/lessons/break-up-a-monolith-without-stopping) and [Service boundaries](/lessons/service-boundaries).
