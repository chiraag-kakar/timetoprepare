---
sources: [["Scaling LLM test-time compute", "https://arxiv.org/abs/2408.03314", "2024"]]
---

## Models that think first
A normal model begins its answer immediately. A **reasoning model** first writes a long train of thought, tries out ways and discards them, and only then answers. It was trained with tasks whose result can be checked, such as mathematics and code: ways that led to the right result were strengthened.

**What it costs.** You pay for the thinking tokens like output.

| | Normal | Thinking |
|---|---|---|
| Input | 2,000 | 2,000 |
| Thinking | 0 | 6,000 |
| Answer | 400 | 400 |
| Output paid | 400 | **6,400**, 16 times as much |
| Until the first word, at 80 tokens/s | 0.5 s | **75 s** |

So it is a question of the task:

| Worth it | Not worth it |
|---|---|
| finding an error across several files | summarising, translating |
| planning with many conditions | sorting into categories |
| mathematics, contracts with exceptions | looking up a fact |
| a decision that costs 1,000 euros if wrong | a chat that has to react quickly |

**Control**: set a limit or a level for thinking, and measure the pass rate at each level. Usually the curve rises steeply and then becomes flat. Stop at the bend.

**Do not prescribe the steps.** "Think step by step, first do A, then B" helped older models. Here it often disturbs. Give the goal, the conditions and how a good answer is recognised.

**Do not trust the train of thought.** What it writes there is not necessarily the real reason for its answer. Check the result.

## Models that see
A picture is divided into tiles, and each tile becomes a few tokens. One page can cost some hundred to a few thousand tokens, depending on the size and the model. If it is made smaller, small print becomes unreadable, and the model then **guesses**, without saying so.

**Typical weaknesses**: counting many objects, exact positions, small numbers in charts, handwriting, ticked boxes.

## Worked example: 10,000 scanned invoices
1. **Sort**: does the PDF contain real text? Then take this. It is exact and almost free. Only scans go further.
2. **Straighten**, improve the contrast, at least 200 dpi.
3. **Two independent ways**: classic text recognition and a vision model.
4. If both read the same total: good. If they differ: to a person.
5. **Calculate**: positions + tax = total?
6. Store for each value the page and the place, so that somebody can check it with one glance.

A calculation: 10,000 pages, 85% go through automatically, 1,500 to people at 40 seconds each = 17 hours. Without step 4, you would have saved these 17 hours, and perhaps 200 wrong payments would have gone out.

## Searching in documents with pictures
Either describe each picture and table in text once and search in the text, or use embeddings that place pictures and text in the same space. For tables, keep the structure (Markdown or HTML), otherwise the numbers lose their columns. When answering, also give the model the **picture of the page**, and not only the extracted text.

## Interview questions
**The user waits 60 seconds. What do you do?** Say what is happening, show intermediate results, let it continue in the background and send a message. And ask whether a quick answer now plus a thorough one later would be better.

**Can a small model that thinks beat a large one that does not?** Yes, for tasks with a checkable solution. For broad knowledge, no: thinking does not replace facts that it has never seen. There it needs search.

**What is "best of N"?** Let the model answer five times and choose the best one. This is only worth it if you can **check** cheaply which one is right, for example with tests.

**What new danger do pictures bring?** Instructions can be in the picture, also in pale writing that people do not notice. Text from pictures is foreign text and must be treated like that.
