---
tags: ["ADR", "reversible decision", "strangler fig", "influence", "technical strategy"]
sources: [["Architecture decision records, with examples", "https://github.com/joelparkerhenderson/architecture-decision-record"]]
---

The work of an architect consists less of drawing boxes than of **decisions** and of convincing people. This page shows the tools for this.

## Writing down decisions
An **architecture decision record (ADR)** is one page with four parts: the situation, the options, the choice, and the consequences, including the bad ones. It is stored next to the code. Its reader is somebody who asks in two years: "Why on earth did they do that?"

Sort decisions by how difficult they are to **undo**:

- **Easy** to undo (a library, the colour of a button): decide today, and let the team do it.
- **Hard** to undo (a database, a public interface, a programming language for ten teams): slow down, build a trial, ask those who will operate it.

The most common mistake is to treat both kinds the same.

## What a good record contains
1. **Situation** with numbers: what does the problem cost today?
2. **Options**, at least three, with the reason against each one. "Do nothing" is also one.
3. **Decision** and the one reason that decided it.
4. **What we accept**: the disadvantages, written openly.
5. **Owner**: one name, not a group.
6. **We look at it again if ...**: a number or an event, and not "when necessary".

The last point is the one that is missing most often. Without it, a decision is either forgotten or discussed again every month. A completed example is on the page about [three regions](/lessons/make-an-existing-product-active-in-several-regions).

## An example that is worth copying
**ADR 14: Orders remain in PostgreSQL** (accepted on 3 March, valid until: 5,000 orders per second)

- **Situation**: 400 orders per second, doubling every year. The main server is at 35%. Two people know DynamoDB, all twelve know SQL.
- **Decision**: we stay with PostgreSQL, with one larger server and two copies for reading.
- **Rejected**: DynamoDB. The reports need eleven different queries, and we would have to know them all in advance. Sharding: six months of work for a problem that we will have in three years.
- **Consequences**: one server remains a limit. We measure its load every month. At 60%, this decision is opened again.

It has 110 words. The most valuable lines are "rejected" and the number at which it no longer applies. In two years, a new colleague asks: "Why not DynamoDB?" The answer takes one minute and not one meeting.

**What goes wrong**: written afterwards, to justify something. Or only advantages. If a decision has no disadvantage in its text, nobody has thought about it. And never change an old one: write a new one that replaces it, and link both.

## Interview questions
**Tell me about a technical decision that you would make differently today.** They want to see that you learn. Structure: what we knew at that time. What we decided. Which sign I overlooked. What it cost. How we corrected it. What I check today because of it. Choose a real example and do not blame others.

**How do you replace a system that earns the money, while it is running?** Piece by piece and not all at once. The pattern is called **strangler fig**, after a plant that slowly grows around a tree:

1. Put a layer in front of the old system that passes everything through.
2. Rebuild **one** function.
3. Let both run at the same time and **compare the results**, without users noticing.
4. Move 1%, then 10%, then everybody. You can go back at any time.
5. The next function.
6. Agree before you begin who will switch off the old one, and when.

A complete rewrite often fails, because the old system continues to develop while you are copying it.

**Two strong teams disagree on the approach. What do you do?** 1. First agree on the **criteria** and their weight, before you talk about solutions. 2. Let each side explain the position of the other until they feel understood. 3. Ask: "What would have to be true for you to be wrong?" 4. If possible, let a small trial decide. 5. Decide by a fixed date and write it down. 6. After that, everybody supports it, and you look at it again at an agreed time.

**How do you achieve something without having the authority?** With a written proposal that you first show to the greatest sceptics. With a prototype and numbers. And by making the right way the easiest one: ready-made building blocks that people like to use, a so-called **paved road**.

**How do you say no?** Name the common goal, show what would have to be left out for it, and offer the smallest thing that helps.
