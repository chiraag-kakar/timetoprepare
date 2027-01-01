---
tags: ["problem framing", "data mapping", "MVP", "metric"]
sources: [["Amazon Builders' Library: challenges with distributed systems", "https://builder.aws.com/content/3F08f7GPFiZMCgXD8gny6OjxR0Z/challenges-with-distributed-systems"]]
---

In the **decomposition interview** you get a large, unclear problem, such as "Our hospital is too slow", and about an hour. There is usually no code. They want to see how you bring order into it.

## The six steps
**1. Who has the problem, and how large is it?** Name a person, a decision and a number. "Too slow" becomes: "From arrival to the doctor it takes 94 minutes on average. The goal is 60."

**2. How does it work today?** Go through it step by step: arrival, registration, first assessment, waiting, doctor, treatment. Where do people wait? What data is created at each step, and in which system?

**3. Choose one part.** The largest waiting time that you can change within a few weeks. Say clearly what you leave out.

**4. Data and rules.** Which things are there? Patient, visit, bed, nurse. Where does the data come from, how fresh is it, how often is it wrong?

**5. The smallest useful version.** Perhaps a single screen that shows who has been waiting for how long, sorted by urgency. The computer suggests, a person decides.

**6. Risks and measuring.** What could go wrong (safety, privacy, trust)? How do you know after four weeks that it has helped?

Draw while you speak, and ask in between: "Shall I go deeper into the beds or into the staff?"

## What you hand over: the discovery brief
One page, after the first week. This example belongs to the [enterprise copilot](/lessons/design-an-enterprise-copilot) and continues on the pages about [integration](/lessons/enterprise-integration) and the [pilot](/lessons/from-demo-to-production). The company is invented.

**Assistant for the sales team, Nordwind GmbH**

**Problem.** Before each customer visit, 40 sales people collect information from four systems. It takes **50 minutes** (measured with six people, 11 visits). Three of the six leave it out when they are in a hurry.

**How it works today**
1. Look up the customer in the CRM: contacts, last conversations. 10 minutes.
2. Ask for open orders in the ERP system, by email to the back office. **Waiting time: up to 3 hours.**
3. Look for the contract on the shared drive. 15 minutes, often the wrong version.
4. Put everything into a document. 25 minutes.

**What we build first.** One page per visit with contacts, open orders and the valid contract, each with a link to its source. Read only.

**What we do not build.** No writing into the CRM, no forecasts, no emails to customers.

**Goal.** From 50 to 15 minutes, measured in the same way after four weeks.

**Open decisions**

| Question | Who decides | By when |
|---|---|---|
| May the text of contracts leave the house? | Ms Berger, data protection | 12 March |
| Is a nightly copy of the orders enough? | Mr Okoye, head of sales | 10 March |
| Who maintains the list of valid contracts? | still **unclear** | 14 March |

The last table is the most valuable part. A project rarely fails because of what is known. An open question without a name stays open.

## Interview questions
**A hospital says that patients wait too long. How do you proceed?** Use the six steps. A possible result: "Most of the time is lost between the first assessment and the doctor, because nobody sees which rooms are free. I begin with a live overview of the rooms for the head nurse in one department. We measure the time from arrival to the doctor before and after."

**An airline wants to lose fewer bags.** Way of a bag: check-in, sorting, loading, change of aircraft, arrival. Ask where most are lost. Usually it is with **short connections**. First version: a list for the team on the ground of the bags whose connection takes less than 45 minutes, sorted by risk. Data: flights, scans of the bags, delays. Number: lost bags per 1,000 passengers.

**A bank wants "an AI for compliance". What do you do in the first week?** Not build a model. Talk to the people who do the checks, and watch five real cases. Find out what takes the most time. Perhaps it is searching for documents. Then choose one narrow task with a clear right answer, collect 50 examples, and agree on what an error costs. Clear up early which data you may see.

**What do weak answers have in common?** They begin with the solution, never ask who uses it, and want to build everything at once.
