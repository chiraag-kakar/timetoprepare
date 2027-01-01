---
tags: ["vector", "cosine similarity", "contrastive training", "re-embedding"]
sources: [["Sentence-BERT", "https://arxiv.org/abs/1908.10084", "2019"], ["Sentence Transformers: retrieve and re-rank", "https://www.sbert.net/examples/applications/retrieve_rerank/README.html"]]
---

**The question.** A furniture shop has 10 million products. People search for "sofa", and many texts say "couch". Design the part that connects the two, and its operation.

## The short answer
A model turns each text into a long list of numbers, an **embedding**. Texts with a similar meaning get similar numbers. Then "find something similar" becomes "find the nearest point", and a computer can do that very quickly.

## Where the meaning comes from
Nobody tells the model that a sofa is a couch. It has seen millions of texts in which both words appear in the same surroundings: *sit on the ..., a grey ..., the ... in the living room*.

For search, it is trained further with **pairs**: a question and a text that answers it. The training pulls matching pairs together and pushes others apart. So the model does not learn what words mean, but **what belongs together**.

## What I measured
"Sofa", compared with other words in a small English model from the open-source package EnergeticAI. Each embedding has 512 numbers.

| Compared with | Similarity |
|---|---|
| couch | **0.67** |
| invoice | 0.49 |
| table | 0.45 |
| comfortable seat for three people | 0.38 |
| error code | 0.24 |

"Couch" is clearly in front. But "invoice" is higher than "table", and a good description of a sofa is lower than both. Two lessons:

- **The number itself says little.** Only the order for one question counts, and also this only roughly.
- **Single words are difficult.** Whole sentences give the model more to work with.

## The design

```diagram
p (0,0) Products
m (1,0) Embed model
v (2,0) Vector index
q (0,1) Question
n (3,0) Nearest ones
e (1,1) Same model
p -> m
m -> v
q -> e
e -> v
v -> n
```

1. Put together a text for each product: name, category, material, description. What is not in this text cannot be found.
2. The model turns it into numbers. Store the **version of the model** next to them.
3. The question goes through **the same** model.
4. The index finds the nearest neighbours. How this works for millions is explained in [vector indexes](/lessons/vector-indexes-hnsw-and-ivf).

## The numbers
10 million products · 1,024 numbers · 4 bytes = **41 GB**. With 1 byte per number, it is 10 GB, with little loss. This fits into the memory of one machine.

If the model manages 1,000 texts per second, the first run takes 10,000 seconds, so almost three hours. Plan for this, because it will happen again.

## The part that is forgotten: a new model
Numbers from two models cannot be compared. It is like two maps with different scales. If you change the model, you have to calculate **everything** again:

1. Create a second index with the new model, next to the old one.
2. Write new products into both.
3. Calculate the old ones in the background.
4. Compare both with your test questions.
5. Switch over, first for a few users. Keep the old one for a week.

## When something fails
- **The results suddenly become absurd.** Somebody updated the model for the questions, but not for the products. Let the service refuse if the versions differ.
- **An article number is not found.** It has no meaning. This is what the search by words is for, so use [both](/lessons/hybrid-retrieval-when-words-and-meaning-disagree).
- **A product was changed, but the search shows the old one.** Calculate again with each change, through a queue.

## Interview questions
**Larger embeddings are better, right?** Up to a point. Double the length means double the memory and slower searching. Some models are trained so that you can cut off the end of the list and lose only a little. Test whether 512 numbers are enough for you.

**How do you improve it for your shop?** With what people do. A search for "sofa" and a click on a product is a pair. With some ten thousand of them, a general model can be adapted. But first repair the product texts, because that is cheaper.

**Your shop sells in five languages.** Use a model that was trained for several languages. Then "Sofa", "sofá" and "couch" lie close together, and one index is enough. Test each language on its own.

**How do you explain it to a manager?** It is like a very large library in which books on similar topics stand next to each other, even if they have completely different titles.
