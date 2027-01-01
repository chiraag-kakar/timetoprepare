---
tags: ["chaos engineering", "blast radius", "control group", "abort condition"]
sources: [["Automating chaos experiments in production", "https://arxiv.org/abs/1905.04648", "2019"], ["Sticky canaries (talk)", "https://www.infoq.com/presentations/sticky-canaries/"]]
checked: "2026-12-31"
---

**Netflix** intentionally breaks parts of its own system during normal operation. This is called **chaos engineering**. It sounds reckless, but it is a carefully planned experiment.

## Not at random, but with a claim
An experiment begins with a sentence that could be wrong: "If the recommendations fail, people can still start a film." Then you test it.

Think of a fire drill. You do not want to find out during a real fire that the emergency exit is blocked.

## How it works
Their platform **ChAP** takes a small part of the users, about 1%. Half of them go to a normal new copy of the service (**control group**), half to a copy in which a mistake or a delay is built in (**experiment group**). Both copies are equally small and new, so the only difference is the failure.

They mainly measure **how many films are started per second**, because this is what matters to people. If the experiment group becomes clearly worse, the experiment stops automatically.

## Why half and half, and why so small?
The experiment does not compare "with a fault" against "all the others". The large rest runs on warm, old servers. A fresh copy is always a little slower at the beginning. So **two** fresh copies are created, each with about 1% of the size of the service, one with the fault and one without.

And the users are **sticky**: whoever is in the experiment stays in it for its duration. Otherwise the same person would have a disturbed request once and a normal one the next time, and the effect would be blurred.

How to choose the share? An earlier paper of the team used 0.3% of the traffic. Too much hurts customers, too little shows nothing. With 1% errors expected and 10,000 requests in the group, you see a doubling clearly. With 200 requests you do not.

**What you can copy**: write down the claim first, and define when it stops automatically.

**What not**: beginning in production. Without good monitoring and a button that stops everything, it is not an experiment. Start in the test environment with **one** question: what happens if service X answers after 5 seconds and not at all?

## Interview questions
**How would you test that your service survives the loss of a dependency?** 1. Say what should happen: "Without recommendations, we show a fixed list." 2. Try it in the test environment: refuse the connection, and also try **slow** answers, because these are more dangerous than refusals. 3. Then in production with 1% of the users and automatic stopping. 4. Watch: does the time limit work, does the replacement appear, do retries pile up? 5. Repair, and repeat the experiment.

**Design a chaos experiment for the checkout.** *Claim*: if the coupon service fails, people can still pay, but without a coupon. *Group*: 0.5% of the visitors, on a weekday morning with the team present. *Fault*: the coupon service answers only after 10 seconds. *Measure*: completed orders compared with the control group. *Stop*: if they fall by more than 2%, or after 20 minutes. *Afterwards*: write down the results and create tasks. Do not begin with the payment itself, as long as you know that something there does not work.

**What is the blast radius?** How many people are affected if something goes wrong. Keep it small in number and short in time, and enlarge it only when you have gained trust.

**Who is ready for this?** Teams with good monitoring and a quick way back. If you already know weaknesses, repair these first. You do not need an experiment to find them.
