---
title: "Coding interview, senior"
level: "Senior"
summary: "One problem that grows three times. Design counts as much as the code."
grading: [["Questions", "found the gaps in the task"], ["Structure", "extensions fitted in without a rewrite"], ["Correctness", "limits, time, two threads"], ["Tests", "showed how to test time"], ["Judgement", "knew what is not worth building now"]]
---


## 5 min: The task

**Interviewer:** “Build a rate limiter for one server: at most 100 calls per user and minute. I will make it harder later.”

## 15 min: First version

Wait for questions: fixed or sliding minute? What does the caller get when it is too much? If nobody asks about memory, note it and say nothing.

## 12 min: First extension

**Interviewer:** “Different customers have different limits, and a limit can change while it runs.”

## 13 min: Second extension

**Interviewer:** “There are 10 million users, but only few are active at the same time.” Later: “And now two threads call it at once.”

## 10 min: Discussion

**Interviewer:** “Now there are 20 servers. What do you keep, and what changes? You need not write code.”

Pages to compare: [Rate limiter library](/lessons/rate-limiter-library), [Distributed rate limiter](/lessons/design-a-distributed-rate-limiter).

## 5 min: End

Questions from the candidate.

## Notes for the interviewer

- The clock comes in from outside, so that time can be tested.
- The rule is separate from the storage.
- Old entries are removed, and not only when the same user comes back.
- Knew that “read, check, write” must be one step.
- For 20 servers: a shared store with one atomic operation, and a decision what happens when the store is down.
