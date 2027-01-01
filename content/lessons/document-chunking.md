---
tags: ["fixed-size", "recursive", "semantic", "overlap", "parent document"]
sources: [["Claude docs: prompt caching", "https://platform.claude.com/docs/en/build-with-claude/prompt-caching"]]
---

In a RAG system you do not search in entire documents, but in pieces of them, called **chunks**. How you cut decides whether the right passage can be found at all.

## Why the size is important
Each piece gets **one** embedding, so one point on the map of meanings.

- **Too large**: ten topics are mixed. The point lies somewhere in the middle, and does not fit any question well.
- **Too small**: "It is 30 days." What is? The context is missing.

A good piece contains **one complete thought**. A useful start: 300 to 500 tokens, with an overlap of 10 to 15%, so that a sentence at the border is not torn apart.

## Ways of cutting
- **Fixed size**: every 400 tokens. Simple, but it cuts through sentences.
- **Recursive**: first by headings, and if a piece is too large, by paragraphs, then by sentences. This is a good standard.
- **Semantic**: a new piece begins where the topic changes. More effort.
- **By structure**: code by functions, tables as a whole with their heading.

Two additional methods often help a lot. **Small to large**: search with small pieces, but give the model the entire section around the one you found. **Context in the piece**: write the title, section and date in front of each piece: "Holiday policy 2026, section New employees: It is 30 days."

## Keep the exception with its rule
"Money back within 30 days" and "not for personalised products" are often far apart. If you cut between them, the search finds only the rule. Store the connection between the two pieces, or repeat the exception in both. [Context compression](/lessons/context-compression) shows how.

## The rule that lost its exception
A travel policy:

"Employees may book first class. **This applies only to flights longer than 8 hours.**"

Fixed size, 50 characters. The border falls exactly between the two sentences.

1. Question: "May I fly first class to Paris?"
2. The search finds the first piece. It fits perfectly: 0.91.
3. The second piece ("This applies only to ...") does not contain the words "first class". 0.55, place 14.
4. The model answers: "Yes." With a source. And it is wrong.

The error was made when cutting, and no larger model can repair it.

**What would have helped**

| Measure | Effect here |
|---|---|
| Overlap of 20% | helps if the exception is short |
| Cut at headings and paragraphs | both sentences stay together |
| Add the heading to each piece ("Travel policy > First class") | piece 2 is now found, too |
| Search small, hand over the entire paragraph | the model sees both |

**Test it** with 50 questions whose answer contains an "only if", "except" or "unless". For exactly these, compare two ways of cutting. The average over all questions hides the difference.

## Interview questions
**How do you cut a contract with 200 pages and tables?** 1. Extract the text and look at it yourself. Are columns, headers and tables right? 2. Cut by numbered clauses, because a clause is a complete thought. 3. Keep tables whole, repeat the column names, and add a short description in words. 4. Store with each piece: document, clause, page, date, rights. 5. Definitions such as "the Supplier" stand at the beginning of a contract. Add them if a piece uses them.

**What happens if pieces are too large or too small?** Too large: the search becomes inaccurate, and the model gets a lot of unnecessary text. Too small: the piece is found but cannot be understood.

**How do you know that the cutting is the problem?** Take 50 real questions and mark the right passage for each. Count how often it is among the first five results (**recall at 5**). If it is rarely there, look at the pieces in question. You will usually see the mistake immediately.
