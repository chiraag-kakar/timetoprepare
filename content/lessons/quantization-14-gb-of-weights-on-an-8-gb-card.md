---
tags: ["4-bit", "scale", "calibration", "outliers"]
sources: [["Hugging Face: selecting a quantization method", "https://huggingface.co/docs/transformers/quantization/selecting"]]
---

**The question.** You have a model with 7 billion parameters and a graphics card with 8 GB. The weights need 14 GB. How do you make it fit, and what do you pay for it?

## The short answer
Store each weight with **4 bits** and not with 16. The weights then need about 4 GB. The model becomes slightly less accurate and often faster. But remember to leave room for the conversations.

## How it works
4 bits can only express 16 different values. That is very little. The trick is to work in **small groups**, for example 64 weights, and to give each group its own **scale**.

Example with a scale of 0.1:

| Weight | Stored as | Used as | Error |
|---|---|---|---|
| 0.23 | 2 | 0.2 | 0.03 |
| −0.48 | −5 | −0.5 | 0.02 |
| 0.71 | 7 | 0.7 | 0.01 |

It is like a price list in full euros: a bit off for each item, but the sum of a long shopping list is almost right, because the errors point in both directions.

**The problem with outliers.** If one weight in the group is 4.0, the scale has to become so large that it still fits: about 0.6. Then 0.23 becomes 0, and the others become very rough. Good methods look for exactly these weights and protect them.

## The methods
- **On the fly** (for example NF4): simply round when loading. Easy to use, no preparation.
- **With sample texts** (for example GPTQ, AWQ): a few hundred texts run through the model, to see which weights matter most. This takes a while once, and is often more accurate.

```diagram
w (0,0) 16-bit model
g (1,0) Small groups
s (2,0) Scale + 4 bit
l (3,0) On the card
c (1,1) Sample texts
t (2,1) Your tests
w -> g
g -> s
s -> l
c -> s
t -> s
```

## The numbers

| Bits | Weights | Left of 8 GB, with 1 GB for the program |
|---|---|---|
| 16 | 14 GB | does not fit |
| 8 | 7 GB | nothing, so no conversation is possible |
| 4 | 3.5 GB, with the scales about 4 GB | **3 GB** |

3 GB are left for the [KV cache](/lessons/kv-caching-what-can-the-next-token-reuse). At 128 KB per token, this is room for about 23,000 tokens: one long conversation, or five with 4,000 tokens each. Whoever only looks at the weights forgets this and is surprised by the first long text.

**Why faster?** When writing, the card spends most of its time reading the weights. A quarter of the data is read more quickly. The conversion costs some of this gain again.

## What you lose
According to the documentation of Hugging Face, 8 bits are very close to the original, 4 bits are still relatively accurate, and below 4 bits the quality can fall clearly. But an average hides a lot. It usually hits first:

- long calculations and rare languages,
- code, where one wrong character is enough,
- small models. They have less reserve than large ones.

So **test with your own cases**, and not with a public ranking.

## When something fails
- **It fits and then crashes.** The cache grew into the reserve. Limit the length of conversations and the number of people.
- **It answers strangely in only one language.** The sample texts were all in English. Take texts that resemble your real use.
- **It is slower than before.** The card has no fast way for this format. Choose the format according to the hardware.

## Interview questions
**4 bits of a large model, or 16 bits of a small one with the same size?** Often the large one with 4 bits. It simply knows more. But test it: for a narrow task, a small, well-trained model may be enough.

**Can you train a model that has been rounded?** Not directly, because the steps are too coarse. But you can leave it unchanged and train small additional matrices next to it, with full accuracy. This is called [QLoRA](/lessons/lora-qlora-and-quantization).

**What else can be rounded?** The KV cache. With long texts, it is larger than the weights. It is more sensitive, because errors there affect every following token.

**What would you do instead?** Use a smaller model, distribute the model over two cards, or move part of it to normal memory. The last option works, but it is often ten times slower or more.
