---
tags: ["ReAct", "tool schema", "tool result", "stop condition"]
sources: [["ReAct", "https://arxiv.org/abs/2210.03629", "2022"]]
---

**ReAct** stands for "reason and act". It is the basic loop of almost every agent: think, act, look at the result, think again.

## One round
1. Your program sends the model everything so far: the rules, the list of tools, the conversation.
2. The model answers either with **text** (then it is finished) or with a **tool call**: a name and values, for example `getOrder({"id": 77})`.
3. Your program checks the values and runs the tool. The model itself runs nothing.
4. The result is appended to the conversation. Then the next round begins.

## A run that goes wrong
Task: "Cancel my last order."

1. `findOrders(customer 12)` returns three orders. The newest one, 91, was sent this morning.
2. `cancelOrder(91)` returns "error 409".
3. `cancelOrder(91)` again. "error 409".
4. `cancelOrder(90)`. "cancelled". **The wrong order is gone.**

The model did what a helpful person without information would do: it tried something else. Three repairs, none of them in the prompt:

- The error message says what is possible: "Order 91 was already sent. You can offer a return with `createReturn(91)`."
- The same call with the same values is refused the second time.
- `cancelOrder` demands that the order was named or confirmed by the customer in this conversation.

## The same loop, as code
```
messages = [rules, question]
seen = set()
for round in range(8):
    answer = model(messages, tools)
    if answer.text: return answer.text
    for call in answer.calls:
        if (call.name, call.values) in seen: result = "Same call as before. Try something else or ask."
        elif not allowed(call, user):        result = "Not allowed. Possible: " + options(call)
        else:                                result = run(call, timeout=10)
        seen.add((call.name, call.values))
        messages.append(shorten(result, 2000))
return "I could not finish this. I hand over to a colleague."
```

Each line answers a question that interviewers ask: an end (8 rounds), no circles (`seen`), rights (`allowed`), a time limit, a limit for the size of the results, and an honest end.

## A good tool, a bad tool

| Bad | Good |
|---|---|
| `query(sql)` | `findOrders(customer_id, since)` |
| returns 300 fields | returns the 6 that matter |
| “error 409” | “Already sent. You can offer `createReturn(91)`.” |
| `update(id, data)` | `cancelOrder(id, reason)` |
| 60 tools at once | 5 to 15 that belong to the task |

Write the description as for a new colleague: what it does, when to use it, when **not**, and an example of the values.

**Size matters.** A tool that returns a list of 500 orders with 100 tokens each puts 50,000 tokens into the conversation, and sends them again in every further round. Return the newest ten and the sentence “490 more, narrow it down with a date”.

## When not to use the loop
If the question needs exactly one tool, call the tool yourself and give the result to the model. One round in place of two, half the time.

## Interview questions
**Describe three rounds of an agent.** Task: "Refund my broken lamp."

- **Round 1**: the model calls `findOrders(customer 12)`. The result: order 77, lamp, 40 euros, 5 days ago.
- **Round 2**: it calls `refund(order 77, 40)`. Your code checks: does the order belong to this customer? Is 40 below the limit? Has it already been refunded? Everything is fine, so it is carried out. The result: "refunded, number R-5".
- **Round 3**: the model has everything it needs and answers with text: "I have refunded 40 euros. You will receive them in 3 to 5 days."

**How do you design a good tool?** Think of a new colleague who knows only the description. Few tools, a clear name, one job for each. Describe every value and give an example. Return only what is needed, not 500 fields. Write error messages that help: not "error 400", but "The date must have the form 2026-05-31".

**The model calls a tool with wrong values. What do you do?** Check the values against a **schema** before you run anything. Return a clear error message as the result, and the model usually corrects itself. Limit the number of attempts. If the same error happens often, improve the description of the tool.

**When does the loop end?** When the model answers without a tool call, or at a limit: number of steps, tokens, money, or time.

**May several tools be called at the same time?** Yes, if they do not depend on each other. Three queries in one round save two rounds.
