---
tags: ["feature flag", "targeting rule", "local evaluation", "kill switch"]
sources: [["OpenFeature: specification", "https://github.com/open-feature/spec"], ["Azure Architecture Center: external configuration store", "https://learn.microsoft.com/en-us/azure/architecture/patterns/external-configuration-store"]]
---

**The question.** Design a system like LaunchDarkly: teams create switches (**feature flags**) with rules such as "5% of users", "only in India" or "only employees". Thousands of services and apps react within seconds. A large service makes 100,000 checks a second.

## Why you need it
You bring out new code, but switched off. Then you switch it on for employees, for 5%, for everyone. If something goes wrong, you switch it off in a second, without a new deployment.

## The numbers
5,000 servers · 100,000 checks = **500 million checks per second**. No central service can answer that. But all rules together are only about 2 MB and change a few hundred times a day.

The conclusion decides the entire design: **bring the rules to the servers and check there.**

## The design

```diagram
p (0,0) People
c (1,0) Control
d (2,0) Database
s (1,1) Stream
k (0,1) SDK
o (2,1) CDN copy
m (1,2) Exposure
p -> c
c -> d
c -> s
c -> o
s -> k
k -> m
s -> o
```

1. Somebody changes a flag on the website. It is stored in a database with the name, the time and the reason.
2. The change goes through a **stream** to all connected services.
3. In each service, there is a small library with all rules in memory.
4. `isOn("new-checkout", ann)` is then a comparison in memory, less than a microsecond.
5. The library reports in summary which variants were used.

If a new service starts, it fetches the complete state from a CDN and then listens to changes.


## The interface and the data

### The interface

```wrap
PUT /flags/{key} {rules, version}
GET /snapshot?env → all rules
stream /changes?after={version}
sdk.isOn(key, user, default)
```

### Data tables

```wrap
flag(key, env, version, rules JSON, default, owner, expires_at)
audit(flag, version, who, when, old, new)
segment(id, conditions)
```

## Going deeper
**Rules** are gone through from top to bottom, the first match counts: 1. Ann is on the test list: on. 2. Country is India: on for 20%. 3. Otherwise: off.

**Old flags are a danger.** After a year there are 3,000, and nobody knows which are still needed. Each one gets an owner and an expiry date. A tool reports those that have been at 100% for a month, so that they are removed from the code.

## A failure, step by step
1. 14:02 Somebody changes a rule from "5% of the users" to "country = DE" and forgets the 5%.
2. 14:02:05 All 2,000 servers have the new rule. This is exactly how it was planned: fast.
3. 14:03 80 million people see the unfinished payment page.

Speed is the danger here. So changes to important flags need a second person, run in stages (1%, 10%, 100%) by themselves, and are taken back automatically if the error rate rises. And show **beforehand**: "This changes the result for 80 million people." This number, calculated from yesterday's requests, prevents more than any training.

## Interview questions
**Where is a rule evaluated: on your server or in the client?** For servers: in their own memory with all rules. For phones and browsers: **not** there. Otherwise anybody could read the rules, such as "new product for customers X and Y". So a server at the edge evaluates everything for this person and sends only the results: "new-checkout: on."

**Your flag service is down. What do all other services do?** They simply continue to work, with the last known rules in memory. Changes are not possible during this time. If a service restarts at this moment, it takes the copy from the CDN or from its disk. If there is none either, the default value in the code applies: `isOn("new-checkout", ann, false)`. So choose default values so that the shop works.

**How does a user stay in the same 5 percent?** With a hash and without storing: `hash("new-checkout" + "ann") mod 10,000`. If the number is below 500, she is included. Always the same result. When you go from 5% to 10%, the limit becomes 1,000, and everybody who was included stays included. The name of the flag is part of it, so that it is not always the same people who test everything.

**A wrong flag can be worse than a wrong deployment. How do you protect people?** Because it affects everybody within seconds. So: a second person has to agree for important flags. Changes are brought out step by step. The system watches errors, and switches back by itself if they rise. Each change can be undone with one click. And a preview shows: "This change affects 4 million people."

## What is expected at each level

**Mid.** Stores flags centrally and caches them, with a percentage by hash.

**Senior.** Evaluates locally, pushes changes, and defines what happens when the service is gone.

**Architect.** Treats configuration as a dangerous deployment: approval, staged roll-out, audit, clean-up, and one system for the company.
