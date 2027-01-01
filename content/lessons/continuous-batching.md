---
tags: ["iteration-level scheduling", "slots", "prefill", "throughput"]
sources: [["Orca (OSDI)", "https://www.cs.princeton.edu/~ravian/COS597_F24/papers/orca.pdf", "2022"], ["The vLLM paper", "https://arxiv.org/abs/2309.06180", "2023"]]
---

**The question.** A graphics card works on eight requests at the same time. Seven are finished after 100 tokens. The eighth needs 800. What do you do with the free places?

## The short answer
Decide again after **every token**, and not after every batch. Whoever is finished leaves at once, and the next one takes the place in the following step. This is called **continuous batching**.

## Why batches at all?
For each token, the card has to read all weights of the model from its memory. This takes most of the time. If eight requests use the same reading, it is paid for once instead of eight times.

It is like a bus. A bus with one passenger costs almost as much as a full one. The old way was a bus that lets nobody in until **everybody** has got off. Continuous batching is a normal bus: people get on and off at every stop.

## The numbers
Eight places, and 800 steps until the long answer is complete.

| | Used places | Requests finished |
|---|---|---|
| Wait for all | 1,500 of 6,400, so **23%** | 8 |
| Continuous, if enough people are waiting | almost 100% | 1 long and 56 short |

The calculation: 7 · 100 + 800 = 1,500 used places. In the other case, seven places are filled eight times: 7 · 8 = 56. In practice it is a little less, because new prompts have to be read first.

## The design

```diagram
w (0,0) Waiting
s (1,0) Scheduler
b (2,0) Batch
g (3,0) GPU step
d (2,1) Finished
k (1,1) Free memory
w -> s
k -> s
s -> b
b -> g
g -> d
g -> b
```

After each step, the scheduler does three things:
1. Remove finished requests and give their memory back.
2. Look: is there enough **free memory** for the next one? Its answer will grow, so keep a reserve.
3. Take it in, read its prompt, and continue with the next step.

## What limits you
**Memory, not places.** Each conversation needs its [KV cache](/lessons/kv-caching-what-can-the-next-token-reuse). It is the memory that decides whether a ninth person fits.

**New prompts disturb the others.** If somebody arrives with 50,000 tokens, reading them takes perhaps a second. During this time, nobody else gets a token, and all answers stop. Solutions: read long prompts in **pieces** between the steps, or let other cards do the reading.

**More people, slower for each one.** A larger batch creates more tokens in total, but each step takes longer. So set an upper limit according to the promise you made, for example "at least 20 tokens per second for everybody".

## When something fails
- **The memory is full, although all were let in.** Answers became longer than expected. Pause the newest one, free its memory, and calculate it again later. Never stop the oldest ones: they have already cost the most.
- **One customer sends 1,000 long requests.** The queue is fair by time and still unfair. Limit the running tokens per customer.
- **Users go away.** Their answer continues to be calculated for nobody. Stop when the connection ends, and free the place.

## Interview questions
**Does the answer change because of other requests in the batch?** In content, no: each one sees only its own text. Tiny differences in rounding are possible, because the calculations are arranged differently. With temperature 0, a word can therefore still differ sometimes.

**Which numbers do you watch?** Time to the first word, time between two words, both as the 95th percentile. In addition, the used places, the free memory and the length of the queue.

**The card shows 100% load, and yet it creates few tokens. Why?** The load only says that **something** is running, and not how full the batch is. A card with one request also shows 100%. So look at the number of requests per step.

**When is simple batching enough?** For work at night in which all requests are about equally long and nobody is waiting, such as sorting a million short texts.
