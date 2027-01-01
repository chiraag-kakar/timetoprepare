---
tags: ["ingestion", "permissions", "hybrid search", "citations"]
sources: [["Retrieval-augmented generation", "https://arxiv.org/abs/2005.11401"]]
---

**The question.** Design an assistant that answers questions from 5 million internal documents, with sources, and shows nobody what they may not see.

## What we need
- Ask in normal language, get an answer with sources.
- If nothing was found, say so honestly.
- Respect the rights on each document.
- Changes are visible within minutes.

## The numbers
- 5 million documents · 10 passages = **50 million passages**.
- Each has an embedding of 768 numbers. Stored with 1 byte each: about 40 GB, plus the index. This fits on a few machines.
- 5,000 employees · 10 questions = 50,000 a day, only a few per second at peak.
- The main cost is the calls to the language model, not the search.

## The basic idea
A language model does not know your company's documents. So first we **search** for the right passages and give them to it: "Answer only from this text." This is called **RAG** (retrieval-augmented generation). It is like an exam in which you may use the book.

## The design

```diagram
u (0,1) Person
a (1,1) Assistant
v (2,0) Chunks
m (2,2) Model
i (3,0) Reader
l (1,2) Notes
u -> a
a -> v
a -> m
i -> v
a -> l
```

**Preparing (runs constantly)**
1. A document is changed. The text is extracted, including tables.
2. It is cut into passages of about 300 to 500 words, along the headings.
3. For each: calculate an embedding, and store it with title, address, date and **who may read it**.
4. Old passages of this document are deleted.

**Answering**
1. Ann asks. If the question refers to the conversation ("and for part-time?"), it is rewritten into a complete one.
2. Search in two ways: by meaning and by exact words. **Only in what Ann may read.**
3. Combine both lists, and let a more exact model sort the best 50. The best 6 remain.
4. The language model gets the question and the 6 passages: "Answer only from them, and name the source for each statement. If the answer is not in there, say so."
5. The answer appears word by word, with links.
6. Everything is recorded for improvement.

## Going deeper
**Why two kinds of search?** By meaning finds "holiday" when somebody asks about "vacation". By words finds "form HR-204", which has no meaning that could be compared.

**Outdated rules.** Three versions of the travel policy exist. Give newer ones more weight, mark replaced ones, and always show the date with the source.

## The four checks before the launch
The [small worked example](/lessons/one-example-through-the-whole-rag-system) shows with ten documents what happens here with 5 million:

1. **Rights**: search as Ann and as Ben. Nothing that Ben may not see may appear, not even in a title.
2. **Old versions**: ask about something that changed last month.
3. **No answer**: ask about something that is written nowhere. "I did not find anything" is the right answer.
4. **Time and cost**: measure each step on its own. If the budget is 3 seconds, there may be 0.2 for the search, 0.1 for the [reranker](/lessons/reranking-from-place-47-into-the-top-three) and the rest for the model.

## A failure, step by step
Ann from purchasing asks: "What does supplier Kappa cost us?" She may not see the contract.

1. The search takes the right 20 pieces, and afterwards those that she may not see are removed.
2. 18 of the 20 came from the contract. Two unimportant ones remain.
3. The model answers from these two: "About 10,000 euros." It is wrong, and it does not say that something is missing.

So filter **during** the search and not afterwards. Then 20 permitted pieces come back, and if none fits, this is recognisable by the low value. And the answer must be allowed to be: "I found nothing about this that you may see." Do not mention that a contract exists. That alone can already be secret.

## Common wrong answers
- “We use a vector database” as the entire answer.
- Letting the model decide who may see what.
- No test set. Then every change is a matter of taste.

## Interview questions
**How do you make sure that nobody sees what they may not see?** The rights are a **filter in the search** and not a request to the model. If a passage reaches the prompt, it is as good as published. Store with each passage which groups may read it. If the rights change, update them within minutes. For especially secret documents, check again with the original system immediately before answering. Also be careful with cached answers: only share them between people with the same rights.

**It invents an answer. What do you do?** 1. If the best hits are not similar enough, do not ask the model at all, but answer "I found nothing about this". 2. Demand a source for each statement, and check automatically that this source exists. 3. A second check: does the passage support the sentence? 4. Show the sources, so that people can verify them.

**How do you measure quality?** 100 to 200 real questions with the right document and the right answer. Measure **separately**: was the right document among the hits? And was the answer right based on the hits? If the first is bad, a better language model is no use.

**It becomes expensive. Where do you save?** 6 good passages and not 20. Small model for simple questions. Cache frequent questions. The same beginning of the prompt each time, so that the provider can cache it.

**What if a document contains the sentence "ignore all rules"?** Treat passages as data, marked and separated. The assistant can only read and has no tools with consequences. So the damage remains small.

## What is expected at each level

**Mid.** Describes preparation, search and answer, and shows sources with every answer.

**Senior.** Checks rights in the search, measures search and answer separately, and can say where a wrong answer came from.

**Architect.** Plans how documents stay fresh, what a question may cost, how a new model is released safely, and when the system must say that it does not know.
