---
tags: ["trace", "span", "prompt caching", "model routing", "semantic cache"]
sources: [["OpenTelemetry: traces", "https://opentelemetry.io/docs/concepts/signals/traces/"]]
---

An LLM application in operation raises three questions every day: what does it cost, how fast is it, and why was this answer bad? You can only answer them if you record what happens. This page shows how.

## Traces
A **trace** is the record of one complete request. Each step in it (a search, a model call, a tool) is a **span** with input, output, number of tokens, duration and price. It looks like this:

```
Request "Where is my parcel?"          4.1 s   0.021 $
  search documents                     0.3 s
  model call 1  (6,200 tokens in)      1.6 s   0.012 $
  tool getOrder                        0.4 s
  model call 2  (6,500 tokens in)      1.8 s   0.009 $
```

You can see immediately that most of the money goes into the long input. Give each prompt a **version number**, and store it in the trace. Then you can connect a bad day with a change.

## The number for the management
Do not show the cost per call, but the cost per **solved** task, including the people who take over the rest. [Choosing a model](/lessons/choosing-a-model) has a table with this calculation. If the bill rises although the traffic is the same, first look at the share of tokens read from the [prompt cache](/lessons/prompt-caching).

## One bad answer, traced
A customer complains: "The assistant invented a return period of 60 days." The trace for this question:

| Step | Time | What it says |
|---|---|---|
| Search | 180 ms | 5 pieces, the best 0.62 (usually 0.85) |
| Rerank | 90 ms | place 1: "Returns 2023", 60 days |
| Model v14, prompt v31 | 2.1 s | "You have 60 days" |
| Check of sources | 5 ms | passed: it is in the document |

So the model was right. The **document** was outdated. The current one (30 days) was missing in the index: the nightly job had been failing for 6 days, and nobody had an alarm for it.

Without the trace, somebody would have "improved" the prompt.

**From one case to a rule**
1. Repair the job, with an alarm "newest document older than 48 hours".
2. Add the question to the test set.
3. Search all traces: best hit below 0.7 **and** an answer was given. 212 cases last week. This becomes a graph.

**What belongs in every trace**: versions of the prompt, model and index, the pieces found with their values, tokens, price, and what the user did afterwards. Mask names and numbers before storing, and delete after 30 days.

## Interview questions
**The LLM bill has doubled. How do you find the reason?** Break the cost down step by step: 1. More requests, or more cost for each request? 2. Which function, which customer, which model? 3. If each request became more expensive: more input tokens (longer history, more chunks), more output tokens, or more calls (an agent in circles, retries)? 4. Did the prompt cache stop working, because somebody changed the beginning of the prompt? 5. Compare the date with the list of changes. Then: limits per user, smaller model for simple questions, fewer chunks, a limit for the output.

**How do you halve the response time of a chatbot?** Measure first where the time goes. Then: **stream** the answer, because people feel the first word and not the last. Run independent steps at the same time. Shorten the prompt and use prompt caching. Use a faster model for simple steps. Let it answer more briefly, because the time grows with each output token.

**Which number is most important for the cost?** Cost per **solved task** and not per call. A cheap model that needs five attempts is not cheap.

**What is a semantic cache?** It returns the stored answer if a similar question was asked before. Fast, but risky: "Where is my order?" has a different answer for each person. Use it only for general questions.

**What do you set alarms for?** Error rate, 95th percentile of the response time, cost per hour, share of refused answers, and share of handovers to people.
