---
tags: ["orchestrator-worker", "hand-off", "sub-agent", "shared state"]
sources: [["Effective context engineering for AI agents", "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"], ["Anthropic: how we built our multi-agent research system", "https://www.anthropic.com/engineering/multi-agent-research-system"]]
---

A **multi-agent system** consists of several agents that work together. It sounds impressive, but it is the right choice less often than people think.

## Common forms
- **Orchestrator and workers**: one plans and distributes, the others do parts and report back.
- **Handoff**: like at a reception desk. The first one understands the request and passes the conversation to the right specialist.
- **Pipeline**: each one does one step and passes the result on.
- **Group discussion**: several discuss. Interesting, but expensive and hard to control.

## When they help
- The parts are truly **independent**. For example, ten sources can be read at the same time.
- Each part needs **its own tools and rights**. The agent that reads emails should not be the one that can pay.
- The task does not fit into **one context window**.

## When they do harm
If the parts depend on each other. Each agent knows only what it has been told. If two agents write on the same program, one assumes A and the other B, and in the end it does not fit together. It also costs several times as many tokens, because each one needs its own context.

## Five searchers, one report
"Compare the prices of 5 competitors." One agent needs about 10 minutes, one after the other. An orchestrator starts five at the same time: about 3 minutes, but several times as many tokens, because each one needs its own context and the results are read again. Anthropic measured for its research system: a single agent uses about 4 times as many tokens as a chat, several agents about 15 times as many.

**What went wrong the first time**

1. The order was: "Look at the prices of X." Agent 1 brings monthly prices, agent 2 yearly ones, agent 3 with tax.
2. Agents 2 and 4 both examined the same company, because "the largest provider" was meant by two orders.
3. The orchestrator put everything into one table. It looks good and is wrong.

**The order that works** contains four things: the goal, the exact **form** of the answer, the border ("only X, not its daughter companies"), and where to look.
```
{ "company": "X", "plan": "smallest with an API", "price_per_month_net_eur": 49,
  "source": "https://...", "read_on": "2026-05-31", "unsure": "tax not stated" }
```
The field `unsure` is the most valuable one. Without it, a gap becomes a guess on its way upwards.

**And for writing**: never let two agents change the same document. Searching may be parallel, deciding should not be.

## Interview questions
**When is a multi-agent system worth it?** When at least one of the three conditions above is fulfilled, and when one agent with good tools was demonstrably not enough. A form that often works: **many read, one writes**.

**How do agents share their state without confusion?** Not through long conversations, but through a common, structured place: a task list with a status and a responsible agent, and files or records with versions. Only one may write to each part. Each worker gets a complete order: goal, limits, expected form of the result.

**What should a worker return?** A short, clear result with its sources, and not its entire chain of thought.

**How do you test it?** First each agent on its own, then all together. Use one common number (trace id) for a complete run, so that you can follow it through all agents.
