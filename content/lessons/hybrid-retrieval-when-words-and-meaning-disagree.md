---
tags: ["BM25", "embeddings", "reciprocal rank fusion", "recall"]
sources: [["Sentence Transformers: retrieve and re-rank", "https://www.sbert.net/examples/applications/retrieve_rerank/README.html"]]
---

**The question.** Support staff type what the customer says: "E42, card declined". The manual uses other words, but the code is the same. Design the search.

## The short answer
Ask twice at the same time: once by **words**, once by **meaning**. The code E42 is found by the words. "Card declined" and "payment failed" are connected by the meaning. Then merge the two lists by **rank**, and not by score.

## The design

```diagram
q (0,0) Question
k (1,0) By words
v (1,1) By meaning
f (2,0) Merge ranks
r (3,0) Rerank
p (2,1) Rights, date
q -> k
q -> v
k -> f
v -> f
f -> r
p -> k
p -> v
```

1. Filter first: which documents may this person see, and which are still valid? Both searches get this filter.
2. **By words** (BM25): rare words count more. "E42" is rare, so it counts a lot.
3. **By meaning**: the embedding of the question is compared with those of the passages.
4. Merge both lists, take the best 50, and let a [reranker](/lessons/reranking-from-place-47-into-the-top-three) put them in order.

## Merging two lists
A BM25 score of 3.66 and a similarity of 0.45 cannot be compared. It is like points in football and in tennis. So use only the **place**: each list gives 1 / (60 + place), and the points are added. This is called **reciprocal rank fusion** (RRF).

## What I measured
Ten short documents of an invented shop, with real scores from BM25 and from a small English embedding model. The [complete example](/lessons/one-example-through-the-whole-rag-system) shows all the documents. The number is the place of the right document.

| Question | By words | By meaning | Merged |
|---|---|---|---|
| E42, card declined | 1 | 1 | 1 |
| Do you sell a sofa? (the text says "couch") | **not found** | 1 | 1 |
| Can I send back a mug with my name on it? | **not found** | 1 | **3** |

The last row is a surprise. The search by meaning was right. The search by words found two **wrong** pages, because "back" appears in them. In the merged list, these two were in both lists, and the right one only in one. So merging made it **worse**.

This is normal. Hybrid search makes sure that the right document is **somewhere near the top**. It does not promise that it is first. That is the job of the next step.

## What you decide
- **How many from each list?** Rather too many: 50 to 100. What is missing here is missing for good.
- **Equal weight?** Begin with it. If your users mostly type codes, give the words more weight, but only if your test questions show that it helps.
- **How to cut words?** "E-42", "E 42" and "e42" should be the same. This small detail in the word index often brings more than a new embedding model.

## When something fails
- **A search has a time-out.** Answer with the other list alone, and write it into the log.
- **The two indexes differ.** A document was deleted in one but not in the other. Feed both from the same stream of changes, and compare the number of documents every night.
- **Nothing really fits.** The search by meaning **always** returns something. So an empty result has to be a decision of its own. See the question about Norway in the [example](/lessons/one-example-through-the-whole-rag-system).

## Interview questions
**Why not only embeddings, with a better model?** Codes, names and article numbers carry no meaning that a model could learn. And a new code from yesterday appeared in no training. The word index knows it immediately.

**Why 60 in the formula?** It makes sure that place 1 does not count overwhelmingly more than place 5. The value comes from experiments and is not a law of nature. The results change little between 20 and 100.

**How do you measure whether hybrid search is worth it?** With **recall**: for how many test questions is the right passage among the first 50? Compare words alone, meaning alone and both. Do not look at the final answers yet, because there other things have an influence.

**Where do you filter by rights: before or after?** Before, inside both searches. If you filter afterwards, 48 of 50 results may disappear, and the person sees two, although there were better ones.
