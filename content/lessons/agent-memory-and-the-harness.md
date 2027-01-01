---
tags: ["stateless", "short-term memory", "long-term memory", "checkpoint", "harness"]
sources: [["Effective context engineering for AI agents", "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"]]
---

A model remembers **nothing** between two calls. Everything that looks like a memory is done by the program around it. This program is called the **harness**.

## The five tasks of the harness
1. **Build the context**: choose what the model gets to see.
2. **Run the tools**: check the calls and carry them out.
3. **Keep the state**: what has been done, what is open?
4. **Enforce limits**: rights, budget, number of steps.
5. **Record**: what happened, and why?

Think of a brilliant expert who loses their memory every evening. The harness is the assistant who, every morning, puts the right folder on the desk.

## Two kinds of memory
- **Short-term**: the current conversation. It is simply sent again with each call.
- **Long-term**: facts, preferences and earlier results in a database. They are searched and put into the context when they are needed. Decide consciously what is worth storing, and let users see and delete it.

## A crash in step 7
The agent books a journey. Step 7 is `book_hotel`. The hotel system confirms, and exactly then the machine is restarted.

**Without a log**: the agent begins again and books everything twice.

**With a log, written at the wrong time**: the last entry says "step 6 finished". It carries out step 7 again. Two hotels.

**Right**
1. **Before** the call, write: `step 7, book_hotel, key run-55/7, started`.
2. Call the tool with this key.
3. Write the result.
4. After a restart: step 7 has started but has no result. So ask or repeat with the **same key**. The hotel system recognises it and returns the first booking.

If the tool does not know any keys, then after a restart: first look ("is there a booking for this name and day?"), and if that is not possible, ask a person.

**The limits that belong in every harness**, with sensible starting values: 30 steps, 10 minutes, 1 dollar, 3 equal calls in a row. The last one catches the most frequent failure: the agent calls the same tool with the same values again and again, and hopes for a different result.

## Interview questions
**LLMs have no memory. How does a chat remember your name?** The program sends the entire previous conversation with every message. If your name is in it, the model can see it. For a new conversation, the program must have stored it separately and add it.

**What is an agent harness?** Everything around the model that turns it into a useful system, so the five tasks above. The same model can work very well in one harness and badly in another.

**Will better models make the harness unnecessary?** Parts of it, yes. Better models plan for themselves and correct their errors. But some things a model cannot give itself: permissions, the real state of the world, limits and evidence. A good habit: with each new model, remove a part of the harness and test whether it is still needed.

**How does a run survive a crash?** Store a **checkpoint** after each step. After the restart, load the last one and continue. For this, each tool must be idempotent, so doing it twice does no harm.

**In which ways can an agent learn?** New context changes it at once, for this call. New memory or new tools change it from now on. New training changes the model itself, which is slow and expensive.
