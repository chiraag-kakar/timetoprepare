---
tags: ["inverted index", "trie", "ranking", "sharding"]
sources: [["Redis: sorted sets", "https://redis.io/docs/latest/develop/data-types/sorted-sets/"]]
---

**The question.** Design the suggestions that appear while you type in a search box, and the search behind it. Answer within 100 ms for 10 billion queries a day.

## What we need
**Functions**
- For the letters typed so far, show the ten best completions.
- Find documents for the finished search, best first.
- New popular terms appear within minutes.

**Qualities**
- Under 100 ms including the network, so about 20 ms for us.
- Slightly outdated suggestions are fine. No suggestions are better than slow ones.

## The numbers
10 billion a day / 100,000 seconds = **100,000 per second**, up to 300,000 at peak. Different search terms: perhaps 100 million with 30 bytes each = 3 GB. This fits **in memory**.

## The basic idea: do the work beforehand
A **trie** is a tree of letters. The path w, e, a leads to a node, and below it are "weather", "wearable" and so on. If you had to look at everything below a node with each letter, it would be too slow.

So we store the finished **top ten at each node**. The answer for "wea" is then a single lookup. It needs more memory, but makes reading trivial.

## The design

```diagram
c (0,1) Browser
s (1,0) Suggest
q (1,2) Search
i (2,2) Index
b (3,1) Builder
l (2,0) Log
c -> s
c -> q
s -> l
q -> i
l -> b
b -> i
b -> s
```

**Suggesting**
1. The browser waits about 100 ms after the last key, so that it does not send a request for each letter.
2. The CDN or a cache already knows frequent beginnings such as "we".
3. Otherwise a suggestion server answers from memory.

**Building**
1. All searches go into a log.
2. Every night (or every hour), a job counts them, with newer ones counting more, removes rare and offensive ones, and builds a new trie.
3. The servers load it and switch over in one moment.

**Searching**
1. Each part of the index searches its documents and returns its ten best.
2. A coordinator combines them.


## The interface and the data

### The interface

```wrap
GET /suggest?q=…&limit=8
GET /search?q=…&filters=…&cursor=…
PUT /documents/{id} {version}
```

### Data tables

```wrap
inverted index: term → sorted list of (doc_id, positions, frequency)
documents(id, version, fields)
suggestions(prefix, top phrases)
```

## Going deeper
**How do you divide it?** By the first letters, for example "a" to "c" on server 1. But some letters are much more frequent, so divide by measured load and not evenly by the alphabet. Each part has several copies.

**Personal suggestions.** Mix in your own last searches from a small separate store. This keeps the large tree the same for everybody.

**Typing errors.** Look for beginnings with one letter changed, but only if there are few normal hits.

## When something fails
- **A search server is slow**: do not wait for the last one. After 200 ms, show what is there.
- **The new trie is faulty**: compare its size and samples with the old one before switching, and keep the old one ready.

## Common wrong answers
- `LIKE '%word%'` on 100 million rows.
- Writing to the database and the index in two steps, without a repair when the second one fails.
- Talking only about finding, and not about the order of the results.

## Interview questions
**How do trending terms get in within minutes?** The large tree is built only from time to time. Beside it runs a small, fast one: a stream counts the searches of the last minutes and compares them with the usual number. "Earthquake" ten times more often than normal: into the small list. When answering, both are combined. A filter against manipulation is important here: count people and not requests.

**How do you build and update an inverted index?** For each word, a list of documents in which it appears. *Building*: divide the text into words, sort pairs (word, document), combine. *Updating*: never change the large files. New documents go into small new files, which become searchable every second and are later merged in the background. Deleted documents are only marked.

**How do you decide what is "best"?** For suggestions: how often it was searched, how recently, and how often people were satisfied with the result. For documents: rare words count more, a hit in the title counts more, plus the quality of the page and clicks. Measure with experiments.

**Something offensive appears as a suggestion. What do you do?** A block list that is checked when **answering**, so that it takes effect immediately, and again when building.

## What is expected at each level

**Mid.** An inverted index, a trie or prefix table for suggestions, and separation of indexing from search.

**Senior.** Explains segments, refresh, two-step ranking, slow shards, and rebuilding the index next to the live one.

**Architect.** Measures quality with judged queries and experiments, keeps the source of truth outside, and decides between words, vectors and both.
