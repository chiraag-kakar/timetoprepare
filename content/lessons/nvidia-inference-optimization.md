---
tags: ["prefill", "decode", "in-flight batching", "disaggregated serving"]
sources: [["Mastering LLM techniques: inference optimization", "https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization", "2023"]]
---

If a language model has to answer thousands of people at the same time, the graphics cards become the most expensive item. **NVIDIA**, which makes many of them, describes methods for getting more out of them.

## Two different kinds of work
- **Prefill**: reading the question. Everything can be calculated at the same time, so **computing power** is the limit.
- **Decode**: writing the answer, word by word. For each word, the whole model has to be read from memory, so **memory speed** is the limit.

If both run on the same card, they disturb each other: a long question makes the writing of all the others stutter.

## The methods
**In-flight batching**: think of a minibus. Previously, everyone had to wait until the last passenger had arrived. Now somebody new gets in as soon as a seat becomes free. As soon as an answer is finished, a new request takes its place.

**Smaller numbers** (quantization) save memory and time. The **KV cache** is managed in pages, so that no space is wasted. **Speculative decoding**: a small model guesses several words ahead, and the large one checks them all at once.

**Disaggregated serving**: some cards only read, others only write. The KV cache moves from one to the other. NVIDIA's software for this is called **Dynamo**. Its router sends a request to where its beginning is already in the cache.

## Which method for which problem?
Measure first: the time to the first word (TTFT), and the time between two words.

| What you see | Cause | Method |
|---|---|---|
| first word late, short questions | queue is full | more cards, or accept less |
| first word late, long questions | prefill | cache for equal beginnings, prefill in pieces |
| stutters while writing | long questions of others get in between | pieces, or separate cards for reading and writing |
| steady but slow | memory speed | smaller numbers, speculative decoding |
| cards busy, few answers | KV cache full, conversations are thrown out | shorter inputs, smaller cache |

An example of why this matters: a team buys twice as many cards because the first word takes 6 seconds. The cause was an instruction of 8,000 tokens at the front of each question. With a cache for equal beginnings it would have been 0.4 seconds, without a new card.

**What you can copy**: always quote both numbers together with the load at which they were measured.

**What not**: separating reading and writing onto different cards with four cards. Moving the cache costs time and network. This is worth it for large installations with long questions.

Keep in mind who wrote the source: the manufacturer of the cards. The methods are right, but "use fewer cards" is not its favourite topic.

## Interview questions
**How would you serve a large model to 10,000 users at once?** 1. Calculate: 10,000 open chats do not mean 10,000 answers at the same time. If 10% are waiting for an answer, it is 1,000. With 30 words per second for each, you need 30,000 tokens per second. If one card manages 2,000 with batching, that is 15, plus reserve. Measure this number with your model, because it varies a lot. 2. Use an inference server with in-flight batching and quantization. 3. Cache common beginnings, such as the system prompt. 4. Route by the content of the cache and by free memory, not simply in turn. 5. If it is full: a short queue, then a smaller model or a polite refusal. 6. For very large loads, separate reading and writing.

**Which two times do you measure?** Time to the **first** word (limited by the reading and the queue) and time **per** further word (limited by the writing). Each has different remedies.

**Why is a larger batch not always better?** The total amount per second rises, but each individual person waits longer for their next word. You choose the largest batch with which this is still pleasant.

**What limits the number of people per card?** Mostly the memory for the KV cache. It grows with each word of each conversation. When it is full, somebody has to wait or be moved out.
