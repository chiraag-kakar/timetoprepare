---
tags: ["query", "key", "value", "multi-head", "positional encoding"]
sources: [["Attention is all you need", "https://arxiv.org/abs/1706.03762", "2017"]]
---

**Attention** is the part of a transformer that lets each word look at the other words, to understand its meaning in this sentence.

## The idea
"The cat did not eat the fish, because **it** was not hungry." What does "it" mean? You look back and connect it with "cat". Attention calculates such connections for each token.

## Query, key and value
Think of a library. You come with a **question** (query). Each book has a **label** (key). You compare your question with all labels, and then read the **content** (value) of the books that fit, most of all the best ones.

For each token, the model calculates these three lists of numbers. Then:

1. Compare the query of "it" with the keys of all tokens. This gives a score for each.
2. Turn the scores into shares that add up to 1 (**softmax**), for example cat 0.8, fish 0.1, the rest 0.1.
3. Mix the values according to these shares. The result is a new description of "it" that contains a lot of "cat".

## Further parts
- **Multi-head**: this happens several times side by side. One "head" pays attention to grammar, another one to names or distances.
- **Positional encoding**: attention itself does not know the order of the words. So information about the position is added.
- **Causal masking**: when generating text, a token may only look **back**, because the future does not exist yet.
- After attention, a small **feed-forward network** processes each token on its own. Both together form a layer, and a model has dozens of them.

## Calculated by hand
Three words, and the last one, "it", asks. For simplicity, each word has only two numbers.

Question of "it": (1, 1). Labels: "cat" (2, 1), "mat" (0, 1), "it" (1, 0).

1. **Compare** (multiply and add): cat 1·2 + 1·1 = 3, mat 1, it 1.
2. **Divide** by √2, so that the numbers do not become too large: 2.12, 0.71, 0.71.
3. **Softmax** (e to the power of each, then divide by the sum): 8.3, 2.0, 2.0 → **67%, 16%, 16%**.
4. **Mix the contents**: 67% of cat, 16% of mat, 16% of it.

So "it" now carries mainly the meaning of "cat".

**Why long texts are expensive.** Each word asks all others: 1,000 tokens are a million comparisons, 100,000 tokens are ten billion. Ten times as long means a hundred times as many. This is where methods such as windows, sparse attention or grouped heads come in.

**What the weights do not prove.** The picture with bright lines looks like an explanation. But a model has dozens of layers with many heads each. A high weight in one of them does not mean that the word was decisive for the answer.

## Interview questions
**Explain self-attention in simple words.** Each word asks all other words how important they are for it, and then takes over information from them in proportion to their importance.

**What are query, key and value?** What I am looking for, what I offer, and what I hand over.

**Why does the effort grow quadratically, and what is done about it?** Each token is compared with each other one. Twice the length means four times as many comparisons. Solutions: a better use of the memory on the chip (FlashAttention), looking only at a window of neighbours (sliding window attention), and shared keys and values for several heads (grouped-query attention), which saves memory.

**What is a mixture of experts?** There are many feed-forward networks, but only a few of them are used for each token. So the model can be very large, but costs less to use.
