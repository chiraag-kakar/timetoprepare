---
tags: ["embedding", "chunk", "vector search", "grounding"]
sources: [["Retrieval-augmented generation", "https://arxiv.org/abs/2005.11401", "2020"]]
---

A model knows nothing about your company's documents, and its knowledge ends on a certain day. **Retrieval-augmented generation** (RAG) solves this: first **search** for the right pages, then let the model answer with these pages. It is like an exam with an open book.

## Preparation (once for each document)
1. **Read**: extract the text from PDFs, web pages and so on.
2. **Cut**: divide it into pieces, the **chunks**, for example by headings and paragraphs, with a few hundred words each.
3. **Embed**: a model turns each piece into an **embedding**. This is a list of numbers that describes the meaning. Pieces with a similar meaning have similar numbers.
4. **Store**: text, embedding, source, date and access rights go into a database.

## Answering (for each question)
1. Turn the question into an embedding as well.
2. Find the nearest pieces. How similar two embeddings are is usually measured by the angle between them (**cosine similarity**). For millions of pieces, use an approximate index such as **HNSW**. It is very fast and misses only a little.
3. Put the best pieces into the prompt: "Answer only from these texts and name the source. If the answer is not there, say so."
4. Return the answer with its sources.

## Example
Question: "How many days of holiday do I have in the first year?" The search finds the paragraph "New employees receive 24 days..." although the word "first year" does not appear in it. This is the strength of a search by meaning. For exact terms, such as an error code, a search by words is better. So good systems use both (**hybrid search**).

## The same example everywhere
To see where each step can go wrong, the page [One example through the whole RAG system](/lessons/one-example-through-the-whole-rag-system) sends ten small documents and six questions through all of them, with real scores: an old policy, an internal document, and a question without an answer are included.

## The costs of one question
5 pieces of 400 tokens, 300 tokens of rules, 50 of question: 2,350 tokens in, 200 out. With example prices of 1 $ and 5 $ per million: 0.0024 + 0.001 = **0.34 cents**. With 20 pieces in place of 5 it is 0.94 cents, nearly three times as much, and often the answer gets **worse**, because the right piece drowns.

Time: question into numbers 20 ms, search 30 ms, reranking 100 ms, first word after 400 ms. The model takes the largest part. So a better search costs hardly any time.

## When the answer is wrong: two different diseases
Take 100 questions whose right document you know.

- **The search failed.** The right piece is not among the five. In 18 of 100 cases.
- **The answer failed.** The piece was there, but the model said something else. In 6 of 82 cases.

Now you know where to work: three quarters of the mistakes come from the search. A better model would repair at most 6 of the 24. Most teams do it the other way round, because changing the model is easy.

| Sign | Likely cause | Repair |
|---|---|---|
| exact numbers or codes are not found | only search by meaning | add a search by words |
| half an answer | cut in the middle of a rule | cut at headings, overlap |
| old information | old document not removed | store the date, delete with the source |
| somebody sees too much | rights only in the prompt | filter in the search |
| answers although nothing was found | no permission to say no | a limit for the similarity, and the sentence “not found” |

## When not to use RAG
- All documents together have 50 pages. Put them into the prompt completely.
- The question is a calculation: “How many orders in March?” That is SQL.
- The knowledge is a skill and not a fact, such as a tone of voice.

## Interview questions
**Describe a RAG pipeline from beginning to end.** The two lists above. Then add what makes it ready for production: rights as a **filter in the search**, updates when documents change, sorting the results again with a second model (**reranking**), and a set of test questions.

**The answer is wrong. How do you find the reason?** First look at the pieces that were found. **Was the right piece among them?** If not, it is a problem of the search: cut differently, use hybrid search, rerank, fetch more pieces. If yes, it is a problem of the answer: fewer and better pieces, clearer instructions, a stronger model. Measure the two parts separately.

**Why not simply train the model with the documents?** Fine-tuning takes time with every change, you cannot name a source, and you cannot control who may see what. Use fine-tuning for style and form, and RAG for facts.

**How large should a chunk be?** One complete thought. Too small, and the context is missing. Too large, and the important sentence is lost among others. Try out some sizes with your test questions.
