---
sources: [["OWASP: threat modeling", "https://owasp.org/www-community/Threat_Modeling"]]
---

A **threat model** answers four questions: What are we building? What can go wrong? What do we do about it? Was it enough? It takes two hours, and it is cheapest **before** the first line of code.

## 1. Draw it, and mark the borders
A shop: browser → web server → payment service → database, plus the payment provider and an internal tool for refunds.

A **trust boundary** is every place where data comes from somebody you trust less:

1. Browser → web server
2. Payment provider → our webhook
3. Internal tool → payment service
4. Build system → production

Most people only think of the first one.

## 2. Six questions at each border (STRIDE)

| | Question | Found here |
|---|---|---|
| **S**poofing | Can somebody pretend to be another? | Anybody can call our webhook and say "paid" |
| **T**ampering | Can somebody change data? | The price comes from the browser |
| **R**epudiation | Can somebody deny it? | Refunds without a record of who made them |
| **I**nformation disclosure | Can somebody read along? | `/orders/991` shows foreign orders |
| **D**enial of service | Can somebody stop it? | Card testing: 50,000 attempts with stolen cards |
| **E**levation of privilege | Can somebody get more rights? | Support staff can refund to any account |

## 3. Sort by risk
Likelihood · damage, each from 1 to 5. It does not have to be exact. It has to give an **order**.

| Threat | L | D | Together | Measure |
|---|---|---|---|---|
| Foreign orders readable | 5 | 4 | **20** | check the owner in every query, test with two users |
| Faked webhook | 4 | 5 | **20** | check the signature, and ask the provider before delivery |
| Refund by an insider | 3 | 5 | **15** | second person above 200 euros, only back to the original card |
| Price from the browser | 3 | 4 | 12 | send only the article number, calculate the price on the server |
| Card testing | 4 | 3 | 12 | limit per card, device and network, puzzle after 3 errors |

Accept the rest in writing, with a name and a date.

## 4. The webhook in code
```
sig  = header["X-Signature"]
want = hmac_sha256(secret, timestamp + "." + RAW_BODY)
if not constant_time_equal(sig, want): refuse
if abs(now - timestamp) > 300 seconds: refuse
if event_id already stored: answer "ok" and do nothing
```
Four details that are often wrong: the signature is calculated over the **raw** text and not over the parsed one. The comparison takes the same time for every input, otherwise the signature can be guessed piece by piece. The time prevents old messages from being sent again. The stored number prevents double processing.

## When something fails
**An attack is running.** Do you notice it? For each of the top five threats, there must be a **signal**: number of refused signatures, refunds per employee and day, orders that were requested by a foreign user. A measure without an alarm is only half finished.

## Interview questions
**How do you begin if there is no time?** With one drawing and three questions: What is the most valuable thing here? Who would want it? Which border protects it, and who has tested this border?

**Who should be there?** Somebody who builds it, somebody who operates it, and somebody who is allowed to think badly. Not only the security department.

**When do you repeat it?** When a new border appears: a new interface, a new provider, a new role. Not for every change of a colour.

**What is the most frequent serious finding?** Missing checks for each object: logged in, but not entitled. It cannot be found by a scanner, because the answer looks perfectly normal.
