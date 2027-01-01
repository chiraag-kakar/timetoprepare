---
tags: ["versioning", "compatibility", "deprecation"]
sources: [["Google AIP-180: backwards compatibility", "https://google.aip.dev/180"], ["Hyrum's law", "https://www.hyrumslaw.com/"], ["RFC 8594: the Sunset header", "https://www.rfc-editor.org/rfc/rfc8594"]]
checked: "2027-01-01"
---

A plug socket has had the same shape for decades. Behind the wall everything has changed. Your interface is this socket: **you own the wall, and others own the plugs.**

## What breaks somebody, and what does not

| Change | Safe? |
|---|---|
| a new field in the answer | yes, if clients ignore unknown fields |
| a new optional parameter | yes |
| a new value in a list of states | often **not**: clients have no case for it |
| a field becomes required | no |
| a field is renamed or removed | no |
| a number becomes a text | no |
| a limit becomes smaller | no |
| the order of a list changes | it breaks somebody, even if you never promised it |

The last line has a name, **Hyrum’s law**: with enough users, everything that can be observed will be used by somebody.

## Rename in five steps (expand and contract)
`name` should become `first_name` and `last_name`.

1. **Add** the new fields. Answers contain all three.
2. Accept both when writing. If only `name` comes, split it, and note that you did.
3. Tell people, with a date and an example. Send the headers `Deprecation` and `Sunset`.
4. **Measure** who still uses `name`: count by API key. On day 1: 3,000 keys. After three months: 140. Write to these 140 personally.
5. Remove it when the number is 0, or when the date has come and you have spoken with the rest.

Steps 1 and 2 take a day. Step 4 takes months. Plan it like this.

## Versions
Sometimes the whole model changes. Then:

- **In the address**: `/v2/orders`. Visible, easy to route, easy to test. Most choose this.
- **In a header** with a date, as Stripe does: each customer stays on the version of his first day. Inside, a chain of small translators turns the newest answer into older ones. Convenient for customers, a lot of discipline for you.

Each living version costs: tests, documentation, security fixes. Two versions are fine. Five are a second product. So decide the end of v1 when you begin v2.

## The same for messages
Events in a queue live longer than requests. An event from last month is read with the program of today. Put a version into it, add fields only with a default, and check in the build whether the new form can read the old one. A schema registry does this.

## When you may break things
If you own every client and release them together, such as your own web page and its server. Even then, old pages stay open in the browser for hours. Keep the old way alive for a day.

## Common mistakes
- v2 that is v1 with nicer names. Nobody will move.
- Removing because “nobody uses it”, without a measurement.
- Promising for ever. Write into the documentation how long a version lives, for example 24 months.

## Interview questions
**Is adding a field always safe?** Only if clients ignore what they do not know. Some refuse unknown fields, and some store the answer in a narrow column. Say this rule on the first page of the documentation, and test it in your own library.

**How do you remove a field that 3 % still use?** Find out who they are, by key. Write to them, offer help, and do short planned breaks: remove it for 5 minutes at a date that you have announced. Those who have overlooked every mail will notice now. Then remove it.

**Version in the address or in a header?** The address is easier to see, to cache and to test. A header keeps addresses stable and allows small steps. For a public interface with many customers I would begin with the address, and change as little as possible.

**How do you keep old mobile apps alive?** They cannot be updated from outside. So never change a field that they read, let the app send its version, and build in from the first day a way to say “please update”. Then you can end support for very old ones.
