---
tags: ["unit", "integration", "end-to-end", "contract test", "mock"]
sources: [["Playwright: best practices", "https://playwright.dev/docs/best-practices"]]
---

Tests give you the confidence to change code. Without them, every change is a risk, and after some time nobody dares to touch anything.

## Three levels
- **Unit tests** check a single function or class. They take milliseconds. Have many of them, especially for logic with many cases, such as prices or dates.
- **Integration tests** check how parts work together, for example your code with a real database. They find mistakes that unit tests cannot see, such as a wrong query.
- **End-to-end tests** operate the entire product like a user: log in, buy, pay. They are slow and break easily. So write only a few, for the most important ways.

## What makes a good test?
Test the **behaviour**, not the inside. "If the cart is worth 100 and the voucher is 10%, the price is 90" stays right, even if you rewrite the code completely. "The function calculateDiscount was called once" breaks with every tidying up.

A test has three parts: prepare, do, check. Its name says what should happen, for example `rejects_an_expired_voucher`.

## Mocks
A **mock** is a replacement for a real part. Use it for things that do not belong to you or cost money, such as a payment provider. Do not replace your own code, otherwise you are only testing your replacements. A **contract test** checks whether two services still have the same understanding of their messages.

## The suite that nobody believes any more
400 end-to-end tests. Each one fails by chance in 0.5% of cases. How often is everything green?

0.995⁴⁰⁰ = 13%. So 87% of all runs are red **without an error**. What happens then: people press "again" until it is green. And one day they do this with a real error as well.

**The way out**
1. Measure: which test was red and then green with the same code? Take these out of the main run immediately, with a ticket and a date.
2. Move downwards: most of the 400 check rules that a unit test checks in 5 milliseconds. Perhaps 20 remain at the top: log in, buy, pay.
3. Find the cause. It is almost always one of four: a fixed waiting time, data from another test, the real clock, or the network.
```
await sleep(2000);                              // guesses
await expect(page.getByText('Paid')).toBeVisible();  // waits until it is true
```
**Is a high coverage enough?** This test covers 100% and checks nothing: `total(cart);`. Change something in the code on purpose (`+` to `-`) and see whether a test turns red. Tools for mutation testing do this automatically.

## Interview questions
**What do you test, and at which level?** Logic with many cases: unit tests. Access to the database and interfaces: integration tests. The two or three ways that earn money: end-to-end. For each error that happened in production: a test that would have found it.

**Your end-to-end tests fail at random. What do you do?** Such tests are called **flaky**. They are dangerous, because people get used to ignoring red results. Take them out of the mandatory run, but with a ticket and a date. Then look for the reason. Usually it is a fixed waiting time ("wait 2 seconds") in place of "wait until the button is there", data that several tests share, dependence on the order, or the current time.

**How much coverage is enough?** Coverage shows which lines never ran in a test. It does not show whether the results are checked. 80% is a common value, but it is more useful to ask: which of the uncovered lines could do real damage?

**How do you test a function that uses the current time?** Pass the clock in as a parameter. In the test, you give it a fixed time.

**What is the best way to fix a bug?** First write a test that shows it. Watch it fail. Then repair the code, and the test stays forever.
