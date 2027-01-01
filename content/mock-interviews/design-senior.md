---
title: "System design, senior"
level: "Senior"
summary: "A notification service, in 45 minutes."
grading: [["Requirements", "asked before drawing, separated important from nice"], ["Numbers", "calculated, and used the result"], ["Overview", "simple, complete, each part has a reason"], ["Depth", "two places really understood"], ["Failure", "saw problems without being asked"], ["Leading", "kept the time and the thread"]]
---


## 5 min: The task

**Interviewer:** “Design a service that sends push messages, emails and text messages for all teams of a shop. 50 million customers.”

Give numbers only when asked: 200 million messages a day, at peak ten times the average, password codes within 5 seconds.

## 5 min: Numbers

Expected: 200 million / 100,000 s = 2,000 per second on average, 20,000 at peak.

## 10 min: Overview

Let the candidate draw. Ask only: “What does a team send to you exactly?”

## 15 min: Go deeper

Choose two:

- “Marketing sends 30 million emails at 6 pm. What happens to the password codes?”
- “The provider for text messages answers slowly. What do you do?”
- “A customer gets the same message twice. How can this happen?”
- “The customer has switched off advertising. Where do you check this?”

## 7 min: Failure

**Interviewer:** “At 3 am the queue has 40 million messages. Walk me through what you do.”

## 3 min: End

“What would you build first if you had only four weeks?”

## Notes for the interviewer

- Separate queues for urgent and for mass messages.
- An id for each message and a check before sending. Said openly that “exactly once” is not possible with an outside provider.
- Limits for each provider, a circuit breaker, a second provider for codes.
- The setting is checked **late**, directly before sending.
- Messages have an end date: a code from three hours ago is thrown away.

Compare with [Design a notification service](/lessons/design-a-notification-service).
