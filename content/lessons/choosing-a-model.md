---
tags: ["benchmark", "latency", "context length", "open weights", "routing"]
sources: [["RouteLLM", "https://arxiv.org/abs/2406.18665"]]
---

There are many models, and a new one appears almost every week. You need a method and not a favourite.

## The method
1. **Collect test cases** from your real task, 50 to 200, with good answers.
2. Begin with the **best** model you can get. If even this one fails, the problem is the task, the prompt or the data, not the model.
3. Then try **smaller** ones, until the quality falls below your limit. Take the last one that passed.
4. Check again when a new model appears.

## What you compare
- **Quality** on your own cases. Public rankings only tell you which models are worth trying.
- **Speed**: time to the first word, and tokens per second.
- **Price per solved task**, including retries.
- **Abilities**: length of the context, tools, pictures, your languages.
- **Data**: where is it processed, and how long is it stored?

You do not have to use only one. A small model sorts and extracts, and a large one takes over the difficult cases.

## One workload, three choices
A worked example. **The numbers are invented**, to show the calculation. Put in your own from your tests. The task: 10,000 questions from customers a day. If the model cannot solve one, a person takes over, and this costs 4 dollars.

| | Small model | Large model | Router (30% to the large one) |
|---|---|---|---|
| Solved in the test | 78% | 91% | 89% |
| 95th percentile of the time | 1.2 s | 4.5 s | 4.1 s |
| Cost per request | 0.002 $ | 0.020 $ | 0.0074 $ |
| Cost per **solved** request, model only | 0.0026 $ | 0.022 $ | 0.0083 $ |
| Cost per request **with the person** | 0.88 $ | **0.38 $** | 0.45 $ |

The last row is calculated like this: cost of the model + share of unsolved ones · 4 dollars. Small: 0.002 + 0.22 · 4 = 0.88.

**What follows from this?** Per request, the small model is ten times cheaper. For the company, it is more than twice as expensive. What costs money here is not the model but the unsolved question.

Now the same models for a different task: suggesting headings. If a suggestion is bad, somebody ignores it, and this costs about 1 cent. Then the small one costs 0.004 and the large one 0.021. Now the small one wins clearly.

The border lies at (0.020 − 0.002) / (0.91 − 0.78) = **14 cents**. If a failure costs you more than that, take the large model. If less, take the small one.

- **Routing** is worth it if many requests are easy **and** you recognise them reliably. In the example, it is almost as good as the large model at a third of its price. See [model routing](/lessons/model-routing).
- **Handing over to a person** is worth it at once if a mistake is expensive or cannot be undone: refunds, contracts, health. Then what counts is that the model notices when it is unsure.

## The change that failed after two weeks
A team changes to a cheaper model. In the test with 200 cases: 91% against 92%. Price: one third. Everybody agrees.

After two weeks, the cost per **solved** case is higher than before. What happened?

| | Before | After |
|---|---|---|
| Price per call | 3 cents | 1 cent |
| Calls per case | 1.2 | 2.1 (more follow-up questions) |
| Solved without a person | 80% | 74% |
| A person costs | 4 dollars | 4 dollars |
| **Per 100 cases** | 3.60 + 80 = **83.60 $** | 2.10 + 104 = **106.10 $** |

The price of the model was never the important number. The 6 points that go to a person cost 24 dollars per 100 cases. The saving was 1.50.

Why did the test not show it? The 200 cases were **single** questions. The new model is worse at the third question in a row.

So: test with complete conversations, calculate up to the solved case, and first let both run next to each other for a week, with 10% for the new one. And write down how you get back: keep the old version ready, with its own prompt, because a prompt seldom fits both.

## Interview questions
**How do you choose between two models for a product?** Run both on the same test cases, without knowing which answer is from which. Compare the quality, 95th percentile of the time, and the price per solved task. Then read the cases in which they differ. Often one is better at one kind of question and the other at another. If they are equally good, take the cheaper one.

**Open weights or an API?** An API is the simpler start: no own graphics cards, and better models arrive by themselves. Open weights are worth it if data must not leave your company, if the volume is very large and steady, or if you want to train the model yourself. Calculate honestly: graphics cards cost money even when nobody asks, and somebody has to operate them.

**A new model comes out. What do you do?** Run the tests, and read what has become worse. Try simpler prompts, because old tricks can harm new models. Then switch over a few per cent of the users, and compare.

**Why fix the version of a model?** A silent update can change its behaviour overnight. Fix the version, and change it on purpose after a test. Keep all calls behind **one function** in your code. Then changing is easy.
