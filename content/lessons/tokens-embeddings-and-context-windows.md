---
tags: ["tokenizer", "BPE", "embedding", "context window"]
sources: [["tiktoken, a tokenizer", "https://github.com/openai/tiktoken"], ["Sentence-BERT", "https://arxiv.org/abs/1908.10084"]]
---

A language model does not read letters or words. It reads **tokens**, which are pieces of text. Everything you pay for, and everything that limits a model, is measured in tokens.

## Tokens
A token is often a short word or a part of a longer one. "unbelievable" might become "un", "believ", "able". In English, one token is about four letters, so 1,000 tokens are about 750 words. Other languages and code often need more.

Where do the pieces come from? A method called **byte pair encoding** begins with single characters. It looks for the pair that appears together most often in a large text, and makes it a new piece. It repeats this many thousands of times. So frequent words become one token, and rare ones consist of several.

## Embeddings
A computer cannot calculate with words. So each piece of text is turned into a long list of numbers, an **embedding**. The lists are learned in such a way that similar meanings get similar numbers. You can imagine it as a map: "dog" lies close to "puppy" and far away from "invoice".

To compare two of them, measure the angle between them (**cosine similarity**). 1 means the same direction, and 0 means that they have nothing to do with each other.

## Context window
This is the largest number of tokens the model can process at once, input and output together. Think of a desk of a fixed size.

## How similar is similar?
In a small English model, "sofa" and "couch" have a similarity of 0.67, and "sofa" and "invoice" still have 0.49. The number itself says little. Only the order counts. [Embedding generation](/lessons/embedding-generation-how-sofa-finds-couch) shows how this becomes a search, and [semantic caching](/lessons/semantic-caching) shows where it goes wrong.

## Count it, and be surprised
The same sentence, different languages. The rule of thumb "4 characters are one token" only holds for English.

| Text | Characters | Tokens, about |
|---|---|---|
| "Please send me the invoice." | 27 | 6 |
| The same in German | 37 | 10 |
| The same in Hindi | 34 | 15 to 40, depending on the model |
| `{"id": 12345, "ok": true}` | 25 | 13 |

So the same product can cost twice as much in one country, and its limits are reached sooner. Measure with the tokenizer of **your** model and with your texts.

**Why models miscount letters.** "strawberry" consists of perhaps two or three tokens. The model does not see any letters, only numbers for these pieces. For letters, let it write a small program.

**The similarity that means nothing.** "You can cancel" and "You cannot cancel" are 0.9 similar, because the topic is the same. Embeddings measure "what is it about?" and not "is it true?". So a search always finds the right topic and sometimes the opposite. A reranker or the model itself has to read the texts before you rely on them.

## Interview questions
**What is a token, and why is it important for the cost?** A piece of text, about four English letters. You pay for each token in the input and in the output, with **every** request. In a chat, the entire history is sent again each time, so long conversations become more and more expensive.

**What is an embedding, and how do you compare two?** A list of numbers that describes the meaning. You compare them with cosine similarity. If all vectors have the length 1, the simpler dot product gives the same order.

**Why can a long prompt give worse answers?** The more text there is, the harder it is to find the important part. Models often overlook things in the middle. So put the important things at the beginning or the end, and leave out the rest.

**Why is a model bad at counting letters?** It does not see letters. "strawberry" consists of two or three tokens for it.

**May you mix embeddings from two models?** No. Each model has its own map. If you change the model, you have to calculate all embeddings again.
