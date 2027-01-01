---
tags: ["resource", "idempotency key", "cursor pagination", "versioning"]
sources: [["RFC 9457: problem details", "https://www.rfc-editor.org/rfc/rfc9457", "2023"]]
---

An **API** is a contract between programs: "If you ask in this way, you get this answer." Others rely on it. So a good API is easy to understand, predictable, and does not change suddenly.

## The basics of REST
Name **things** with nouns, and use the HTTP methods as verbs:

- `GET /tasks`: read a list. `GET /tasks/42`: read one.
- `POST /tasks`: create. `PATCH /tasks/42`: change a part. `PUT`: replace completely. `DELETE`: delete.

The status tells the client what happened: **200** fine, **201** created, **400** wrong input, **401** not logged in, **403** not allowed, **404** does not exist, **409** conflict, **429** too many requests, **500** error of the server.

## Pagination
Never return a list without a limit. There are two ways:

- **Offset**: `?offset=20&limit=10`. Simple. But if a new entry is added in the meantime, everything moves, and the user sees one entry twice. Large offsets are also slow.
- **Cursor**: `?after=id_123&limit=10`. "Give me 10 after this one." It stays correct and fast.

## What a good error looks like
```
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{ "type": "https://api.example.com/errors/out-of-stock",
  "title": "Not enough stock",
  "detail": "Only 2 of article 7 are left, 3 were requested.",
  "request_id": "a81f" }
```
The form comes from RFC 9457. A program reads `type`, a person reads `detail`, and the support team looks for `request_id`. Never send internal details such as the text of an SQL error.

How two people avoid overwriting each other, with `ETag` and `If-Match`, is shown in [concurrency over HTTP](/lessons/concurrency-over-http).

## Where to go deeper
Three pages continue here, each with its own failures: [lists, filters and pages](/lessons/api-design-lists-filters-and-pages), [errors and doing it twice](/lessons/api-design-errors-time-outs-and-doing-it-twice), and [changing it without breaking anybody](/lessons/api-design-changing-it-without-breaking-anybody). To practise, take the [API design drills](/drills/api-design).

## REST, GraphQL or gRPC in one table

| | Good for | Price |
|---|---|---|
| REST | public interfaces, caching, simple tools | several calls for one screen |
| GraphQL | many different screens over the same data | caching is harder, and expensive questions must be limited |
| gRPC | services among each other, streams | browsers need a translator in between |

Most companies use two of them: gRPC or REST inside, REST outside.

## Interview questions
**Design the API for a to-do app with sharing.** First the things: users, lists, tasks, members.

- `POST /lists` creates a list. `GET /lists` returns my own and the shared ones.
- `GET /lists/{id}/tasks?after=...&done=false` returns the tasks.
- `POST /lists/{id}/tasks` creates one. `PATCH /tasks/{id}` with `{"done": true}` ticks it off.
- `PUT /lists/{id}/members/{userId}` with `{"role": "editor"}` shares the list. `DELETE` ends the sharing.

Then name the rules: every request checks whether the user is a member and has the right role. If two people change the same task, a version number helps: whoever sends an old version gets 409.

**A client repeats a POST after a timeout. How do you avoid creating it twice?** The client creates an **idempotency key** and sends it in the header. The server stores the key with the first answer, in the same transaction. If the key comes again, it returns the stored answer.

**How do you change an API that thousands use?** Adding a field is safe. Never remove or rename. If a break is necessary: add the new one, inform everybody, measure who still uses the old one, set a date, and only then remove it.

**What is the N+1 problem?** You load 50 tasks with one query, and then the owner of each with one more query: 51 queries in total. Better: collect all owner ids and load them with a single query.

**When do you choose GraphQL or gRPC?** GraphQL when many different clients need different fields. gRPC between your own services.
