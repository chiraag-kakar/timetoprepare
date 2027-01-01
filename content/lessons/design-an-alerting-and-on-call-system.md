---
tags: ["deduplication", "escalation policy", "SLO alert"]
sources: [["Google SRE book: practical alerting", "https://sre.google/sre-book/practical-alerting/"], ["Google SRE book: being on call", "https://sre.google/sre-book/being-on-call/"]]
---

**The question.** Design PagerDuty: take in alerts, group them, call the right person, and escalate if nobody reacts.

## What we need
- Take in alarms from many systems.
- Combine a hundred alarms with one cause into **one** incident.
- Know who is on duty.
- Contact them through several channels: app, SMS, call.
- If nobody answers within 5 minutes, contact the next person.

**Quality:** this system must be more reliable than everything it watches. No alarm may be lost.

## The numbers
Small: perhaps 10,000 alarms per minute in a large disaster. The challenge is not the amount but the reliability.

## The design

```diagram
m (0,0) Monitoring
i (1,0) Intake
g (2,0) Incidents
p (2,1) Duty plan
t (3,0) Timers
n (3,1) Message
m -> i
i -> g
g -> p
g -> t
t -> n
```

1. An alarm arrives and is **stored first**, and only then confirmed.
2. A **fingerprint** is calculated from its labels, for example service and type.
3. Is there an open incident with this fingerprint? Then add it there and call nobody again.
4. Otherwise create a new incident, and look up in the duty plan who is responsible right now.
5. Send an app message. Save a **timer** in the database: "in 5 minutes, next step".
6. If the person presses "I have it", the timer is deleted.
7. If not: SMS, then a call, then the next person.

The timers must be **in the database** and not only in memory. Otherwise, the escalation would be forgotten after a restart, exactly at night.


## The interface and the data

### The interface

```wrap
PUT /rules/{id} {query, threshold, for, severity, runbook}
POST /alerts/{id}/ack
GET /oncall/{team}
```

### Data tables

```wrap
rules(id, team, query, for_seconds, severity)
alerts(fingerprint PK, state, started_at, acked_by)
schedules(team, layer, person, from, to)
notifications(alert, step, channel, result)
```

## Going deeper
**From 1,000 signals to one call.** If a database fails, every service above it complains. Combine by service and time. If a cause is known ("database down"), hold back the alarms of everything that depends on it.

**What deserves an alarm?** Use the **error budget**. If the goal is 99.9%, you may have 43 minutes of errors a month. If errors come 14 times faster than allowed, the budget would be gone in about two days: call. If slightly faster: a task for tomorrow.

**No data is also a message.** If a server is dead, it sends no error values, and a rule such as "errors > 5%" stays quiet. So "nothing has arrived for 5 minutes" needs its own rule.

## When something fails
- **The alarm system itself fails**: run it in two regions, separate from the systems it watches, and with two different providers for calls. In addition, a **dead man's switch**: a test alarm arrives every minute. If it is missing, a separate, tiny system calls.
- **A phone is switched off**: therefore several channels and a second person.

## Interview questions
**How do you group alarms correctly?** By things that point to the same cause: same service, same cluster, within a few minutes. Not by the exact text, because it contains changing numbers. Wait about 30 seconds before the first call, so that related alarms can come together. If too much is grouped, a second problem might go unnoticed, so show the number and the types in the incident.

**What if two people press "I have it" at the same moment?** The state is changed with a condition: only from "open" to "accepted". One wins, and the other sees who it is.

**How do you prevent exhaustion?** Go through every call each week: was there something to do? If not, change or delete the rule. More than two calls per shift is a sign that something is wrong. Fair duty plans, and time off after a bad night.

**How do you know that it works?** With regular tests, including a real call to the person on duty at an agreed time.

## What is expected at each level

**Mid.** Rules, thresholds with a duration, on-call plan and escalation.

**Senior.** Groups and removes duplicates, uses burn rate, survives its own failures, and handles lost data as a separate state.

**Architect.** Treats tired people as the main risk, reviews each page for usefulness, and connects alerts to goals the business agreed on.
