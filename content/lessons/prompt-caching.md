---
tags: ["exact prefix", "cache read", "cache write", "order"]
sources: [["Claude docs: prompt caching", "https://platform.claude.com/docs/en/build-with-claude/prompt-caching", "as of December 2026"]]
---

**The question.** Every request of your assistant begins with the same 20,000 tokens: tools, rules and a manual. Then somebody writes "It is now 14:03:27" at the very top. Why does the bill rise, and how do you build the prompt correctly?

## The short answer
A provider can reuse the work for a prompt only as long as it is **exactly the same from the first character on**. A time that changes every second makes the first line different, and then everything after it is new. So: what always stays the same comes first, and what changes comes last.

## Why exactly the same?
When reading, the model creates a key and a value for each token (see [KV caching](/lessons/kv-caching-what-can-the-next-token-reuse)). They depend on **all tokens before it**. If one changes at the beginning, all the following ones are wrong. There is no "almost the same".

It is like a row of dominoes. If you change one, all that come after it have to be set up again. The ones before remain standing.

## The numbers
The prices of Anthropic, as of December 2026: writing into the cache (valid for five minutes) costs 1.25 times the normal input price. Reading from it costs a tenth on most models, and even less on some of the newest. The example uses a tenth. Other providers have other prices, but the calculation is the same.

1,000 requests within a few minutes, each with 20,000 equal tokens at the beginning. The last column is the cost, measured in normal input tokens.

| | Calculation | Cost |
|---|---|---|
| No cache | 1,000 · 20,000 | 20.0 million |
| Cache, stable beginning | 1 · 25,000 + 999 · 2,000 | **2.0 million** |
| Cache, time at the top | 1,000 · 25,000 | **25.0 million** |

With the time at the top, it is not only ten times more expensive than it could be. It is even more expensive than without a cache, because each request pays for writing, and nobody ever reads.

When is it worth it? Writing once and reading once costs 1.25 + 0.1 = 1.35. Without a cache, two requests cost 2. So it already pays off with the **second** request.

## The right order

```diagram
t (0,0) Tools
s (1,0) Rules
d (2,0) Documents
h (3,0) History
q (3,1) Question + time
c (1,1) Cached
t -> s
s -> d
d -> h
h -> q
s -> c
d -> c
```

1. **Tools**, always in the same order.
2. **Rules** for the assistant.
3. **Documents** that everybody needs.
4. **Conversation so far**. Only add to it, never change anything in it.
5. At the very end: the new question, the time, the name of the user.

## The hidden changes
Often nobody wrote a time there on purpose. Look for:

- a session or request number in the first lines,
- tools in a random order, because a set or a map was used,
- JSON whose fields are written in a different order each time,
- a "Hello Ann" in the rules,
- an A/B test that changes a word at the top.

If the model needs the date, write only the **day**, or put the exact time next to the question.

## When something fails
- **The hit rate falls after a release.** Somebody changed the beginning. Show the share of tokens read from the cache for each version, and set an alarm for it.
- **It never hits, although everything is the same.** The beginning is too short, because there is a minimum length. Or the requests come so rarely that the entry has expired.
- **At the start, 100 equal requests arrive at once.** All write, because nobody has finished yet. Send one first, and then the others.

## Interview questions
**Can one customer notice what another one asked?** In theory, a fast answer reveals that somebody already sent the same beginning. So caches have to be separated between customers. Ask your provider how it does this.

**Does the cache change the answer?** No. The model calculates the same thing, it only skips repeated work. This is the difference from a [semantic cache](/lessons/semantic-caching).

**A conversation becomes too long, and you want to summarise the beginning. What happens?** Everything after the changed part has to be read again once. So do not shorten a little with each message, but rarely and then a lot.

**How do you prove the effect?** The answer of the provider contains the number of tokens that were read from the cache and written into it. Log both for each request. The share that was read is your number.
