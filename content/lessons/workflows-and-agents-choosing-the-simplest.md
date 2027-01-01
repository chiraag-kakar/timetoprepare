---
tags: ["prompt chaining", "routing", "parallelization", "orchestrator", "evaluator-optimizer"]
sources: [["LangGraph 1.0", "https://docs.langchain.com/oss/python/releases/langgraph-v1"], ["Effective context engineering for AI agents", "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"]]
---

Not every problem needs an agent. The simplest solution that works is almost always the best one: cheaper, faster, and easier to repair.

## Three levels
1. **One call** with a good prompt and the right context. This is often enough.
2. **A workflow**: you write down the steps in code, and some of them call a model.
3. **An agent**: the model decides on the next step itself.

With each level you gain freedom, but also cost, waiting time and surprises. A calculation: if each step succeeds in 95% of cases, ten steps in a row all succeed in only 0.95¹⁰ = 60%.

## Five patterns for workflows
- **Chain**: write a draft, check it, translate it. Each step uses the result of the previous one.
- **Routing**: first recognise the kind of question. Simple ones go to a small model, complaints to a special prompt.
- **Parallel**: three calls check a contract at the same time, for law, price and dates. Or the same question is asked several times and the majority decides.
- **Orchestrator and workers**: one call divides the task, several work on the parts, and one puts the result together.
- **Evaluator and optimizer**: one writes, one criticises, one improves. Repeated until it is good enough or a limit is reached.

## The same task, three ways
"Answer a complaint." 1,000 per day.

| | One call | Workflow (sort, look up, write, check) | Agent |
|---|---|---|---|
| Calls | 1 | 4 | 3 to 15 |
| Cost, example | 1 cent | 2.5 cents | 5 to 30 cents |
| Time | 3 s | 9 s | 10 to 90 s |
| Solved | 60% | 82% | 86% |
| Reason for an error | unclear | you see **which step** | read the log |

From 60 to 82% costs 15 dollars a day. From 82 to 86% costs 25 to 275 more. Whether 40 more solved cases are worth it is a question for the business and not for the technology.

**Errors multiply.** Four steps, each right in 95% of cases: 0.95⁴ = 81%. So each additional step must bring more than it breaks. And put a check **between** the steps, with normal code: is the order number valid? Is the amount below the limit? A check that catches half of the errors after each step raises 81% to about 90%.

Begin with one call. Measure. Add a step only for an error that you have seen.

## Interview questions
**When would you not build an agent?** When you can write down the steps. Example: read an invoice, extract the amount, compare with the order, approve or forward. These are always the same steps. A workflow does this more cheaply and is testable. An agent is worth it when the way becomes clear only while working, such as searching for an error in unknown code.

**Name some workflow patterns with an example.** Take two or three of the five above. A good example of routing: customer questions about "password" go to a fixed answer, about "refund" to a workflow, and everything else to a large model.

**How do you make agents easier to debug?** One clear task for each agent, a complete record of every call with its input, and a stored state, so that you can repeat a run from any step.

**Do you need a framework?** Not at the beginning. The basic loop has about thirty lines. A framework is useful if runs must be paused, continued, or wait for the approval of a person.
