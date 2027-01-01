---
tags: ["group chat", "hand-off", "sequential", "concurrent"]
sources: [["Introducing Microsoft Agent Framework", "https://devblogs.microsoft.com/foundry/introducing-microsoft-agent-framework-the-open-source-engine-for-agentic-ai-apps/", "2025"]]
---

Can several AI agents solve a task better if they **talk to each other**? Microsoft explored this question with **AutoGen**. The result is a collection of patterns that you can use everywhere.

## The history
AutoGen came from Microsoft's research. It showed agents that discuss, check each other's work, or have a manager who decides who speaks next. Later it was combined with a second library, Semantic Kernel, to form the **Microsoft Agent Framework**, whose version 1.0 came out in April 2026. AutoGen itself now only gets repairs. So learn the ideas there, but build new things with the successor.

## The patterns
- **Sequential**: one after the other, as on an assembly line. Collect, write, check.
- **Concurrent**: several at the same time on independent parts, then combine.
- **Hand-off**: one passes the conversation on to a specialist.
- **Group chat**: several discuss, one leads.
- **Planner**: one makes a plan and distributes tasks.

## Do more agents make it better? A calculation
One agent solves a task in 80% of cases and costs 10 cents.

- **Three in a row**, each with 90% for its part: 0.9³ = 73%. Worse than one, for three times the price.
- **One writes, one checks.** The checker finds half of the 20% errors, and the correction succeeds in half of these: 80 + 5 = 85%. But if it also "corrects" 5% of the good answers into bad ones, that is 4 points less: 81%. For twice the price.
- **The checker is a test and not a model**: it finds all errors that can be tested and spoils nothing.

So the value does not come from the conversation but from **independent information**: a test, a source, a different view of the data. Two copies of the same model that read the same text make the same errors.

**What you can copy**: the names of the patterns. They help in every discussion.

**What not**: group discussions between agents for tasks with a clear procedure. They are long, expensive and hard to debug. First write down the fixed procedure, and only leave the open places to agents.

## Interview questions
**Which orchestration pattern fits a research task? Which fits a claims process?** For **research**: a planner that divides the question, several searchers at the same time, and one who combines everything. The way is not known beforehand, so freedom helps. For **insurance claims**: a fixed sequence as a graph: check the documents, check the contract, calculate, approval by a person above a certain amount. Every step has to be explainable, repeatable and logged. The model may work **within** a step, but does not decide on the sequence.

**When are several agents worth it?** If parts are independent, if they need different tools or permissions, or if one should check the work of another with a fresh view. Otherwise begin with **one** agent. Several cost many times as much, and information gets lost at each handover.

**What typically goes wrong with several agents?** They repeat work, agree with each other too politely, go round in circles, or each one assumes that another one did it. Against this: clear responsibilities, a fixed format for handovers, limits for rounds, and one who has the final responsibility.

**What did companies need beyond the research project?** Logs, approvals, permissions, and the possibility to resume. This is often more work than the agents themselves.
