---
sources: [["RFC 9110: conditional requests", "https://www.rfc-editor.org/rfc/rfc9110#name-conditional-requests", "2022"]]
---

## The problem, step by step
1. Ann loads article 7: price 10, text A.
2. Ben loads article 7: price 10, text A.
3. Ann saves: price **12**, text A.
4. Ben corrects the text and saves everything: price 10, **text B**.

Ann's price has disappeared. Nobody got an error. This is a **lost update**, and a database transaction does not help: between loading and saving lie minutes and a person.

## The solution with standard HTTP
The answer carries a mark for the version, the **ETag**:
```
GET /articles/7
200 OK
ETag: "v18"
```
When saving, the client says which version it started from:
```
PUT /articles/7
If-Match: "v18"
```
The server checks and writes in **one** step:
```sql
UPDATE articles SET price = 10, text = 'B', version = version + 1
WHERE id = 7 AND version = 18;
```
0 rows changed? Then somebody was faster. The answer: **412 Precondition Failed**. Ben's app loads version 19 and shows both.

If `If-Match` is missing, answer **428 Precondition Required**. Otherwise the first careless client undermines the protection for everybody.

## What does Ben see?
"Error 412" helps nobody. Three levels:
1. **Combine by itself**, if different fields were changed: Ann the price, Ben the text. No question necessary.
2. **Ask**, if it is the same field: "Ann changed the price to 12 two minutes ago. Yours: 11."
3. **Never** throw Ben's text away. He typed it.

Smaller requests avoid most conflicts: `PATCH` with only the changed field instead of `PUT` with everything.

## The same mark saves traffic
When loading again:
```
GET /articles/7
If-None-Match: "v19"
304 Not Modified          (no body)
```
100 KB become about 200 bytes. A list that is asked for every 10 seconds then costs almost nothing.

**Strong or weak?** `"v19"` promises: byte for byte the same. `W/"v19"` only says: the same in meaning, for example compressed differently. `If-Match` requires the strong one. A proxy that compresses may turn a strong one into a weak one. This is a popular source of puzzling 412 errors.

## When something fails
**The first answer gets lost.** Ben saves with v18, the server writes v19, the connection breaks. Ben's app repeats with v18 and gets 412, although **his own** change is there. So also send an idempotency key, or compare the content when a 412 comes: if it is already as desired, it was successful.

**The mark is calculated from the content** (hash). It works, but you have to build the entire answer before you can say 304. A version number from the database is cheaper.

## Interview questions
**409 or 412?** 412 if a condition in the header is not fulfilled. 409 if the state in general does not allow it, for example cancelling an order that has already been sent.

**Why not lock the document while Ann is editing?** Ann goes to lunch. If at all, then with an end time, and only as a hint: "Ann is editing at the moment."

**And if ten people write at the same time?** Then this is the wrong tool. Take [CRDTs](/lessons/crdts-data-that-merges-by-itself) or operations that are combined, as in Google Docs.

**What about two counters?** Do not send "set to 41", but "add 1". Such an operation does not depend on the version.
