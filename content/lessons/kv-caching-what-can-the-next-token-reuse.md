---
tags: ["keys and values", "prefill", "decode", "memory"]
sources: [["NVIDIA: inference optimization", "https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization", "2023"], ["The vLLM paper", "https://arxiv.org/abs/2309.06180", "2023"]]
---

**The question.** A chat model has produced 1,000 tokens and writes number 1,001. What can it reuse, what must it calculate, and what is the price?

## The short answer
It reuses the **keys and values** of the first 1,000 tokens, in every layer. It calculates only the new token: one query, one key and one value for each layer. The price is memory that grows with every token.

## How it works
In attention, each token asks a question (the **query**) and compares it with a label of every earlier token (the **key**). From the ones that fit, it takes the content (the **value**).

The important point: a token looks only **backwards**. Token 5 never sees token 6. So the key and the value of token 5 do not change when the text grows. They can be stored.

```diagram
n (0,0) New token
q (1,0) Its query
a (2,0) Attention
o (3,0) Next token
c (2,1) KV cache
n -> q
q -> a
c -> a
a -> o
n -> c
```

1. The last token goes through the model, and only this one.
2. In each layer, its query is compared with all stored keys.
3. Its own key and value are added to the cache.
4. The last layer gives the next token.

What is **not** reused: the queries of the old tokens. Nobody needs them again.

## The numbers
A prompt of 1,000 tokens, and an answer of 1,000 tokens.

| | Tokens that go through the model |
|---|---|
| Without a cache: 1,000 + 1,001 + ... + 1,999 | 1,499,500 |
| With a cache: 1,000 once, then 999 single ones | 1,999 |

That is 750 times less. But it is not free. With 32 layers, 8 heads for keys and values, a head size of 128 and 2 bytes, each token needs 128 KB. After 2,000 tokens, this is about 260 MB for **one** conversation.

Each step also still reads the whole cache. So the step for token 100,000 is slower than the one for token 1,000. The cache removes the repeated **calculation**, not the reading.

## What you decide
- **How much memory** may a conversation take? This sets how many people fit on one card.
- **What happens when it is full?** Throw a conversation out and calculate it again later, or move its cache to the normal memory of the machine. Short ones are often faster to calculate again.
- **Smaller caches**: models in which several heads share one key and value, or a cache stored with fewer bits. Both can cost quality, so test it.
- **Forgetting the beginning**: keep only the last tokens. This limits the memory, but the model really does forget the start.

## When something fails
- **The memory is full in the middle of an answer.** A good server pauses the newest request and continues it later. A bad one stops with an error for everybody.
- **Somebody changes a word at the beginning.** Everything after it is worthless, because each value depends on all tokens before it. This is also the reason for the rules of [prompt caching](/lessons/prompt-caching).

## Interview questions
**Why does the cache help when writing, but not when reading the prompt?** When reading, all tokens are new. They are processed together in one go, and nothing can be reused yet. The cache is created there.

**Is a step with a cache equally fast for every length?** No. The calculation for the new token is the same, but it has to be compared with more and more keys. In addition, less memory is left for other people.

**A user continues a conversation after an hour. Is the cache still there?** Usually not. The memory is too valuable. Either the entire conversation is read again, or the cache was moved to cheaper storage and is loaded back. For long texts, loading can be faster.

**How do you find out how many conversations fit?** Free memory after loading the model, divided by the memory per token, divided by the average length. With 40 GB free, 128 KB per token and 4,000 tokens: about 76 conversations. Calculate with long ones too, not only with the average.
