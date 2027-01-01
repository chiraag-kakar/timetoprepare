---
tags: ["inverted index", "PageRank", "sharding", "tail latency"]
sources: [["Brin and Page: The anatomy of a large-scale hypertextual web search engine", "https://infolab.stanford.edu/~backrub/google.html"], ["Dean and Barroso: The tail at scale", "https://research.google/pubs/the-tail-at-scale/"], ["Manning et al.: Introduction to Information Retrieval", "https://nlp.stanford.edu/IR-book/"]]
---

**The question.** Collecting the pages is a separate case: [web crawler](/lessons/design-a-web-crawler). Here: from the pages to the answer. 50 billion pages, 100,000 questions per second, an answer in 250 ms.

## What we need
- Find pages that contain the words or mean the same.
- Good ones first. This is the actual problem. Billions of pages contain “hotel Rome”.
- News after minutes, ordinary pages after days.

## The numbers
- 50 billion pages · 10 KB of text = 500 TB of text.
- The index is about a third to a half of that: say **200 TB**.
- One server holds 200 GB of it in fast memory: **1,000 parts**. With several copies for the load: many thousands of servers.
- Every question goes to all 1,000 parts. 100,000 · 1,000 = 100 million small questions per second. So each saving at the front is worth a lot: if 40 % of the questions come from a cache, 40 % of the servers are not needed.

## The design

```diagram
u (0,0) User
q (1,0) Front
d (2,0) Distributor
i (3,0) Index parts
r (1,1) Sorting
b (3,1) Builder
c (2,1) Crawler
u -> q
q -> d
d -> i
d -> r
c -> b
b -> i
```

**In advance**
1. The crawler delivers pages. Copies of the same page are removed.
2. From all links, a value for the importance of each page is calculated.
3. The **inverted index** is built: for each word the list of pages, with positions. Like the index at the end of a book.

**For a question**
4. Look into the cache. Popular questions are answered already.
5. Understand the question: correct spelling, add other forms and similar words, notice the place and the language.
6. The **distributor** asks all 1,000 parts at the same time. Each returns its best 20.
7. From 20,000 candidates the best 1,000 are kept with simple values, then sorted more exactly with a model, and the best 50 with a large one.
8. For ten pages, a short text that fits the question is cut out.

## The interface and the data

### The interface

```wrap
GET /search?q=…&lang=…&near=… → [{url, title, snippet}]
```

### Data tables

```wrap
word → [(page_id, score, positions…)], sorted by page_id or by score, inside each part
page(page_id, url, language, importance, fetched_at)
link(from_page, to_page, text)
```

## Going deeper
**Divide by page or by word?** By word: a question with three words asks only three servers, but long lists must travel between them, and the server with “the” collapses. By page: every question goes to everybody, but each does its own small, complete work, and only the best 20 travel. **Almost everybody divides by page.**

**Why it is never complete.** Each part sorts its lists by importance. It reads from the best pages on and stops when nothing better can come. Nobody looks at all 900 million hits. That is why the number of hits is an estimate.

**The slowest of 1,000.** If each part is fast in 99 % of the cases, then all 1,000 are fast together in only 0.99¹⁰⁰⁰ = **0.004 %** of the cases. So nearly every question meets a slow one. Two answers: after 50 ms ask a second copy as well, and take the faster one. And at the limit, answer without the last 2 parts. Nobody notices 0.2 % missing pages.

**PageRank in one sentence.** A page is important if important pages link to it. Imagine somebody who clicks on links at random for ever. How often he is on a page is its value. It is calculated in rounds until it hardly changes. Today it is one signal of very many.

**Fresh news.** A small, separate index in memory for the last hours. It is asked together with the large one.

## When something fails
- **One part is missing**: answer without it.
- **Overload**: fewer candidates, no large model. A little worse, but there.
- **Manipulation**: pages that link to each other in circles. Value links by where they come from, and let people and models check.

## Common wrong answers
- Elasticsearch with a larger number of servers, without explaining how the results are merged.
- Calculating the meaning of all 50 billion pages with a large model for each question.
- Talking about the index for 40 minutes and about the order for none.

## Interview questions
**What is an inverted index?** For each word, a sorted list of the pages that contain it. For two words, walk along both lists and keep what appears in both. Because they are sorted, this is one walk.

**How do you sort better than “contains the word often”?** Rare words count more, and long pages count less: that is BM25. Add the importance of the page, the age, and the distance between the words. A model learns the weights from what people really clicked. See [hybrid search](/lessons/hybrid-retrieval-when-words-and-meaning-disagree).

**How do you measure whether a change is better?** People rate pages for a fixed set of questions. Then a test with a small part of the real traffic: do people find it at the first try, or do they ask again? More clicks alone can be a bad sign.

**How do you get from 100,000 to 60,000 questions per second at the index?** With a cache for complete answers. A small number of questions makes up a large share, and the answer may be some minutes old. Questions about news and the weather get a shorter time.

## What is expected at each level

**Mid.** Explains the inverted index, divides it, and merges the results.

**Senior.** Calculates the number of parts, explains the slowest of a thousand, and sorts in stages.

**Architect.** Connects quality, cost and time: what each stage may cost, how quality is measured, and how the system gets worse gracefully.
