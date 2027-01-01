---
tags: ["conflict", "feedback", "disagree and commit"]
sources: [["Amazon: leadership principles (have backbone; disagree and commit)", "https://www.amazon.jobs/content/en/our-workplace/leadership-principles"], ["Google: how to do a code review", "https://google.github.io/eng-practices/review/reviewer/"]]
---

Two engineers argue about a database. For three weeks. The real question is another one: Ben was called at night four times because of the old one, and nobody asked him about it.

Most technical conflicts are about something that nobody has said aloud.

## Four steps
1. **Find the worry.** “What would have to happen for this to go wrong, in your view?”
2. **Say it back** until the other person says “exactly”. Before that, your arguments are not heard.
3. **Agree on what counts.** “We both want fewer calls at night. Which of the two ways can we test by Friday?”
4. **Decide, with a date for looking again.** Write down the reason. See [decisions](/lessons/the-architects-craft).

**Example with numbers.** Two options, one doubt: is the new database fast enough for 2,000 writes per second? An afternoon with a test: 3,400. Now the discussion is about the cost and no longer about fear. An experiment of four hours ended a dispute that had cost six people three meetings, 18 hours.

## Disagree, then carry it
Sometimes the decision goes against you. Then there are two honest ways: say once more, clearly, what the risk is and who decides, or **carry it as if it were yours**. What destroys trust is the third way: agree in the room and complain in the corridor.

It is different if people could be harmed or a law broken. Then go to the next level, and say beforehand that you will do so.

## Saying no
Weak: “We don’t have time.” Better: “We can do it. Then the invoice correction moves to May. Which one is more important to you?” A no with a price is an offer.

| Somebody asks for | Answer that helps |
|---|---|
| everything, by Friday | “What must work on Friday? I can promise this part.” |
| a quick exception | “Once, yes. I write down why, and when it goes away.” |
| something you think is wrong | “I see this risk. What do you know that I do not?” |

## Feedback in three sentences
What I saw, what it did, what I wish. “In the review yesterday you wrote ‘obviously wrong’. Dia did not upload anything for two days. Please write what would be better instead.” Soon, in private, about one thing. Praise works the same way, and is rarer.

## When to let it go
Not every difference is worth an hour. If it can be changed back tomorrow, let the other person decide. Keep your energy for interfaces, data formats and security.

## Common mistakes
- In the interview: a conflict in which you were simply right.
- “We found a compromise” without saying which.
- Winning by rank or by staying longest.

## Interview questions
**Tell me about a disagreement with your manager.** Show that you said it directly, with a risk in numbers and a suggestion. Say what was decided and that you supported it. If you were right in the end, say so in half a sentence and not as a triumph.

**Your colleague blocks every change in review. What do you do?** Talk in private and ask what worries him. Often there is a reason, such as an old incident. Then agree on rules for everybody: what must be changed, and what is only a wish. If nothing helps, bring in the lead, and tell him beforehand.

**How do you give feedback to somebody with more experience?** As an observation and a question: “I saw that the last three designs had no plan for going back. Is that on purpose?” Respect does not mean silence.

**When did you change your mind?** Have an example ready, with what convinced you: a number, a test, a question. Somebody who has none seems not to listen.
