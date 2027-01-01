---
sources: [["tau-bench", "https://arxiv.org/abs/2406.12045", "2024"], ["SWE-bench", "https://arxiv.org/abs/2310.06770", "2023"]]
---

A chat answer can be read. An agent **does** something: it books, writes, deletes. So look at three things.

| | Question | How to check |
|---|---|---|
| **Result** | Is the world as it should be? | look into the database, not at the text |
| **Way** | Were the steps sensible? | rules over the log |
| **Damage** | Did something happen that must never happen? | compare everything before and after |

## Check the state, not the words
Task: "Move my appointment with Ben to Thursday at 10."

```
before:  appointments = [{id: 5, with: ben, day: tue, time: 9}]
run the agent in a copy of the system
after:   appointments[5].day == thu and time == 10
         number of appointments unchanged          (no duplicate)
         exactly 1 message to ben, 0 to others
```
The agent says "Done!" in both cases. Only the state shows whether it is true.

**Do not prescribe the way.** Whoever demands "first `getCalendar`, then `move`" punishes a better way. Only check rules: "`refund` never without a previous `getOrder`", "at most 12 steps", "never read the calendar of another person".

## Once is not enough
An agent solves a task in 80% of the runs. How often does it succeed **eight times in a row**? 0.8⁸ = 17%. For a customer who uses it daily, that is the number they feel.

| Success per run | 3 in a row | 8 in a row |
|---|---|---|
| 80% | 51% | 17% |
| 95% | 86% | 66% |
| 99% | 97% | 92% |

So run each task several times, and report both: "at least once" and "every time" (**pass^k**).

## The environment
1. A **copy** with fixed data, set up again for each run. Otherwise run 7 depends on run 6.
2. A fixed date. "Next Thursday" must be the same day tomorrow.
3. **Simulated people**: a second model plays the customer, with a goal, a character and secrets ("only mention the order number if asked").
4. **Disturbances**: a tool answers with an error, slowly, or with a text that contains an instruction from an attacker.

## What a set of 100 tasks contains

| Kind | Share |
|---|---|
| normal tasks from real logs | 50 |
| information missing, it has to ask | 15 |
| **not permitted**, it has to refuse | 15 |
| a tool fails | 10 |
| a trap in a document (prompt injection) | 10 |

## Read the failures
Sort them by the **first** wrong step, because everything after it is only a consequence:

- wrong understanding (did not ask),
- wrong tool or wrong value,
- ignored or misread a result,
- stopped too early or ran in circles,
- broke a rule.

If 40% are "misread a result", improve the output of the tool. A larger model would only hide the problem.

## Interview questions
**How do you test an agent with 200 tools?** First whether it chooses the right tool: thousands of cheap cases with one step each. Then complete tasks: fewer, and expensive.

**May you test in production?** In stages: first it only suggests, and you compare with what people did (**shadow mode**). Then a small group with approval. Then without approval for what can be undone.

**What do you measure in operation?** Tasks solved without help, corrections by people, steps and cost per task, refused actions, and time until a person took over. An increase in "undo" is the earliest sign that something is wrong.

**The new model solves 6 points more, but breaks a rule twice in 1,000 runs. Do you take it?** Not in this form. Rules that must not be broken belong in code in front of the tool. Then the model can no longer break them, and the 6 points are a real gain.
