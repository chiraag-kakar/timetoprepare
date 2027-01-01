---
tags: ["router", "cascade", "escalation", "cost per solved task"]
sources: [["RouteLLM (ICLR 2025)", "https://arxiv.org/abs/2406.18665", "2024"]]
---

**The question.** An assistant for programmers gets everything from "fix this typo" to "why do these two threads hang?". One model for everything is either too weak or too expensive. Design the choice.

## The short answer
Three layers, from cheap to expensive: **rules** for what is obvious, a small **classifier** for the rest, and a **check** that passes on to the large model when the small one fails. Behind it stands a set of test cases that shows how often the choice is wrong.

## The two ways

**Decide first (router).** Something small looks at the request and chooses the model. Fast, and only one model works. But it has to judge how hard a question is without having solved it.

**Try first (cascade).** The small model answers. A check decides whether this is good enough. If not, the large one begins again. This is safer if you **can** check the result: does the code compile, do the tests run, is the JSON valid? In exchange, hard questions take longer, because they are done twice.

```diagram
q (0,0) Request
r (1,0) Rules
c (2,0) Classifier
s (3,0) Small model
l (3,1) Large model
k (2,1) Check
q -> r
r -> c
c -> s
c -> l
s -> k
k -> l
```

## The numbers
The small model costs 1 unit per request, the large one 10. 70% of the requests are easy.

| | Cost per request |
|---|---|
| Everything to the large model | 10 |
| Router: 0.7 · 1 + 0.3 · 10 | **3.7** |
| Cascade: 1 + 0.2 for the check + 0.3 · 10 | **4.2** |

The cascade is a little more expensive, but it does not have to guess. Research on trained routers reports savings of more than half on public tests, with about the same quality. Your own share of easy questions decides what you get.

## What the choice may look at
- **The task**: summarising, sorting and extracting are easy. Planning, proving and finding errors across several files are hard.
- **The risk**: anything with money, medicine or law goes to the strong one, however simple it sounds.
- **The length** of the text, and whether tools are needed.
- **What happened before**: if the user asks the same thing again, the first answer was not good enough. So go up.

The length of the **question** says little. "Why is this slow?" has four words and may be the hardest question of the day.

## Two kinds of mistakes
- **Too weak**: the answer is bad. Nobody tells you. This is the dangerous one.
- **Too strong**: you paid too much. You see it on the bill.

So set the limit on the safe side. To find it, run 300 real requests on **both** models, let somebody judge them, and calculate for each limit: how much do we save, how much quality do we lose?

## When something fails
- **Changing in the middle of a conversation.** The new model has nothing in its [cache](/lessons/prompt-caching) and has to read everything again. This can cost more than you save. Choose per conversation or per task, and not per message.
- **The router fails.** Then everything goes to a default model. Decide beforehand which one, and whether it can carry the load.
- **A new version of the small model** shifts the border. So the test set runs with every change.

## Interview questions
**How do you train the classifier?** With your own logs. Run a sample on both models and mark where the small one was good enough. A small text model on this data is often enough. Begin with rules, and only train when you can see what they miss.

**How do you notice in operation that it chooses badly?** Send 1% of the easy requests to the large model as well and compare. Watch how often people ask again, correct or give up, separately for each model.

**Can the user choose?** Yes, a switch "think longer" is honest and helps. But most people never touch it, so the standard has to be good.

**Is it worth it for a small product?** Often not. With 1,000 requests a day, a router costs more in maintenance than it saves. First take one good medium model.
