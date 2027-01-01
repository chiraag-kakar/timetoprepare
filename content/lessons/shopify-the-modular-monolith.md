---
tags: ["modular monolith", "boundary", "coupling", "microservices"]
sources: [["Deconstructing the monolith", "https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity", "2019"], ["Enforcing modularity with Packwerk", "https://shopify.engineering/enforcing-modularity-rails-apps-packwerk", "2020"], ["A Packwerk retrospective", "https://railsatscale.com/2024-01-26-a-packwerk-retrospective/", "2024"]]
checked: "2026-12-31"
---

**Shopify** runs online shops for millions of merchants, with one very large program in Ruby on Rails. Many expected them to divide it into hundreds of small services. They chose a different way: the **modular monolith**.

## The problem
In the large program, everything could call everything. A change to shipping broke the tax calculation, and nobody could keep track of the whole.

## What they did
They kept **one** program and **one** publication, but drew clear borders inside it. The code moved from technical folders ("models", "controllers") into **components** by business area: orders, checkout, billing. Each component has a public entrance, and its data belongs to it alone.

Think of a large flat with several rooms. You do not have to build a separate house for each person. Doors with rules are enough.

A tool, **Packwerk**, checks the code and reports each call that crosses a border without permission. So a machine watches the rules, and it does not depend on good will.

That was the plan. In 2024, the team that built Packwerk published what went differently. See below.

## What the team says today
Four years after its publication, the team wrote a retrospective about Packwerk. Two points are more useful than any success story:

- The tool was meant to check **dependencies**: may this package use that one at all? Most people, however, used the second function, **privacy checks**: "only call the public entrance". It was easy to understand and popular, but it was never the main idea.
- The privacy checks brought new problems. For example, public code had to be moved to a separate folder, which broke with the conventions of the framework.

In other words: the tool counted violations of a **form**, and the number could fall without the code becoming less entangled.

**What you can copy**: one program, clear areas, and a machine that checks the direction of the dependencies.

**What not**: measuring success by the number of violations. Ask instead: how many areas does a typical change touch? If this number does not fall, you have only moved folders.

## Interview questions
**Monolith or microservices for a team of ten? For five hundred?** For **ten**: one program with clear modules. Ten people can coordinate, and each additional service means its own deployment, monitoring and network errors. For **five hundred**: they would get in each other's way in one deployment, so a division by business areas makes sense. But even then only where it is really necessary, for example with different scaling. Shopify shows that a well-ordered large program also works with very many developers.

**How do you enforce boundaries inside one codebase?** 1. Divide by business area. 2. Each module offers a small public interface. 3. An automatic check in the build refuses forbidden calls. 4. Each module owns its tables, others must not read them directly. 5. Begin with a list of the existing violations, allow no new ones, and reduce the old ones step by step.

**When does a module become its own service?** If it needs a completely different scale, has special security rules, or its team must be able to publish independently. If the borders are already clean, this step is small.

**What does a function call have that a network call does not?** It is a million times faster, it does not fail halfway, and it can be part of a transaction. You give all this up with every service that you split off.
