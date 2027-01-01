---
tags: ["hybrid retrieval", "reranking", "citations", "freshness"]
sources: [["Perplexity and Vespa", "https://vespa.ai/perplexity/"], ["Perplexity: architecting an AI-first search API", "https://research.perplexity.ai/articles/architecting-and-evaluating-an-ai-first-search-api"]]
checked: "2026-12-31"
---

**Perplexity** answers questions with text from the web and names its sources. It is one of the best-known examples of **RAG** (finding first, then answering) on a very large scale.

## The basic rule
"Do not say anything that you have not found." Every sentence should lead to a source.

## The path of a question
1. **Understand**: what is meant? Does it need fresh news?
2. **Search** in two ways: by exact words and by meaning. Both lists are combined.
3. **Sort in stages**: first quickly and roughly among many, then slowly and carefully among few.
4. **Choose passages**, not entire pages.
5. **Write**, with numbers that refer to the sources.

They built their search themselves, because pure vector databases were weak at filtering (date, language, domain) and older search engines weak at meaning. They chose Vespa, which can do both. Later the company described an architecture of its own for the web index, and Vespa remained a part of the whole. Simple questions go to small models, difficult ones to large ones.

## Why two kinds of search are not enough
The team tested existing tools and named two gaps: databases for vectors could not even filter reliably with "and" and "or", and classic search engines could only do simple ranking by meaning.

What this means in practice: "news about Siemens since Monday, in German". This is a filter (date, language), a word (Siemens) **and** a meaning (news about). Whoever first searches by meaning and filters afterwards has nothing left. See [the filter that finds nothing](/lessons/vector-indexes-hnsw-and-ivf).

The size, by the company's own account: about 200 million queries a day. That is 2,300 per second on average, perhaps 5,000 at the peak. With such numbers, a stage that costs 1 ms more needs five additional cores at the peak.

**What you can copy**: rank **passages** and not pages. The model needs three good paragraphs and not ten long documents.

**What not**: building a web index of your own. For a company's documents, 100,000 to a few million passages are normal, and PostgreSQL with a vector extension or a normal search engine is enough.

## Interview questions
**Design an answer engine with sources.** *Collecting*: a crawler fetches pages, popular and news pages more often. Clean the text, cut it into passages, and store them with date and address. *Index*: for words and for meaning. *Answering*: rewrite the question (perhaps into two or three searches), fetch 200 candidates each, combine them, let a more exact model sort the best 50, and give the best 8 to the language model. Rule for writing: each statement needs a source, and if nothing suitable was found, it says so. Stream the answer, so that the first words appear within about a second. *Checking*: does the cited passage really support the sentence? *Protection*: text from the web is data and never an instruction.

**Two lists with different scores: how do you combine them?** The scores cannot be compared with each other, but the **positions** can. With **reciprocal rank fusion**, each document gets 1 / (60 + position) for each list, and these are added. Whatever is far up in both wins.

**The answer is wrong. Search or model?** Look at the passages found. If the right one is not among them, the search is at fault, and a better model does not help. If it is there, the problem is in the writing. Measure both separately.

**How do you keep the costs low?** Cache frequent questions for a short time, use small models for simple things, and send fewer but better passages.
