---
tags: ["system prompt", "compaction", "just-in-time retrieval", "note-taking", "context rot"]
sources: [["Effective context engineering for AI agents", "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"]]
---

A model knows only what is in its context at this moment. **Context engineering** is the work of choosing, for each call, exactly the right information: enough, but not too much.

## What goes into a call
- The **system prompt** with role and rules.
- The **tools** with their descriptions.
- Examples and stored facts about the user.
- Documents that were found.
- The history of the conversation, and the latest results of tools.
- The current question.

More is not better. In a very long text, models find important things less reliably. This is sometimes called **context rot**. Look for the **smallest** amount of text with which the right answer becomes likely.

## Tricks for long tasks
- **Compaction**: summarise the older part and continue with the summary.
- **Notes**: the agent writes important things into a file outside, and reads them again when necessary.
- **Sub-agents**: a helper reads 50 pages and returns only five sentences.
- **Just in time**: do not load everything beforehand. Give the agent file names and links, and let it fetch what it needs.

## Order and length
Two decisions about the context cost or save the most money. The **order**: what stays the same comes first, otherwise [prompt caching](/lessons/prompt-caching) does not work. The **length**: choose whole passages and keep the exceptions, instead of having everything summarised. See [context compression](/lessons/context-compression).

## What fills up 100,000 tokens
An agent repairs an error in a program. After 30 steps:

| Part | Tokens |
|---|---|
| Instructions and tools | 6,000 |
| 12 files read completely | 58,000 |
| Outputs of tests | 27,000 |
| Its own thoughts | 9,000 |

What of this does it still need? The three functions concerned, the last test output and the plan: perhaps 8,000.

**How it goes wrong.** In step 4, it read an old version of `pay.js`. In step 15, it changed the file. In step 28, it looks at the old text from step 4 and "repairs" a line that no longer exists. The context contains both versions, and the old one is not marked as outdated.

**What helps**
1. Return only pieces: lines 40 to 80 and not the entire file.
2. Shorten outputs: the first failed test, not 2,000 lines.
3. After changing a file, replace the old version with "outdated, read again".
4. When summarising, always keep: the goal in the user's own words, decisions with their reason, open points, and what did **not** work. If the last one is missing, it tries the same thing again.

## Interview questions
**What goes into the context of an agent, and in which order?** First what is always the same: rules, tools, fixed documents. Then the history, and at the end the current results and the question. The reason: providers can cache an unchanged beginning, which saves money and time. So never put the current time at the very beginning.

**The agent forgets its goal after 40 steps. What do you do?** 1. Keep a short plan with the goal and the open points, and show it again at the end of the context in each round. 2. Remove old tool results, and keep only the decisions. 3. Summarise the older part. 4. Divide the task, so that each part needs fewer steps.

**What happens if you leave out a part?** Without tools, it only talks. Without the history, it repeats itself. Without the goal, it loses its way. Without the error messages, it makes the same mistake again.

**May you remove old tool results?** Yes, and this is often the simplest improvement. The model has already used them. Keep what was concluded from them.
