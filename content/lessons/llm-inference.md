---
tags: ["prefill", "decode", "TTFT", "KV cache", "continuous batching"]
sources: [["The vLLM paper", "https://arxiv.org/abs/2309.06180"], ["Fast inference via speculative decoding", "https://arxiv.org/abs/2211.17192"]]
---

Why does the first word of an answer take so long, and why do the others then come quickly? If you understand this, you understand how language models are operated.

## Two phases
1. **Prefill**: the model reads the entire prompt. All tokens are processed at the same time. The limit here is the **computing power**. The time until the first word is called **TTFT** (time to first token). It grows with the length of the prompt.
2. **Decode**: now one token after the other is created. For each one, all the weights have to be read from memory. The limit here is the **speed of the memory**.

## The KV cache
For each new token, attention needs the keys and values of all earlier tokens. Without a memory, the model would have to calculate them again each time. The **KV cache** stores them. It is like a notebook, so that you do not have to read the book from the beginning again for each new sentence.

The price is memory. It grows with every token and with every user at the same time. Formula: 2 · layers · heads for keys and values · size of a head · bytes · tokens. An example with 32 layers, 8 such heads, size 128 and 2 bytes: 2 · 32 · 8 · 128 · 2 = 131,072 bytes per token, so about 128 KB. With 8,000 tokens this is about 1 GB for **one** user.

## Serving more people at the same time
- **Continuous batching**: requests are calculated together. As soon as one is finished, the next one takes its place, without waiting for the group.
- **Paged attention**: the cache is assigned in small pages, as in an operating system. Less memory is wasted.
- **Speculative decoding**: a small, fast model guesses a few tokens in advance. The large one checks them all at once. What is right is kept. The result has the same quality as before.
- **Prompt caching**: if many requests begin with the same text, its KV cache is reused.

## One page for each idea
Each of these has a page of its own, with numbers and what can go wrong: [KV caching](/lessons/kv-caching-what-can-the-next-token-reuse), [continuous batching](/lessons/continuous-batching), [speculative decoding](/lessons/speculative-decoding), [prompt caching](/lessons/prompt-caching), [quantization](/lessons/quantization-14-gb-of-weights-on-an-8-gb-card) and [autoscaling](/lessons/inference-autoscaling).

## How many people fit on one card?
A model with 8 billion parameters, 32 layers. Each token stores a key and a value per layer. With 8 heads for keys (grouped), 128 numbers each, 2 bytes per number:

2 · 32 · 8 · 128 · 2 = 131,072 bytes = **128 KB per token**.

A card with 24 GB: 16 GB for the weights, 2 GB for other things, 6 GB remain for the cache.

- 6 GB / 128 KB = about 49,000 tokens.
- With conversations of 4,000 tokens: 12 at the same time.
- With 32,000 tokens: **one**.

So the length of the conversations decides how many people you can serve, not the computing power.

**What happens when it is full.** The server has accepted 14 conversations, and they grow. At some point there is no space. It throws one out, and later has to calculate its complete beginning again. In the graphs you see: utilisation 100%, but fewer finished answers. If the counter "preempted requests" rises, accept fewer at once.

The levers, in this order: shorten the input, share the fixed beginning, store the cache with 8 bits, then a second card.

## Interview questions
**What are prefill and decode, and what limits each?** Reading the prompt, limited by computing power. Writing the answer, limited by the memory speed.

**What is a KV cache, and how large does it get?** The stored keys and values of all previous tokens. In the example, about 1 GB for 8,000 tokens. With many users, it often needs more memory than you expect.

**How do you increase the throughput without ruining the response time?** Continuous batching with an upper limit, separating prefill and decode so that a long prompt does not slow down the others, prompt caching, and quantization. Measure TTFT, the time between two tokens, and the throughput, each as the 95th percentile.

**What follows for your prompts?** Put everything that is always the same (rules, tools, documents) at the beginning, and what changes at the end. Only then does the cache help.
