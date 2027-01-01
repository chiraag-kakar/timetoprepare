---
tags: ["transformer", "pretraining", "RLHF", "inference"]
sources: [["Attention is all you need", "https://arxiv.org/abs/1706.03762"]]
---

A **large language model** (LLM) is a program that has learned from enormous amounts of text to continue a text. Everything it does, from translating to programming, is based on this one ability.

## What it really does
The text is divided into **tokens**. These are pieces of words. The model reads all tokens so far and calculates for each possible next token how likely it is. One is chosen and appended, and everything starts again. So an answer is created token by token.

Example: after "The capital of France is", the token "Paris" gets a very high probability.

To guess well, the model had to learn a lot during training: grammar, facts, styles, and even ways of reasoning. But it has learned **patterns, not a list of verified facts**. A sentence can sound perfect and be wrong.

## Why transformers were a breakthrough
Older models read a text word by word and forgot the beginning. A **transformer** looks at all words at the same time. With **attention**, each word asks: "Which other words are important for me?" In "The dog did not cross the street because **it** was tired", attention connects "it" with "dog". These calculations can run side by side on many chips. So the models could become much larger.

## How a model is made
1. **Pretraining**: it reads huge amounts of text and learns to predict the next token. This takes weeks or months and is very expensive.
2. **Fine-tuning**: it is shown good examples of questions and answers.
3. **Learning from feedback** (RLHF): people compare answers, and the model learns which ones are preferred.
4. **Inference**: this is the use. The model is not changed any more.

## Strengths and weaknesses
Good: summarising, rewriting, writing code, finding the meaning of a text. Weak: exact facts without a source, recent events, long calculations.

## What it costs to answer, in numbers
A question with 1,000 tokens and an answer of 300 tokens. An example with a fast service:

- Reading all 1,000 tokens happens in one go: about 0.2 s. This is the time until the **first** token.
- Writing is one token after the other, each about 15 ms: 300 · 15 ms = 4.5 s.

So the **length of the answer** decides about the waiting time. “Answer in two sentences” is the cheapest way to make it faster. And because the first token comes after 0.2 s, showing the text while it is written feels fast.

Money works in a similar way: written tokens usually cost several times as much as read ones.

## A failure, traced
Question: “When did our company introduce the 30-day return?”

1. The model has never seen this. But sentences like “In 2019 the company introduced…” were common in its training.
2. So “2019” is a likely continuation. Nothing inside reports “I do not know this”.
3. The answer sounds certain. Somebody writes it into a contract.

The model did not lie. It continued a text, exactly as it was built to do. The repair lies outside: give it the source, demand a quotation, and check whether the quotation really stands there.

## When not to use a language model
- There is a **rule** that you can write down: a tax rate, a date format. Code is right every time, and costs nothing.
- You need the **same** answer every time.
- A mistake cannot be noticed and is expensive.
- Ten milliseconds are allowed. For sorting short texts into five groups, a small classifier is faster and cheaper by a factor of a hundred or more.

## Three words that are often mixed up
- **Parameters**: the numbers inside. 7 billion parameters with 2 bytes each are 14 GB of memory.
- **Tokens**: the pieces of text. In English about three quarters of a word each.
- **Context window**: how many tokens it can look at in one go. What is not in there does not exist for it.

## Interview questions
**Explain how an LLM works to a product manager.** "It is an extremely well-read autocomplete. It continues a text in the most plausible way, piece by piece. So it is excellent with language, but it does not know by itself whether something is true. If facts are important, we give it the right documents and check the result."

**Why do LLMs hallucinate?** They are trained to continue plausibly. If knowledge is missing, a plausible invention is often more likely than "I do not know". Training and evaluation have also often rewarded guessing. Sources in the prompt, the permission to say "I do not know", and checks help.

**What is the difference between training and inference?** Training changes billions of numbers in the model, many times over. Inference only uses them, once for each new token. Training is paid once, inference with every request.

**Why does it miscalculate large sums?** It predicts digits, it does not calculate. Give it a calculator as a tool.
