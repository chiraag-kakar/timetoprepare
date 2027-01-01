---
title: "API design drills"
---

Ten minutes each. Write the endpoints first, then the errors, then what happens when a request is sent twice. Afterwards compare. There is never only one right answer. Background: [API design](/lessons/api-design-rest-graphql-grpc).

## A customer pays for an order. The network may fail after the payment.

```
POST /orders/{id}/payments
Idempotency-Key: 7f3c…
{ "amount": 4250, "currency": "EUR", "method": "card_81" }

201 { "id": "pay_9", "status": "pending" }
```

- The client makes the key **before** the first attempt and sends the same one again. The server stores key and answer, and returns the stored answer.
- The same key with another amount: 422. Otherwise an error in the client stays hidden.
- The amount is a whole number in cents.
- `pending` is honest. The result comes later, by webhook or by `GET /payments/{id}`.

## A list of 50 million orders, newest first, for a page with endless scrolling.

```
GET /orders?limit=50&after=eyJ0IjoiMjAyNi0wMy0wMVQx…
200 { "items": […], "next": "eyJ0Ijo…" }
```

- A **cursor** holds the sorting values of the last row: time and id. The query is `WHERE (time, id) < (…) ORDER BY time DESC, id DESC LIMIT 50`.
- With `page=40000` the database reads and throws away 2 million rows. And new orders move everything, so that rows appear twice.
- No total number. Counting is expensive, and nobody needs “of 50,000,000”.
- A maximum for `limit`.

## Two people edit the same document description.

```
GET /docs/5          →  ETag: "v17"
PUT /docs/5  If-Match: "v17"
200  or  412 Precondition Failed
```

The one who comes second gets 412, loads the new version, and decides. Without this, the last one overwrites the other without noticing. If the header is missing, answer 428. See [Concurrency over HTTP](/lessons/concurrency-over-http).

## A report takes three minutes to create.

```
POST /reports            202 Accepted, Location: /reports/88
GET  /reports/88         200 { "status": "running", "done": 0.4 }
GET  /reports/88         200 { "status": "ready", "file": "https://…" }
```

- Never keep the connection open for three minutes. Something in between cuts it.
- Say with `Retry-After` how long to wait. Offer a webhook.
- The link to the file is valid for a short time.
- The same request twice should not start two reports: use a key.

## Your mobile app has versions from the last three years. A field must change its meaning.

Do not change it. Add a new field and keep the old one: `price` stays, and `price_cents` comes. Both are filled until nobody reads the old one. **Measure** this, for example with the version that each app sends.

A new version (`/v2/…`) only if the whole model changes. Then write down until when v1 lives, and send a `Sunset` header.

Rules for clients from the first day: ignore unknown fields, and treat unknown values in a list as “other”.

## Errors that a client can work with.

```
422
{ "type": "https://api.example.com/errors/insufficient-stock",
  "title": "Not enough in stock",
  "detail": "Only 2 of “Lamp” are left.",
  "fields": { "items[0].qty": "max 2" },
  "trace": "a81c…" }
```

- A stable `type` for the program, a text for people. This is the format of RFC 9457.
- 400 cannot be read, 401 who are you, 403 you may not, 404 not there, 409 conflict, 422 understood but not possible, 429 too fast, 503 come back later.
- No stack traces and no SQL. The `trace` is enough to find the details in the log.

## Import 10,000 contacts in one call.

```
POST /contacts/import
207 or 200 { "results": [ { "row": 0, "id": "c_1" }, { "row": 1, "error": "invalid-email" } ] }
```

- Decide and say it: all or nothing, or row by row? For contacts, row by row.
- Each row has an external id. Then a repeated import updates and makes no copies.
- With more than about 1,000 rows, return 202 and work in the background.

## A chat: load messages, send, see who is writing.

- History: `GET /rooms/{id}/messages?before={message}&limit=50`.
- Send: `POST /rooms/{id}/messages` with an id made by the client. So the app can show the message at once and send it again without a double.
- Live: one WebSocket per device for everything. Messages have a number per room. After a break, the client says “I have up to 812”.
- “Is writing” is sent, but never stored. If it is lost, nothing is lost.

## Partners want to hear about events (webhooks).

```
POST https://partner.example/hooks
Webhook-Id: evt_5
Webhook-Timestamp: 1767225600
Webhook-Signature: v1,…
{ "type": "order.paid", "data": { "id": "o_1" } }
```

- The signature covers id, time and body. Without the time, an old message could be sent again.
- Repeat with growing pauses for up to three days. The partner must ignore an id that he already knows.
- Order is not promised. Therefore send the id, and the partner loads the current state.
- A page where the partner sees failed calls and can send them again. See [webhook platform](/lessons/design-a-webhook-delivery-platform).

## Search products with many filters.

```
GET /products?q=lamp&category=home&price[lte]=5000&sort=-rating&limit=24
```

- GET, so that the result can be cached and the link can be shared.
- A fixed list of filters and sorting fields, each backed by an index. Never pass free text on to the database.
- If filters can be nested, use `POST /products/search` with a body and say that it only reads.
- Return the numbers for each filter (“home: 132”) only when asked. They are expensive.
