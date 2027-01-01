---
tags: ["postmortem", "configuration rollout", "fail open", "blast radius"]
sources: [["Outage of 18 November 2025", "https://blog.cloudflare.com/18-november-2025-outage/", "2025"], ["Fail Small, the resilience plan", "https://blog.cloudflare.com/fail-small-resilience-plan/", "2025"]]
checked: "2026-12-31"
---

**Cloudflare** stands in front of a large part of the world's websites. When it fails, many others fail as well. After failures, the company publishes detailed reports (**postmortems**). You can learn a lot from them.

## 18 November 2025
A change to the permissions of a database caused a query to return its rows twice. From this query, a file is created that is used to recognise bots. It became twice as long. The program that reads it had a fixed upper limit, and stopped when it was exceeded. The file had been distributed to the entire network within minutes.

At first the team suspected an attack, because the errors came and went. Finally they went back to an older file and restarted the programs.

On **5 December 2025** there was another failure after another change: about 25 minutes, with 28% of the traffic affected.

## What they changed
A plan called **"Fail Small"**: settings are now distributed step by step with checks, exactly like program code. If a file is faulty, the program continues with the last good one. And tools for repair must not depend on the thing that is broken.

## The timeline, and four doors that stood open

| Time (UTC) | What happened |
|---|---|
| 11:05 | The change of permissions is rolled out to the database |
| 11:20 | The first large errors |
| until 14:30 | Search for the cause, then a good old file is distributed |
| 17:06 | Everything back to normal |

The file normally contained about 60 features. The limit was **200**, set to reserve memory in advance. So there was plenty of space, until every line appeared twice and more.

Why did the errors come and go? The file was created anew every five minutes, and the change had only reached a part of the database. Sometimes a good one came out, sometimes a bad one. That looked like an attack.

Four doors, and each closed one would have been enough:
1. The query did not say **which** database it meant. It relied on seeing only one.
2. Nobody checked the file before distributing it: is it twice as large as yesterday?
3. It went to **all** machines at once.
4. The program stopped, and did not continue with the last good one.

**What you can copy**: treat files that are created automatically like input from strangers. Size, number and format are checked, both by the sender and by the receiver.

## Interview questions
**Tell me about an outage. What was the cause behind the cause?** Ask "why?" several times. Why did the pages fail? The program stopped. Why? The file was too long. Why? The query returned duplicates. Why did this hit everybody? Because the file went everywhere **at once** and nobody had checked it. The last answer is the most valuable, because it prevents a whole class of failures and not only this one.

**How should configuration be rolled out?** Like code: in version control, reviewed by a second person, checked automatically (size, format, sensible values), first to 1%, wait and measure, then more. There must be a quick way back, and the program must be able to cope with an invalid setting without crashing.

**What belongs in a good postmortem?** What users noticed, a timeline, the causes, what went well, what was luck, and tasks with a name and a date. It does not look for anybody to blame. If people are afraid, they hide the most important facts.

**How do you read other companies' reports?** Ask: could this happen to us? And read what came **later**: did the measures hold?
