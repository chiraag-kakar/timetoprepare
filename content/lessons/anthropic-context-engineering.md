---
tags: ["attention budget", "compaction", "just-in-time", "sub-agent"]
sources: [["Effective context engineering for AI agents", "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", "2025"]]
---

**Anthropic** develops the language model Claude. In its articles for developers, the company describes a shift: from **prompt engineering** (how do I phrase it?) to **context engineering** (what should the model see at all at each step?).

## Why this matters
An agent is a model that uses tools in a loop. Each step adds more text: questions, results, file contents. After an hour there is a mountain.

The more text there is, the worse a model finds the important part in it. This is called **context rot**. So attention is a limited budget. The goal is the **smallest set of useful words** with which the task succeeds.

A comparison: a surgeon does not have the entire hospital on the table, but exactly the instruments for the next step.

## The tools
- **Clear instructions**, neither vague nor full of hundreds of special cases.
- **Few tools** whose purposes do not overlap.
- **Fetch when needed**: give the model paths and links, and let it open what it needs.
- **Compaction**: when the space becomes scarce, summarise the progress so far and continue with that.
- **Notes** outside the window, for example a file with the plan.
- **Sub-agents** that look through a lot and return only a short summary.

Claude Code mixes two ways: some files are loaded at the start, everything else is searched for when needed.

## An example with numbers
An agent searches for an error in 40 files of 2,000 tokens each.

| | In the main context | With a sub-agent |
|---|---|---|
| Read | 80,000 tokens | 80,000, but in **its** context |
| What remains with the main agent | 80,000 | 1,500 (a summary) |
| Read again in each of the following 20 steps | 1.6 million | 30,000 |

So a sub-agent is not only about working in parallel. It is a way of keeping **rubbish** out of the main context.

What is lost: everything that is not in the summary. If the main agent asks later "what did line 212 look like?", nobody knows. So the summary should contain **places** (file and line), and not only conclusions.

**What you can copy**: after each step ask, "what of this will still be needed in five steps?"

**What not**: making everything as short as possible. An instruction that leaves out the reason leads to more questions and errors than it saves. The goal is not the fewest words, but the fewest **unnecessary** ones.

## Interview questions
**How do you keep an agent on track for hours?** 1. The goal and the plan are in a file that it reads again and updates. 2. It works in small steps, each with a check, such as running tests. 3. Long results are shortened or stored, with a link to them. 4. From time to time, the history is summarised: decisions, open points and files, not every detail. 5. Extensive searching goes to sub-agents. 6. There are limits for steps and costs, and a point at which it asks a person. 7. Progress is saved, so that it can continue after an interruption.

**What should not get lost in a summary?** The task in the user's own words, decisions with reasons, what was already tried without success, and what comes next.

**Would a larger context window solve everything?** No. It costs more, takes longer, and accuracy still falls. More space is not the same as more overview.

**How do you begin?** With the simplest version that works. Add something only when a test shows that it is missing.
