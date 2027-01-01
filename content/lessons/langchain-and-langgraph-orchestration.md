---
tags: ["state graph", "checkpoint", "human in the loop", "middleware"]
sources: [["LangGraph 1.0", "https://docs.langchain.com/oss/python/releases/langgraph-v1"], ["LangChain and LangGraph reach 1.0", "https://www.langchain.com/blog/langchain-langgraph-1dot0", "2025"]]
---

**LangChain** and **LangGraph** are libraries for building AI agents. The interesting question that LangGraph answers: how can an agent **pause**, perhaps for two days, and then continue exactly where it was?

## The idea of a graph
A run is described as a **graph**. Each step is a node: "ask the model", "call the tool", "wait for approval". The arrows say what comes next. There may be circles, so the agent's loop is simply an arrow back. All steps share a common **state**, for example the list of messages.

## Checkpoints
After each step, the state is saved. Think of saving in a computer game. So a run can:

- stop and wait for a person,
- survive a restart of the server,
- go back to an earlier point and try something different.

In LangChain 1.0, `create_agent` gives you the usual loop ready-made. You can add something in between: remove personal data, shorten a long history, or ask a person before a dangerous tool.

One thing is easily overlooked: a checkpoint saves the **data**. After a crash, something still has to **start** the run again, for example a queue.

## Pausing for two days, step by step
1. The agent wants to pay out 900 euros. The rule: a person has to approve this.
2. The state is saved, the process **ends**. No server waits.
3. Two days later, Ben presses "approve". A new process loads the state and continues.
4. The node is carried out **from its beginning**, and not from the line at which it paused.

Point 4 surprises almost everybody. If the node sent an email before it paused, it is now sent a second time. So: put everything that has an effect **after** the pause, or into a node of its own, and give it a key against doubling.

And after two days, the world is different. Is the order still open? Is Ben still entitled? Check again before you act.

**What you can copy**: the state as data that can be saved, and small steps with a name.

**What not**: a graph for a straight line. If your process is "search, then answer", two function calls are easier to read, test and repair. A graph is worth it from the first loop, pause or branch on.

## Interview questions
**An agent needs approval that may take two days. How do you build it?** Never let a program wait for two days, because every restart would end it. Instead: 1. The agent reaches the step "order for 5,000 euros". 2. Save the state and create an approval request with an id, the exact action and an expiry date. End the program. 3. The person gets a message with a button. 4. A click goes to your server, which checks whether this person may decide and whether the request is still open. 5. It loads the state and puts the run into a queue, and a worker continues. 6. Before carrying it out, check again whether everything is still right, because the price may have changed. 7. Use a key against carrying it out twice.

**What happens if the program crashes in the middle of a step?** The step is repeated from the last checkpoint. So actions with consequences must be safe to repeat.

**Do you need a framework?** The basic loop is about 50 lines. Write it yourself once, then you know what the framework does for you. It becomes worthwhile when you need pauses, resuming, branches and insight into the runs.

**What is the difference from a workflow engine such as Temporal?** That one also guarantees that a run really continues after a crash. For important, long processes, the two can be combined.
