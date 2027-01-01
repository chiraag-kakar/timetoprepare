---
tags: ["similarity threshold", "false hit", "tenant key", "invalidation"]
sources: [["vCache: verified semantic caching", "https://arxiv.org/abs/2502.03771", "2025"], ["MeanCache", "https://arxiv.org/abs/2403.02694", "2024"]]
---

**The question.** A shop assistant gets 1 million questions a day, and many are the same in other words. How do you reuse answers without ever giving a wrong one?

## The short answer
Turn each question into an embedding, look for the nearest stored question, and reuse its answer only if it is **similar enough** and a **guard** agrees. The similarity alone is not enough. The next table shows why.

## What similarity really says
I measured these pairs with a small English embedding model (512 numbers, from the open-source package EnergeticAI). 1.00 means the same direction.

| Question 1 | Question 2 | Similarity | Same answer? |
|---|---|---|---|
| Can I return this within 30 days? | Can I return this within 60 days? | **0.99** | no |
| Is this safe for children? | Is this not safe for children? | **0.96** | no |
| When do you close? | When do you open? | 0.84 | no |
| How do I reset my password? | I forgot my password | 0.74 | yes |
| How do I cancel my order? | How do I cancel my subscription? | 0.72 | no |
| When do you close? | How late are you open? | 0.71 | **yes** |
| Where is my order? | Where is my parcel? | 0.63 | yes, but only for the same person |

Look for a limit that separates yes from no. **There is none.** The three worst pairs have the highest numbers. A larger model does better, but the problem stays: similarity measures the **topic**. Numbers, "not" and opposites change the answer and hardly change the topic.

## The design

```diagram
q (0,0) Question
x (1,0) Same text?
s (2,0) Similar?
g (3,0) Guard
m (3,1) Model
a (1,1) Answer
q -> x
x -> s
s -> g
g -> m
x -> a
m -> a
```

1. **The same text?** Remove spaces and capital letters, and look it up directly. This is safe and catches surprisingly much.
2. **Similar?** Look for the nearest question, but only within the same **area**: customer, language, product version, access rights. These belong in the key and not in the similarity.
3. **The guard.** Are all numbers, names and negations the same? If not, no hit. For the rest, a small model can answer: "Do these two questions have the same answer?"
4. Otherwise ask the large model, and store the answer with its sources and an expiry date.

## The numbers
1 million questions a day at 1 cent each: 10,000 dollars a day. If a quarter are hits, you save 2,500 dollars. If only 1% of these hits are wrong, 2,500 people a day get a wrong answer: one for each dollar saved. So the share of **wrong hits** is the number to watch, and not the share of hits.

## How to set the limit
1. Take 500 real pairs of questions that lie near the limit.
2. Let people decide: same answer, yes or no?
3. Choose the limit at which wrong hits are rarer than the business allows, and accept fewer hits.
4. Use a different limit for each area. Opening hours may be generous. Medicine and money may not.

## When something fails
- **The answer is out of date.** The return period changed, but the cache still says 30 days. Store the source document with each answer. If it changes, delete all answers that used it.
- **Ann sees Ben's parcel.** A personal answer was stored for everybody. Never store answers that used personal data.
- **One wrong answer is repeated 10,000 times.** Without a cache, a mistake happens once. So collect complaints per cache entry, and delete an entry after the first one.

## Interview questions
**What is the difference from prompt caching?** [Prompt caching](/lessons/prompt-caching) saves the **reading** of a beginning that is exactly the same. The model still writes a new answer, so nothing can become wrong. A semantic cache skips the model entirely. It saves more and risks more.

**When would you not use it at all?** If answers depend on the person, on the time or on the conversation so far. Or if few questions repeat. Measure this in your logs before you build anything.

**How do you check it in operation?** For 1% of the hits, ask the model as well and compare. This gives you the share of wrong hits every day, without waiting for complaints.

**The cache is empty after a release. What happens?** All questions go to the model at once. Plan for this load, or fill the cache with the 1,000 most common questions beforehand.
