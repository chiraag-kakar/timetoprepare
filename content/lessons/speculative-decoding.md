---
tags: ["draft model", "acceptance rate", "verification", "memory bound"]
sources: [["Fast inference via speculative decoding", "https://arxiv.org/abs/2211.17192", "2022"]]
---

**The question.** A model with 70 billion parameters is good but slow. How can one with 1 billion make it faster, if the answer must stay the same?

## The short answer
The small model **guesses** four tokens. The large model **checks** all four in a single step. It keeps the ones that fit and corrects the first wrong one. As checking four costs almost the same as writing one, every right guess is a gift.

## Why checking is cheap
When writing, the large model is not limited by calculating but by **reading its weights** from memory. For each step it reads all of them, whether it works on one token or on five.

To write five tokens, it needs five steps, because each one depends on the one before. To **check** five, it needs one step: they are all already there, so it can look at them at the same time.

It is like a professor and a student. The professor writes slowly. The student writes a draft, and the professor reads it in one go and says: "Right up to here. Then it continues like this."

## How it works

```diagram
t (0,0) Text so far
s (1,0) Small model
d (2,0) 4 guesses
b (3,0) Large model
k (2,1) Keep the fit
c (1,1) Correct one
t -> s
s -> d
d -> b
b -> k
k -> c
c -> t
```

1. The small model writes four tokens, one after the other. It is fast.
2. The large one looks at all four and says for each position what it would have written.
3. From the left: as long as they agree, keep them. At the first difference, take the token of the **large** model and throw the rest away.
4. Begin again from there.

At least one token is gained per round, because the large model always delivers a correct one itself.

**And if the model chooses at random?** With a temperature above 0, there is not one right token. Then a guess is accepted with a certain probability, which compares how likely both models thought it was. If it is rejected, the replacement is drawn in such a way that the result has **exactly** the distribution of the large model. This is proven in the original paper, and not only a good approximation.

## The numbers
Suppose a step of the large model takes 30 ms and one of the small model 2 ms. With four guesses, a round takes 4 · 2 + 30 = 38 ms. How many tokens it brings depends on how often a guess is right.

| Guess is right in | Tokens per round | Time per token | Faster by |
|---|---|---|---|
| never (without the method) | 1 | 30 ms | |
| 40% | 1.65 | 23 ms | 1.3 times |
| 80% | 3.36 | 11 ms | 2.7 times |

The formula for the tokens per round with k guesses and the rate a is (1 − a^(k+1)) / (1 − a). The authors of the paper measured two to three times on their model.

## What you decide
- **Which small model?** It must use the same tokens and a similar style. A small version of the same family is a good start.
- **How many guesses?** Many are worth it for code and forms, few for poetry. Good systems adapt the number while running.
- **Is a small model needed at all?** When correcting a text or code, most of it is already in the prompt. Then simply guess that it continues as it does there.

## When it does not help
- **The card is full anyway.** With many requests at the same time, calculating becomes the limit. Every wrong guess then takes time away from others. Switch it off under high load.
- **The memory is scarce.** The small model needs space, and so does its cache.
- **It guesses badly.** Below about 30%, it is hardly worth it. Measure the rate, separately for each task.

## Interview questions
**Does the quality suffer?** No, if it is implemented correctly. The large model has the last word on each token. This is the difference from using a smaller model or [routing](/lessons/model-routing).

**Does it improve the time to the first word?** No. The prompt still has to be read. It improves the time **between** the words.

**Which number do you show on the dashboard?** The accepted tokens per round. If it falls after an update of the large model, the small one no longer fits.

**When would you prefer it to quantization?** If the answers may not change at all and there is spare capacity. [Quantization](/lessons/quantization-14-gb-of-weights-on-an-8-gb-card) also saves memory, but changes the model slightly. You can use both.
