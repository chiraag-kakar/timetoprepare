---
tags: ["cross-encoder", "bi-encoder", "candidates", "recall ceiling"]
sources: [["Sentence Transformers: retrieve and re-rank", "https://www.sbert.net/examples/applications/retrieve_rerank/README.html"], ["Reranking with cross-encoders", "https://developers.openai.com/cookbook/examples/search_reranking_with_cross-encoders"]]
---

**The question.** Your search looks through 5 million passages in 50 ms. The right one is on place 47, but only the first three go into the prompt. How do you get it to the top without making the search slow?

## The short answer
Search in two steps. First, a **fast** method collects 100 candidates. Then a **careful** model reads the question together with each candidate, gives a score, and sorts again.

## Why the careful model is better
In a normal search by meaning, the question and the text are turned into numbers **separately** (a **bi-encoder**). The text was encoded long ago, when nobody knew the question. Everything it says has to fit into one list of numbers.

A reranker (a **cross-encoder**) gets both **together**: "Question: ... Text: ...". It can compare each word of the question with each word of the text. So it notices that a page contains all the right words but answers a different question.

It is like applying for a job. First somebody sorts by CV, quickly and roughly. Then you talk to the best ones. Nobody would interview all 5 million.

## The design

```diagram
q (0,0) Question
s (1,0) Fast search
c (2,0) 100 found
r (3,0) Reranker
t (3,1) Best 3
m (2,1) Model
q -> s
s -> c
c -> r
q -> r
r -> t
t -> m
```

1. Fast search, with [words and meaning](/lessons/hybrid-retrieval-when-words-and-meaning-disagree): 100 candidates.
2. The reranker judges 100 pairs of question and text, all in one batch.
3. The best three to five go into the prompt.
4. If even the best score is low, say "I did not find anything".

## The numbers
A passage has about 300 tokens. 100 passages are 30,000 tokens to read for each question. On a graphics card, this takes a fraction of a second. For all 5 million passages, it would be 1.5 billion tokens per question. So the first step is not a stopgap. It is what makes the second one possible.

| Candidates | Chance that the right one is among them | Work for the reranker |
|---|---|---|
| 20 | lower | small |
| 100 | good | 5 times as much |
| 500 | hardly better | 25 times as much |

Measure this curve with your own questions and stop where it becomes flat.

## The limit that many overlook
A reranker can only **sort**. If the right document is on place 300 and you fetch 100, it is lost, and no reranker brings it back. The share of questions with the right document among the candidates is the **upper limit** for everything that follows. So look at this number first. If it is 70%, improve the search or the cutting of the documents, and not the reranker.

## What you decide
- **Which model?** A small, specialised one is fast and often enough. A large language model can also sort, and better in difficult cases, but it is slower and more expensive.
- **How long are the passages?** Many rerankers cut off long texts without a warning. Then the important sentence at the end is never read.
- **Other signals**: the date, how official a source is, clicks. Calculate them **after** the reranker, as a separate step that everybody can understand.

## When something fails
- **It takes too long.** Set a limit of, for example, 200 ms. If it is exceeded, use the order of the first search.
- **Five results say the same thing.** The best five are copies of one page. Remove near copies before you fill the places.
- **After an update it became better, but only in English.** So test separately for each language.

## Interview questions
**How do you prove that it helps?** Take 200 questions with known right passages. Compare before and after: how often is it among the first three? In addition, look at the time. An improvement such as from 71% to 88% for 80 ms is usually worth it.

**Could you save the reranker by giving the model all 100 passages?** It would be possible, but 30,000 tokens per question cost money and time, and important things in the middle are overlooked more easily. See [context compression](/lessons/context-compression).

**Can you store the results?** Yes, for frequent questions, with the question, the rights and the version of the documents as the key.

**Why does it help especially with the mug in the shop example?** The search by words put two wrong pages in front, because of a common word. A model that reads both texts together sees that one is about money and the other about personalised cups. The [example](/lessons/one-example-through-the-whole-rag-system) shows the lists.
