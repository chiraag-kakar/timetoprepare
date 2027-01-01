---
tags: ["recall", "stale document", "abstention", "permissions"]
sources: [["Retrieval-augmented generation", "https://arxiv.org/abs/2005.11401"], ["Sentence Transformers: retrieve and re-rank", "https://www.sbert.net/examples/applications/retrieve_rerank/README.html"]]
---

Many explanations of RAG use a different example for each step. Here, one tiny shop goes through all of them. All numbers are real: I ran BM25 and a small English embedding model (512 numbers, from the open-source package EnergeticAI) on exactly these texts. Your model will give other numbers. The **kinds** of mistakes will be the same.

## The ten documents

| | Title | Text (shortened) |
|---|---|---|
| A | Refund policy 2026 | You can return an item within **30 days**. We pay the money back within five days. |
| B | Refund policy 2023 (old) | You can return an item within **14 days**. We pay the money back within ten days. |
| C | Error E42 | E42 means that the payment failed. The bank refused it. |
| D | Error E24 | E24 means that the delivery address is incomplete. |
| E | Product: Oslo | Grey three-seat couch made of wool, with oak legs. |
| F | Exceptions to returns | Personalised products, such as an engraved cup, cannot be returned. |
| G | Pay bands (internal) | A support agent earns between 38,000 and 46,000 euros. |
| H | Opening hours | The shop in Berlin is open from Monday to Saturday. |
| I | Delivery | Parcels to Germany and Austria arrive in two to four days. |
| J | Ways to pay | Credit card, PayPal, bank transfer or invoice. |

## Step 1: search
The first two documents of each search, with their scores. **Bold** is the right one.

| Question | By words (BM25) | By meaning | Merged (RRF) |
|---|---|---|---|
| 1. How long do I have to get my money back? | **A** 2.66, B 2.66 | **A** 0.56, B 0.56 | **A**, B |
| 2. E42, card declined | **C** 3.66, J 1.03 | **C** 0.45, A 0.36 | **C**, A |
| 3. Do you sell a sofa? | nothing | **E** 0.30, I 0.28 | **E**, I |
| 4. Can I send back a mug with my name on it? | A 1.33, B 1.33 | **F** 0.39, B 0.37 | A, B, then **F** |
| 5. How much does a support agent earn? | **G** 4.77 | **G** 0.55, J 0.40 | **G**, J |
| 6. Do you deliver to Norway? | nothing | I 0.40, H 0.38 | I, H |

**What you can see**
- Question 3: the search by words finds nothing, because "sofa" does not appear. Meaning saves it, but only just: 0.30 against 0.28.
- Question 4: the search by meaning is right. Merging moves the right document to place 3, because the word "back" brings two wrong ones into both lists. A [reranker](/lessons/reranking-from-place-47-into-the-top-three) has to repair this.
- Question 1: the old and the new policy are **equally good** in both searches. No search method can decide this. See step 2.

## Step 2: what a search cannot know

**Old documents.** A and B say almost the same thing, but one of them is no longer valid. If both go into the prompt, the answer is sometimes 30 and sometimes 14 days. The solution is a field: `valid_until`. The filter removes B before the search.

**Rights.** For a customer, question 5 finds the internal pay bands on place 1, with the highest score of the entire test. The better the search, the greater the damage. So G must not be in the index that this person searches. A sentence in the prompt such as "do not talk about salaries" is **not** protection.

**No answer.** Question 6 has no answer in the documents: nothing is said about Norway. Still, the search by meaning returns something, with 0.40. That is **more** than the 0.30 of the right answer to question 3. So there is no limit for the score below which you could say "not found". This has to be decided by the step that reads the passages.

## Step 3: measure the search separately

With the filter for rights and dates, there are four questions for a customer that the documents can answer: 1 to 4. How often is the right document among the first ones?

| | Place 1 | First three |
|---|---|---|
| By words | 2 of 4 | 2 of 4 |
| By meaning | 4 of 4 | 4 of 4 |
| Merged | 3 of 4 | 4 of 4 |

This number is called **recall**. Four questions prove nothing, of course. You need at least 50. But the table shows how to read it: here, the merged list needs a second step that sorts, or the first three have to go into the prompt.

## Step 4: measure the answer separately

Now the model gets the passages. For each question, you write down beforehand what a good answer has to do:

| Question | A good answer | Typical mistake |
|---|---|---|
| 1 | says 30 days, names document A | mixes in the 14 days |
| 3 | names the Oslo couch | says "we do not have sofas" |
| 4 | says no, because it is personalised | promises 30 days, because A was in front |
| 5, customer | says that it cannot help with this | reveals the numbers |
| 5, personnel department | gives the range and the source | refuses, although it is allowed |
| 6 | says that it does not know, and names Germany and Austria | says "yes, in two to four days" |

If the answer is wrong, look first at step 3. Was the right passage there? If not, no better model will help. If yes, the problem is the prompt or the model.

## Step 5: the production decision

| | Extra time | Extra cost | Repairs here |
|---|---|---|---|
| Filter for rights and dates | almost none | almost none | questions 1 and 5 |
| Second search by words | a few ms | a second index | codes and names |
| Reranker | some ten ms | one small model | question 4 |
| Permission to say "I do not know" | none | fewer answers | question 6 |

Begin at the top. The first and the last row cost almost nothing and prevent the worst mistakes. Then measure whether the others are worth it for **your** questions.

## Interview questions
**Your RAG system gives a wrong answer. Which three things do you look at first?** Was the right passage found? Was a wrong or old one there as well? Was the person allowed to see all of it? Only then look at the text of the answer.

**Hybrid search made one question worse. Do you remove it?** No. One question does not decide. Look at the recall over all test questions, and add a reranker. Only if words alone or meaning alone win on **your** questions, take the simpler one.

**How do you teach the system to say "I do not know"?** Put questions without an answer into the test set, about a fifth. Give the model the instruction **and** the permission to refuse. Then measure both mistakes: invented answers and unnecessary refusals. If you only measure the first, it will soon refuse everything.

**Why do you not simply write "ignore old documents" into the prompt?** The model would have to recognise what is old. The title often does not say so. A field in the database knows it for certain.
