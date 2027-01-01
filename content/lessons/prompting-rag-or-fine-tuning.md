---
tags: ["prompting", "RAG", "fine-tuning", "distillation"]
sources: [["LoRA", "https://arxiv.org/abs/2106.09685"]]
---

Your model does not yet do what you want. There are three ways to change this: write a better **prompt**, give it the right **documents** (RAG), or **train** it further (fine-tuning).

## Which one, and when?
- **Prompt**: the model could do it, but you have not said clearly enough what you want. This takes minutes. Always begin here.
- **RAG**: it lacks **knowledge**, for example about your products or yesterday's news. You put the right pages next to the question. You can change a page at any time and name the source.
- **Fine-tuning**: it lacks a **habit**. It should always write in a certain style or form, or do one narrow task thousands of times a day. You show it many examples, and its numbers are changed.

A picture: RAG is an open book in the exam. Fine-tuning is practising before the exam. Practice helps with **how** you do something. For facts that change, the book is better.

**Distillation** is a variant: a large model creates examples, and a small one is trained with them. The small one is then cheaper and faster for this one task.

## Is it worth it? A calculation
You sort 200,000 emails a day into 12 categories. A large model with a long prompt manages 94%.

| | Large with prompt | Small, fine-tuned |
|---|---|---|
| Input per email | 2,500 (2,000 of them examples) | 500 |
| Example price per million | 3 $ | 0.30 $ |
| Per day | 1,500 $ | 30 $ |
| Quality | 94% | 93% after training |

In a month, you save about 44,000 dollars. For this, two weeks of work are worth it. With 500 emails a day, you would save 110 dollars a month, and it is not.

**How it goes wrong**
1. The 3,000 training examples come from the old system. It made 8% errors. The new model learns the errors as well.
2. The test cases come from the same week as the training. In the test 97%, in operation 85%: it has learned the week by heart.
3. In spring there is a 13th category. With a prompt, that is one sentence. With a trained model, it is new examples, training, testing and release.

So the order is: prompt, examples, search, and only then training. And keep the prompt version as a fallback for new cases.

## Decide in two minutes
Ask three questions, in this order:

1. Could a clever new colleague do it **if he had the right document in front of him**? Yes: search (RAG).
2. Could he do it with ten lines of instructions and three examples? Yes: prompt.
3. Would he need weeks of practice, and do you have a thousand good examples? Only then: training.

**What you take on with a trained model:** each new base model means training and testing again. If a better model appears every few months, a prompt moves in a day, and your training does not.

## Interview questions
**A customer wants the model to know their products. Do you fine-tune?** No. Products are facts that change. Use RAG: a changed price is right immediately, and the answer can name its source. After fine-tuning, you would have to train again with each change, and the model could still mix up facts.

**When is fine-tuning the right choice?** When prompts and examples are no longer enough and the task is stable and frequent. For example: sort one million emails a day into 40 categories. Then a small, trained model is cheaper and faster than a large one with a long prompt.

**In which order do you proceed?** First build a set of tests. Then a better prompt, then examples, then RAG, then a different model, and only then training. Each step is more expensive than the previous one.

**What do you need for fine-tuning?** Hundreds to thousands of clean examples, separate test data that was never used for training, and somebody who repeats it when a new base model comes out.

**Can you combine them?** Yes. A small trained model for the form, with RAG for the facts.
