---
tags: ["inverted index", "segment", "refresh", "BM25", "doc values", "scatter-gather"]
sources: [["Apache Lucene", "https://github.com/apache/lucene"]]
---

How does a search engine find all documents with the word "coffee" among millions, in a few milliseconds? It does not read the documents. It looks into an index that was prepared earlier. **Lucene** is the library that does this, and Elasticsearch is built on it.

## The inverted index
In a normal table, each document has its words. The **inverted index** turns this around: each word has a list of the documents in which it appears.

- coffee: 3, 17, 42
- cup: 17, 42, 99

The search "coffee cup" is then only the intersection: 17 and 42.

Before that, the text goes through an **analyzer**: it divides it into words, makes everything lowercase, and reduces words to their stem, so "running" becomes "run". The question must go through the same steps, otherwise nothing fits.

The results are sorted by relevance, usually with **BM25**: rare words count more, several occurrences help a little, and long documents get less weight.

## BM25 with real numbers
A million documents, average length 100 words. Somebody searches for "red kayak".

| Word | Appears in | Weight (rarer = higher) |
|---|---|---|
| red | 100,000 | ln(1 + 900,000 / 100,000) ≈ 2.3 |
| kayak | 1,000 | ln(1 + 999,000 / 1,000) ≈ 6.9 |

Document A contains "red" ten times and "kayak" never. Document B contains each once. With the usual setting (k = 1.2) and an average length:

- A: 2.3 · (10 · 2.2) / (10 + 1.2) = **4.5**
- B: 2.3 · 1 + 6.9 · 1 = **9.2**

Ten times "red" helps little, because the curve becomes flat. The rare word decides. This is exactly what people expect.

**"Why is my new article missing?"** You save it, search, and it is not there. A second later, it is. New documents become visible only with the next **refresh** (Elasticsearch: every second by default, for an index that is being searched). Do not force a refresh after each write, because then thousands of tiny segments are created, and everything becomes slow. Show people their own change from the database.

**Deep pages cost a lot**: page 1,000 with 10 hits each: every one of 5 shards supplies its best 10,000, and 50,000 are sorted for 10. Elasticsearch refuses anything beyond 10,000 by default. Use `search_after` with the last value.

## Interview questions
**What happens between storing a document and finding it?** It first goes into a buffer in memory and into a log for safety. Once per second, a small, finished part of the index is created from the buffer, a **segment**. Only then can it be found. This is why search is "almost real-time". Segments are never changed. Deleting only marks, and an update is a deletion plus a new document. In the background, small segments are merged into large ones.

**Why is page 10,000 of a search so expensive?** An index is divided into several **shards**. For results 99,991 to 100,000, each shard has to find its best 100,000 and send them. One computer sorts all of them, and throws almost everything away. It is better to continue with the last value you have seen (`search_after`). Or do not offer it: nobody reads page 10,000.

**Is Elasticsearch suitable as the main database?** Better not. There are no transactions over several documents, and if you change the structure, you often have to build the entire index again. Keep the truth in a normal database, and send the changes to the search. Then you can rebuild the index at any time.

**How many shards?** As few as sensible. Each query has to wait for the slowest one. A common guideline is 10 to 50 GB per shard. Decide early, because changing the number usually means indexing again.
