---
tags: ["scope", "depth", "trade-off", "ownership", "evolution"]
sources: [["Amazon Builders' Library: challenges with distributed systems", "https://builder.aws.com/content/3F08f7GPFiZMCgXD8gny6OjxR0Z/challenges-with-distributed-systems"]]
---

The same question, "Design a notification system", is asked of everybody. But a good answer looks different depending on the level for which you are applying.

## What is expected
**Mid level: a complete and correct design.** You ask about the requirements, choose sensible parts, and can explain how a request goes through the system. You know what an index, a cache and a queue are for. The interviewer guides you.

**Senior: you lead the conversation.** You calculate before you choose. You say yourself what the hardest part is, and go into depth in two places. You name an alternative for each decision and say why you did not take it. You think about failures, monitoring and operation.

**Staff or architect: you question the task.** Is this one system or three? What already exists? How do we get there from today's state? What does it cost per year? Which decisions are hard to change later? What could make the project fail?

## One sentence at three levels
- Mid: "I add a cache."
- Senior: "I cache for 60 seconds, because slightly old counts are fine here, and the database manages only 5,000 reads per second. If the entry is missing, only one request fetches it."
- Architect: "I would not add a cache yet. It hides a missing index, and it creates a second truth that two teams have to look after."

## A plan for 45 minutes
5 minutes for requirements and what is not included. 5 for numbers. 10 for interfaces, data and the drawing. 20 for two deep parts. 5 for failures, introduction and next steps. Say aloud where you are.

## The same question, answered on three levels
"Orders are sometimes charged twice. What do you do?"

**Mid.** "I would add an idempotency key. The client sends it, we store it with a unique constraint, and if it comes again, we return the first answer." *Correct and concrete. It solves the case that was described.*

**Senior.** "First I want to know where the repetition comes from: the client, our queue or the provider. I would put the key at the first point, store it in the same transaction as the payment, and pass it on to the provider. For the case that we crash in between, a job compares our open payments with the provider. I would prove it with a test that stops the process between the two steps." *Looks for the cause, thinks about failure, and brings evidence.*

**Staff.** "The single error is quickly repaired. I ask why it was possible: seven teams write to payments, and each one repeats in its own way. I would make the key mandatory in our common library, let the interface refuse requests without it after a transition period, and measure duplicate charges per million as our common number. Until then, we refund automatically. I would like to agree on who owns this number." *Solves the class of errors, across teams, with a plan and an owner.*

## Interview questions
**Design a notification system as a senior.** "Three channels: push, email, SMS. 10 million users, 5 messages a day, so about 600 per second on average, and perhaps 10 times that at peak. The hard part is not the sending, but that nobody gets the same message twice and that an SMS code does not wait behind an advertisement. So: a queue for each priority, a unique key for each message, and a check of the settings directly before sending. I would now like to go deeper into the duplicates."

**What did you decide against, and why?** Prepare such a sentence for each choice: "I considered X. It would be better for..., but here... is more important."

**How would you introduce this in a company that already has three such systems?** First find out why there are three. Then a common interface in front of all three. Move one team that wants it. Compare the results. Move the others step by step, and set a date for switching off the old ones, together with their owners.

**What is the most common reason for being judged one level lower?** Waiting for guidance, naming tools without reasons, and not mentioning failures, costs or changes.

**What if you do not know a component?** Say so, say what you would need from it, and think from there. Bluffing is noticed.
