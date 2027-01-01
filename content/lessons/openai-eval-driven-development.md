---
tags: ["eval", "grader", "golden set", "continuous evaluation"]
sources: [["Evaluation best practices", "https://developers.openai.com/api/docs/guides/evaluation-best-practices"]]
---

**OpenAI** recommends that developers write tests for AI functions early: **evals**. The idea is the same as with test-driven development, only that the answers here are not exactly the same each time.

## Why "it seems to work" is not enough
You change a sentence in the instructions because one answer was bad. This one is now better. But were ten others worse? Without a collection of test cases, you will not notice until customers complain.

## The steps
1. **Define the goal** so that you can measure it: "The answer names the right period for returns."
2. **Collect cases**: real questions, difficult ones from experts, and every mistake that has happened.
3. **Choose how to grade**: exact comparison, a piece of code, or a second model as a judge.
4. **Run, compare, improve.**
5. **Repeat with every change**, automatically.

A model as a judge works better if it has to choose between two answers or say "passed" or "failed" than if it gives marks from 1 to 10. And it has to be compared with people's judgement regularly.

One lesson about tools: OpenAI's own Evals product was closed on 30 November 2026. The method remains. So keep your test cases and graders in your own repository.

## Your first eval in one afternoon
1. Take 30 real questions from the logs, 10 difficult ones, 10 that must be refused.
2. Write next to each what a good answer **must** contain and what it must not. Two people, separately.
3. Compare. If the two of you agree on only 70% of the cases, the task is unclear. No model can solve it better than you can describe it.
4. Check with code whatever can be checked with code (number, format, source exists).
5. Only the rest goes to a model as a judge, one question each: "Does the answer name the period? yes or no."

**The most frequent error**: general marks such as "helpfulness 4.2 out of 5". They move with every change, and nobody knows why. Ten specific yes-or-no questions tell you **what** has become worse.

**What you can copy**: each complaint from a customer becomes a test case on the same day.

**What not**: 100% as a goal. If everything passes, the collection is too easy. Add cases until about 10 to 20% fail. See [statistics for evals](/lessons/statistics-for-evals).

## Interview questions
**Set up evals for a support bot, from nothing.** *Day 1*: take 50 real questions from the last weeks: 30 common ones, 10 difficult ones, 5 that the bot may **not** answer, and 5 in bad spelling. For each, write down what a good answer has to contain. *Day 2*: simple checks with code: is the right source mentioned, is there no invented link, is it short enough? *Day 3*: a model judges whether the answer is supported by the sources. Compare with your own judgement in 30 cases. *After that*: every change runs through all of them. Below a certain value, it does not go live. Each week, new real mistakes are added.

**How many cases do you need?** 50 good ones are enough for a start. To recognise small improvements reliably, you need several hundred: with 50 cases, one more correct answer is already 2 percentage points and may be chance.

**How do you avoid optimising only for the test?** Keep some cases secret that you use only rarely, and bring in fresh ones regularly.

**Which numbers do you watch after the launch?** Share of solved requests, handovers to people, thumbs up and down, cost and duration per conversation.
