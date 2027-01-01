---
tags: ["golden set", "LLM-as-judge", "faithfulness", "context recall", "regression"]
sources: [["Evaluation best practices", "https://developers.openai.com/api/docs/guides/evaluation-best-practices"], ["Adding error bars to evals", "https://arxiv.org/abs/2411.00640"]]
---

A normal test checks whether 2 + 2 is 4. A language model may answer in a hundred ways, and many of them are good. **Evals** are tests for such systems. Without them, you cannot know whether a change improves anything.

## The three parts
1. **A set of real cases** (the **golden set**). 50 to 200 questions from real use, including difficult ones and ones that must be refused.
2. **The expected result** for each case.
3. **A way to judge**:
   - With **code**, whenever possible: is the JSON valid? Is the amount right? Does the link exist?
   - With **people**: accurate but expensive.
   - With **a second model** (LLM as a judge), for everything in between.

How do you begin? Read 100 real conversations and write down what was wrong. Group the mistakes. Write tests for the largest groups. This is better than any ready-made metric.

## Search and answer, measured separately
Take the question "Do you deliver to Norway?" to a shop whose documents only mention Germany and Austria. The search returns the page about delivery, and there is nothing better. So the search was right. If the model now answers "yes, in two to four days", the **answer** is wrong. One common number for both would hide this.

Your test set needs four kinds of questions: with a clear answer, with an **old** version next to the new one, with a document that this person **may not see**, and **without** an answer. The page [One example through the whole RAG system](/lessons/one-example-through-the-whole-rag-system) shows all four with their results.

## Is the difference real?
Version A passes 88 of 100 cases, version B 92. Is B better? Perhaps not. With 100 cases, the uncertainty is about ±6 percentage points. [Statistics for evals](/lessons/statistics-for-evals) shows how to calculate this, and how a comparison case by case needs far fewer examples.

## A test set in an afternoon
1. Take 60 real questions from the log, and not invented ones. Invented ones are too polite.
2. For each: the right answer, or what **must** and what must **not** be in it.
3. Mark the kind: easy, several documents, old version, not answerable, attack.
4. Put 15 aside that you never look at while improving.

**Judge the judge.** Let two people and the model grade the same 50 answers. If the people agree in 90 % and the model with them in only 70 %, it is not ready yet. Give it a clear question with yes or no (“Is every statement in the source?”) in place of a mark from 1 to 10.

**What you must not do:** publish because the average rose. Look at the cases that got **worse**. Three new mistakes with refunds weigh more than ten nicer sentences.

## Interview questions
**How do you evaluate a RAG system?** Separately for the two parts. **Search**: was the right passage found (**context recall**)? Was there much unnecessary text (**context precision**)? **Answer**: does everything in it come from the passages (**faithfulness**)? Does it answer the question (**relevance**)? In this way, you see at once where the problem is.

**How do you know that you can trust an LLM judge?** Let people judge 100 cases too, and compare. Only if they agree often enough can you use it for thousands. Ask for "passed or failed" with a reason, and not for a score from 1 to 10. Pay attention to known weaknesses: judges like long answers, and prefer the first of two options. So change the order.

**Your change made the demo better. Do you publish it?** Not yet. A demo is one case. Run all the cases, compare with the old version, and read those that have become worse. Then give it to a few per cent of the users and watch.

**How do you evaluate an agent?** Look at the result (was the task completed?) and at the way: the right tool, the right values, no unnecessary steps, and no forbidden action.

**Offline or online?** Both. Before each change, run the fixed set of tests. Afterwards, watch real use: thumbs, corrections, handovers to people, and a sample that somebody reads.
