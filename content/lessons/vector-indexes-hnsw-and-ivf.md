---
tags: ["HNSW", "IVF", "product quantization", "ANN", "recall"]
sources: [["HNSW", "https://arxiv.org/abs/1603.09320", "2016"]]
---

You have millions of embeddings and want to find those that are nearest to a question. If you compare with each one, the result is exact but slow. A **vector index** makes it fast, and accepts that it occasionally misses one. This is called approximate nearest neighbour search (**ANN**).

## HNSW: a network with levels
Think of a journey. First you take the plane to the right country, then the train to the right city, then you walk to the house. **HNSW** is built like this:

- On the **top level** there are only a few points with long connections.
- On each level below there are more. At the bottom are all points, connected with their near neighbours.

The search begins at the top. It always goes to the neighbour that is closest to the question. If no neighbour is closer, it goes down one level. So it needs only a few hundred comparisons for millions of points. It is fast and accurate, but needs a lot of memory.

Two settings: **M** is the number of neighbours of each point. **ef** is the number of candidates that are kept in view while searching. Higher values are more accurate and slower.

## IVF: groups
All vectors are divided into groups, for example 1,000. A search compares the question first with the centre of each group, and then searches only in the nearest 10. This needs less memory. **Product quantization** additionally compresses each vector.

## The answer that is always there
A vector index always returns the nearest neighbours, even if nothing fits. In a [measured example](/lessons/one-example-through-the-whole-rag-system), a question without any answer reached a similarity of 0.40, while a right answer to another question had only 0.30. So a fixed limit for the score does not work. The step that reads the passages must be allowed to say "nothing fits".

## Recall against time, with numbers
A million vectors with 768 numbers of 4 bytes: 3 GB. Comparing with all of them takes about 100 ms on one core, and is **exact**. HNSW with different values for `ef`:

| ef | Time | Recall at 10 |
|---|---|---|
| 20 | 0.3 ms | 85% |
| 100 | 1 ms | 97% |
| 400 | 4 ms | 99.5% |

The numbers are an example, but the curve always looks like this: the last per cent is the most expensive one. Measure your own with 200 questions, for which you calculate the exact answer once.

**The filter that finds nothing.** "Similar documents, but only from customer 812." He owns 0.1% of the data.

1. The index supplies the 100 nearest ones, and afterwards you filter.
2. On average, 0.1 of them belong to customer 812. The result: empty, although he has 1,000 documents.

Solutions: filter **during** the search (many databases can do this), or an own small index per customer. For 1,000 documents, you do not need any index: comparing with all takes 0.1 ms and is exact.

And below about 50,000 vectors in total, ask first whether you need an index at all.

## Interview questions
**How does HNSW work?** See above: a graph with several levels, from rough to fine.

**pgvector or a special vector database?** If you already use PostgreSQL and have up to a few million vectors, pgvector is enough. Your data, rights and transactions remain in one place. A special database is worth it with very many vectors, very many requests or special filters, and when you have measured that you need it.

**How do you search only in the documents that this user may see?** With a filter **during** the search. If you filter afterwards, it can happen that all of the 10 best results are forbidden and nothing is left. If you filter very strictly before, the network of HNSW can fall apart. Good systems combine both. For a few large customers, a separate index for each one is often the simplest and safest way.

**Cosine or dot product?** For vectors of length 1, both give the same order. Use what the embedding model was trained with.
