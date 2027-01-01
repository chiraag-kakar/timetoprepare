---
tags: ["router", "sub-agent", "governance"]
sources: [["Effective context engineering for AI agents", "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"]]
---

**The question.** Design one assistant that works over documents, databases and internal tools for 10,000 employees. Example: "How did our sales develop in the north, why, and please create a meeting about it."

## What we need
- Answer questions from documents **and** from numbers.
- Carry out actions: create a ticket, plan an appointment, write a report.
- Everybody sees and does only what they may.
- Comprehensible: where does each number come from?

## The numbers
10,000 people · 20 requests = 200,000 a day. Each needs about 5 calls to the model and 10 to tools. That is 1 million model calls a day, within 8 hours about **35 per second**. So costs and speed are decisive. Not every step needs the largest model.

## The design

```diagram
u (0,1) Person
r (1,1) Planner
k (2,0) Search
q (2,1) Data
w (2,2) Actions
m (1,0) Models
s (1,2) Memory
l (0,0) Checks
u -> r
r -> m
r -> k
r -> q
r -> w
r -> s
r -> l
```

1. Ann asks. A small, fast model sorts: simple question, question about numbers, or a multi-step task?
2. Simple: directly to the search and answer. Done in 3 seconds.
3. Multi-step: a **planner** creates steps. "1. Sales in the north per month. 2. Look for reasons in the reports. 3. Suggest a meeting."
4. Specialists do the steps: **document search**, **data questions**, **actions**. Independent ones run at the same time.
5. Each returns a **short result with a link** to the complete one. So the memory of the planner stays clear.
6. Before any action, rules check whether it is permitted, and Ann is asked if it has consequences.
7. The answer contains a source for each statement.

**In whose name?** Always in **Ann's**. The assistant logs in to each system with a short-lived token for Ann. So the existing rights apply everywhere, and nobody has to maintain them twice.

## Going deeper
**Questions about numbers.** If a model freely writes SQL over 900 tables, it often chooses the wrong ones and calculates "sales" differently each time. Better: a **semantic layer** in which each key figure is defined exactly once: "sales = paid orders minus returns, without tax". The model only chooses the key figure, the period and the filter. The result is right and always the same. It shows the definition with it.

**Memory.** Short: this conversation. Long: Ann's preferences, visible to her and deletable. Never store secrets.

**Long tasks.** A report takes 10 minutes. It runs in the background, saves its progress after each step, and informs her when it is finished.

## The papers that belong to it
How such a project begins and is handed over with a real customer is shown by three sample documents for one small assistant: the [discovery brief](/lessons/the-decomposition-interview), the [integration map](/lessons/enterprise-integration) and the [pilot agreement](/lessons/from-demo-to-production).

## A failure, step by step
"How many customers did we win in the north in the last quarter?" The copilot writes a query and answers: 1,204. The report of the finance department says 987.

1. The model took the table `customers` and the date of creation. It also contains test accounts and returned customers.
2. "North" had been divided differently since April.
3. The number was correct SQL and still wrong. It went into a presentation.

A model cannot guess what the company **agreed on**. So it does not write free queries for key figures, but chooses from defined ones: `new_customers(region, quarter)`. For everything else, it shows the query and says "not an official figure". And test it with 50 questions whose correct answers finance has signed.

## Common wrong answers
- One service account that may read everything.
- Copying all data once and never again.
- Answers without a source.

## Interview questions
**How would you begin?** Not with everything. First only **reading**, with two or three sources that people ask about most. Then the ten most important key figures. Then harmless actions such as drafts. Each step only when the measured quality of the previous one is good enough. Freedom is widened by evidence and not by hope.

**How do you prevent it from becoming slow and expensive?** Sorting at the entrance: 70% of the questions need only a single step. Small models for sorting and summarising, the large one only for planning and the final answer. Limits per task: at most 15 steps, 2 minutes, a fixed amount. Cache for frequent questions with the same rights.

**The answer is wrong. How do you find out why?** Every task has a complete record: the plan, each step, input and output. Check in this order: was the plan right? Did the search find the right thing? Was the key figure the right one? Was the summary right? Each part has its own tests.

**An internal system is down.** The other parts continue, and the answer says openly: "I could not reach the sales database, so the numbers are missing." A half answer with a hint is better than an invented one.

**What is the greatest danger?** That it brings together information from different systems that nobody should see together, or that text in a document makes it carry out an action. So: rights of the person everywhere, approval for actions, and text from documents is never an instruction.

## What is expected at each level

**Mid.** Connects several sources and answers with links.

**Senior.** Keeps the rights of each source, chooses tools by the question, and handles a source that is down.

**Architect.** Treats it as a platform: one place for identity, audit and cost, with rules for teams that want to add their own source.
