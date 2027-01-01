---
tags: ["strategy", "greedy settlement", "integer money"]
sources: [["Java design patterns: strategy", "https://java-design-patterns.com/patterns/strategy/"]]
---

**The question.** Design Splitwise: groups, expenses that can be split in several ways, and settling debts with few payments.

## Requirements
- Somebody pays for several people.
- Split: equally, by exact amounts, or by percent.
- Show who gets or owes how much.
- Suggest as few payments as possible.

## The classes
- **Split** (interface): `shares(amount, people)` returns the share of each person.
- **Equal**, **Exact**, **Percent**: three versions.
- **Ledger**: knows one balance for each person. Can do `add(...)` and `settle()`.

```classes
L (1,0) Ledger
S (1,1) Split
E (0,2) Equal
X (1,2) Exact
P (2,2) Percent
L uses S
E is S
X is S
P is S
```

## How we get there
You could store every debt: Ann owes Ben 10, Ben owes Cat 10. Then Ann pays Ben, and Ben pays Cat. But Ann could pay Cat directly.

The better idea: only store **one number per person**: what they paid minus what they used. Positive means they get money. The sum of all balances is always **zero**. This is a free check.

## The complete code
[[class-design]]

## Walk through an example
Ann pays 100 euros for Ann, Ben and Cat, equally. We calculate in cents: 10,000 / 3 = 3,333, remainder 1. So 3,334, 3,333 and 3,333. The remaining cent goes to the first person. Balances: Ann +6,666, Ben −3,333, Cat −3,333. Sum 0.

Then Ben pays 30 euros for Ben and Cat: 1,500 each. Ben: −3,333 + 3,000 − 1,500 = −1,833. Cat: −4,833. Ann +6,666.

**Settling**: the one with the highest debt pays the one with the highest claim. Cat pays Ann 48.33. Ben pays Ann 18.33. Done, two payments.

## What typically breaks, and a test for it
100 euros divided by 3 is 33.33 three times, together 99.99. One cent has disappeared, and after a year nothing adds up. Calculate in cents: 10000 / 3 = 3333, remainder 1. The first person gets 3334. Test the rule that must **always** hold: the sum of all balances is 0. For percentages, too: 33% + 33% + 34%. And the well-known greedy settling is not always the smallest number of payments. With the balances +7, +5, -3, -4, -5, it needs 4 payments, although 3 are enough: -5 pays the +5, and -3 and -4 together pay the +7.

## Interview questions
**Why whole cents?** Because a computer cannot represent decimal numbers such as 0.1 exactly. 0.1 + 0.2 gives 0.30000000000000004. After a thousand bookings, cents are missing. With whole numbers this does not happen.

**Does this method always find the smallest number of payments?** No. It needs at most n − 1, because each payment brings at least one person to zero. For the real minimum, you would have to find groups whose balances add up to zero, and that takes extremely long with many people. Say this openly and stay with the simple method.

**Add "split by shares", for example 2 : 1 : 1.** A new class `Shares`. Nothing else changes.

**Delete an expense?** Do not delete, but book the opposite. So the history remains comprehensible.

## The same question at large scale
50 million people, 14 million expenses a day, so 170 per second. The load is small, correctness is the task.

```diagram
a (0,1) App
s (1,1) Expenses
d (2,1) Database
b (2,0) Balances
q (2,2) Events
n (3,2) Messages
p (1,0) Pay
a -> s
s -> d
s -> b
s -> q
q -> n
s -> p
```

- The app works **without a network** and gives each expense a unique id. If it is sent twice, it only counts once.
- Data is divided by **group**. So all bookings of a group are in one transaction.
- The expenses are the truth, and balances are calculated from them. Every night it is checked whether they match.
- If two people change the same expense, a version number notices it, and the second one is asked to look again.
