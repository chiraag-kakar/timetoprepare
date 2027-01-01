---
tags: ["LoRA", "QLoRA", "quantization", "INT4", "PEFT"]
sources: [["LoRA", "https://arxiv.org/abs/2106.09685", "2021"], ["QLoRA", "https://arxiv.org/abs/2305.14314", "2023"]]
---

The complete training of a large model needs many expensive graphics cards. **LoRA** and **quantization** make it possible on one or a few.

## LoRA
A model consists of large tables of numbers, the weights. In full fine-tuning, all of them are changed. **LoRA** leaves them all as they are. Next to a large table it puts two very **narrow** ones and trains only these. Their product is added to the large table.

An example: a table with 4,096 by 4,096 has about 16.8 million numbers. Two narrow tables with 4,096 by 8 have together only 65,536. That is less than half a per cent.

The result is a small file, an **adapter**. It is like glasses that you put on the model. You can operate one base model and give each customer their own glasses.

## Quantization
Normally, each weight needs 16 bits. With **quantization** you store it more roughly, with 8 or 4 bits, like a price without cents. The memory shrinks accordingly. **QLoRA** combines both: the frozen model in 4 bits, and the small adapter with higher accuracy.

## Calculating the memory
Number of parameters · bytes for each. 7 billion parameters with 2 bytes (16 bits) are 14 GB. With 4 bits (half a byte), it is 3.5 GB. In addition, you need space for the KV cache, which grows with the length of the text and the number of users.

## Only for using a model
If you do not want to train, but only want a model to fit onto a smaller card, see [quantization: 14 GB of weights on an 8 GB card](/lessons/quantization-14-gb-of-weights-on-an-8-gb-card). There you will also find the memory that is needed next to the weights.

## Interview questions
**What does LoRA change, and what not?** The original weights remain unchanged. Only the two small tables next to them are trained. So the adapter can be removed or exchanged at any time.

**How much memory does a model with 70 billion parameters need?** 140 GB with 16 bits, 70 GB with 8 bits, 35 GB with 4 bits, only for the weights. Plan perhaps 20% or more in addition for the cache and the calculation. For full training, you need several times as much, because gradients and the data of the optimizer are added.

**What do you lose with 4 bits?** Some quality. With 8 bits the difference is usually hardly noticeable. With 4 bits it is often acceptable, but you see it more with difficult reasoning, rare languages or numbers. Measure it with your own test cases.

**What is the rank?** The width of the narrow tables, for example 8 or 16. A larger one can learn more and needs more memory.
