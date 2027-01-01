---
tags: ["BM25", "dense retrieval", "reciprocal rank fusion", "cross-encoder"]
sources: [["Sentence Transformers: retrieve and re-rank", "https://www.sbert.net/examples/applications/retrieve_rerank/README.html"]]
---

A search by meaning is good, but it misses exact names and numbers. A search by words finds these, but it does not know that "car" and "vehicle" mean the same. **Hybrid search** uses both, and a **reranker** sorts the result again with care.

## The two searches
- **Dense** (with embeddings): finds similar meaning. The question "How do I get my money back?" finds "Refunds".
- **Sparse** (with words, usually **BM25**): finds exact words. It rates a word higher if it is rare. "XJ-4471" is found immediately.

## Combining the lists
The scores of the two searches cannot be compared. So **reciprocal rank fusion (RRF)** uses only the **place** in the list. Each result gets 1 / (60 + place) from each list, and the points are added.

Example: A is 1st and 3rd: 1/61 + 1/63 = 0.0323. B is only in one list, 1st: 1/61 = 0.0164. So A is in front, because both searches consider it good.

## Hybrid is not always better
"Can I send back a mug with my name on it?" In a small [measured example](/lessons/one-example-through-the-whole-rag-system), the search by meaning finds the right page on place 1. The search by words finds two wrong pages, because of the word "back". After merging, the right one is only on place 3. So hybrid search brings the right page **near** the top, and a reranker puts it in front. More about this in [hybrid retrieval](/lessons/hybrid-retrieval-when-words-and-meaning-disagree) and [reranking](/lessons/reranking-from-place-47-into-the-top-three).

## Reranking
In the normal search, the question and the text were turned into numbers **separately**. A **reranker** (cross-encoder) reads the question and a text **together**, and judges how well they fit. This is much more accurate, but slow. So you work in two steps: quickly find 100 candidates, then carefully choose the best 5.

## The question itself
"And what about the other one?" cannot be found. Let a small model first turn the question and the conversation into a complete question: "What is the notice period for the premium contract?"

## RRF, calculated once
Question: "error E-4012 when paying". Two searches, each with its own list:

| Document | Place words | Place meaning | Calculation (k = 60) | Total |
|---|---|---|---|---|
| A: "E-4012: card expired" | 1 | 9 | 1/61 + 1/69 | **0.0309** |
| B: "Payment problems" | 6 | 1 | 1/66 + 1/61 | **0.0315** |
| C: "E-4021 when paying" | – | 2 | 1/62 | 0.0161 |

B wins by a hair, although A is the right answer. RRF only knows **places** and not how sure a search was. The word search had an exact hit on a rare code here.

Two ways to repair it:
1. Give the word search more weight if the question contains a code, a number or a name (a simple pattern is enough): with weight 2, A gets 2/61 + 1/69 = 0.0473 and B 2/66 + 1/61 = 0.0467. A is in front.
2. Leave the order open here, and let a **reranker** read the first 20.

And C shows the danger of the meaning search: E-4021 and E-4012 look almost the same to it. Numbers, codes and article names are the reason why word search has not disappeared.

## Interview questions
**Why does vector search fail with part numbers?** A part number has no meaning that the model has learned. For it, XJ-4471 and XJ-4417 are almost the same. The word search compares the exact characters.

**What does a reranker do, and why not use it for everything?** It judges each pair of question and text individually with a model. For one million documents, this would be one million calculations per question. For 100 candidates, it takes a fraction of a second.

**In which order do you improve a RAG system?** Clean text, better pieces, hybrid search, reranking, and only then a larger model. Measure after each step.

**What is GraphRAG?** You first build a network of people, things and their relationships from the documents. This helps with questions that go across many documents. It costs much more to build.
