---
sources: [["Efficient guided generation", "https://arxiv.org/abs/2307.09702", "2023"]]
---

## Three levels

| Way | Valid form | Cost |
|---|---|---|
| Ask in the prompt | often | nothing |
| Check and repeat | almost always | a second call in the case of an error |
| **Constrained decoding** | **always** (if it is not cut off) | small, but the schema must be prepared once |

## How constrained decoding works
At each step, the model gives a score to every possible token, perhaps 100,000. Before one is chosen, a **grammar** looks: which tokens are permitted here at all? All others get the probability 0.

Schema: `{"size": "S" | "M" | "L"}`

| Written so far | Permitted next |
|---|---|
| (nothing) | `{` |
| `{"size": ` | `"` |
| `{"size": "` | `S`, `M`, `L` |
| `{"size": "M` | `"` |

At this point the model would like to write "medium". It cannot. The choice is only between S, M and L, and it takes the most probable one.

So that this is fast, the schema is translated beforehand into a state machine, with a list of the permitted tokens for each state. Where only one token is possible, the model does not even have to be asked.

## What can still go wrong
**The form is right, the content is not.** `{"amount": 100}` is perfect JSON, although the invoice says 1,000.

**No way out.** Schema: `"country": "DE" | "AT" | "CH"`. The letter is from Norway. The model **must** choose one of the three and lies in valid form. Always give a way out: `"unknown"`, or a field that may be empty.

**Cut off.** The limit for the output is reached in the middle of a list. The JSON is broken. Check the reason for the end before you read it.

**It thinks too late.** `{"decision": ..., "reason": ...}`: here the decision is made **before** the reasoning, and the reason only justifies it. The other way round is better: first `evidence`, then `decision`. The order in the schema is the order of thinking.

## Worked example: reading invoices
```
{ "evidence":  "exact quotation from the document",
  "net":  number | null,
  "tax":  number | null,
  "total": number | null,
  "currency": "EUR" | "USD" | "other" }
```
Then normal code checks:
1. Is `evidence` word for word in the document? If not, it was invented.
2. net + tax = total, with a tolerance of 1 cent?
3. Is the date in the past, the sum below the limit?

Whatever does not pass goes to a person, with the reason. In this way, a model with 94% becomes a process that knows **which** 6% it is not sure about.

## Which way for which case?

| Way | Form guaranteed? | Use |
|---|---|---|
| “Please answer as JSON” | no | never in production |
| ask, check, ask again | almost | if the provider has nothing better |
| tool call with a schema | yes or almost, depending on the provider | actions |
| constrained output | yes | extracting data |

In all four cases the **content** must still be checked. The guarantee covers brackets and types and never the truth.

## Interview questions
**Does the constraint reduce the quality?** It can, if it forces the model into an unnatural form, for example if it is not allowed to think first. Let it think freely, and only then fill in the schema. Or put the thinking field first.

**How do you change the schema when 20 programs depend on it?** Like every interface: only add optional fields, version, and store the version with the result.

**JSON or something else?** For a table with 500 rows, JSON repeats every field name 500 times. CSV or lines need far fewer tokens. JSON for nested things, lines for flat ones.

**What does this have to do with security?** Everything the model writes is untrusted, valid or not. A field `url` can contain a harmful address, and a field `sql` can delete a table. Check the **values** against a list of what is permitted.
