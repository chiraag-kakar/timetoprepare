---
tags: ["token budget", "extractive", "question-aware", "exceptions"]
sources: [["LLMLingua", "https://llmlingua.com/"], ["The LLMLingua paper", "https://arxiv.org/abs/2310.05736", "2023"], ["LongLLMLingua", "https://arxiv.org/abs/2310.06839", "2023"]]
---

**The question.** The refund policy of a company has 50 pages. An assistant should answer questions about it, cheaply and quickly. How do you shorten it so that nothing important is lost?

## The short answer
Do not shorten **the text**. Choose the **right parts** for each question, and take the exceptions that belong to them along. Leave the chosen sentences unchanged. Only if it still does not fit, remove filler words. Then test with questions whose answer lies in an exception.

## Why this is dangerous
"Money back within 30 days" is on page 3. "This does not apply to personalised products" is on page 41. A summary keeps the rule, because it is the main statement, and drops the exception, because it looks like a detail. The assistant then promises something wrong, and sounds sure of it.

**A summary keeps what is frequent. A policy lives from what is rare.**

## Four ways, from safe to risky

| Way | What it does | Risk |
|---|---|---|
| Choose | takes whole paragraphs that fit the question | an important one is not found |
| Extract | takes single sentences, word for word | the reference is lost ("this" means what?) |
| Remove words | a small model deletes words that are easy to guess | a small word such as "not" disappears |
| Summarise | a model writes a new, short text | something is changed or invented |

The well-known method for the third way is LLMLingua. A small language model estimates how predictable each token is, and removes what adds little. A further version also looks at the question. The authors report up to 20 times shorter prompts on their tests. For rules and contracts, I would not go nearly that far.

## The design

```diagram
d (0,0) 50 pages
s (1,0) Choose parts
e (2,0) Add exceptions
b (3,0) Fit budget
m (3,1) Model
t (1,1) Test cases
d -> s
s -> e
e -> b
b -> m
t -> s
t -> b
```

**Once, when the document is stored**
1. Cut by paragraphs, and note the number and heading of each one.
2. Look for references: "except", "unless", "does not apply to", "see section 9". Store them as **connections** between paragraphs.

**For each question**
1. Find the paragraphs that fit.
2. Follow the connections and add the exceptions, even if they do not resemble the question at all.
3. Fill the budget in a fixed order: exceptions and conditions first, then the rule, then explanations and examples.
4. If something had to be left out, tell the model: "Section 12 was not included."

## The numbers
50 pages · 500 words = 25,000 words, so about 33,000 tokens. The chosen parts have about 1,500.

But calculate honestly. If **all** users ask about the same policy, you can also send the whole text and use [prompt caching](/lessons/prompt-caching). If reading from the cache costs a tenth, 33,000 tokens cost as much as 3,300. That is not much more than a shortened version, and **nothing** is lost. Compression is worth it if the texts are different each time, or if they do not fit at all.

## When something fails
- **"Not" was removed.** Protect negations, numbers, units, names and dates by a rule. They are never deleted.
- **The exception was not found.** Its paragraph does not say "refund" but "engraved goods". This is what the stored connections are for.
- **The answer is right, but the source is wrong.** Each shortened passage keeps the number of its original, so that a person can look it up.

## Interview questions
**How do you test whether too much was removed?** Write 50 questions, at least 20 of them about exceptions. Ask with the full text and with the shortened one, and compare the answers. Then make it shorter, step by step, until the first exception is missing. Your budget lies above this point.

**Why not simply use a model with a very long context?** You can. But you pay for every token and wait longer, and models overlook things in the middle more easily than at the beginning or the end. A clean selection is often cheaper **and** more accurate.

**How do you shorten a long conversation?** In a different way. Decisions, open points and numbers are kept in a short list. The last few messages remain word for word. The rest is stored outside and can be looked up. See [agent memory](/lessons/agent-memory-and-the-harness).

**Who decides what must never be left out?** Not the engineer. Let the department that owns the policy mark the paragraphs.
