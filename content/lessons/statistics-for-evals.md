---
sources: [["Adding error bars to evals", "https://arxiv.org/abs/2411.00640", "2024"]]
---

## How uncertain is one number?
92 of 100 cases passed. If you had drawn 100 other cases, it would not be exactly 92 again. The rule of thumb for the 95% range:

```
± 2 · sqrt( p · (1 − p) / n )        p = 0.92, n = 100:  ± 5.4 points
```

| Cases | Pass rate 90% | |
|---|---|---|
| 50 | ± 8.5 | tells you only rough things |
| 100 | ± 6 | |
| 400 | ± 3 | |
| 1,000 | ± 1.9 | |
| 10,000 | ± 0.6 | |

Four times as many cases halve the uncertainty. So 88 against 92 with 100 cases each can easily be chance.

**The rule of three**: 0 errors in 100 cases does not mean "0%". It means: probably below 3 / 100 = 3%. If you want to show that a dangerous error is rarer than 0.1%, you need 3,000 cases without a single one.

## The trick: compare in pairs
Let both versions answer **the same** 100 cases, and look only at the ones that differ:

| | B passed | B failed |
|---|---|---|
| **A passed** | 86 | 2 |
| **A failed** | 6 | 6 |

Now you no longer compare 88 with 92, but 6 improvements with 2 deteriorations. Is this chance, like 6 heads in 8 throws of a coin? The probability for 6 or more, or equally extreme on the other side, is 29%. So **not proven**.

With 300 cases and 18 against 6: about 2%. Now it is convincing. And the 6 cases that became worse are the most valuable thing you will read today.

## Sources of noise

| Noise | Remedy |
|---|---|
| The model answers differently each time | each case 3 to 5 times, count the share |
| The judge makes mistakes | check 100 cases against people |
| The cases are similar to each other | 100 questions about **one** document count like a few |
| You tried 20 prompts and took the best | one of 20 is "significant" by chance: check it on **new** cases |

## Worked example: the judge distorts
The LLM judge recognises 95% of the good answers as good, and accepts 20% of the bad ones by mistake. It reports 80% passed. How many are really good?

```
0.95 · x + 0.20 · (1 − x) = 0.80      →  x = 0.60 / 0.75 = 80%
0.95 · x + 0.20 · (1 − x) = 0.90      →  x = 0.70 / 0.75 = 93%
0.95 · x + 0.20 · (1 − x) = 0.50      →  x = 0.30 / 0.75 = 40%
```
At 80% the errors happen to cancel out. If your system is bad, the judge makes it look better: 40% becomes 50%. So write down both error rates of the judge, and not just "90% agreement".

## Interview questions
**How large should the first test set be?** 50 to 100 cases that you have read yourself. With them, you find **large** errors, and at the beginning there are only large ones. For fine differences later, several hundred.

**The average rose by 2 points. Do you publish it?** I look at groups: language, customer type, topic. +5 for English and −8 for Hindi can also be +2 on average. For important groups, I set a lower limit that must not be broken.

**Offline it is better, online it is not. Why?** The test cases no longer resemble real questions, the judge rewards something that people do not value (length), or it has become slower. Take new cases from the real logs every month.

**Must every change be significant?** No. A change that makes things simpler or cheaper only has to be **not worse**. For this, fix beforehand how much loss you would accept, for example 1 point.
