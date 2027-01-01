---
tags: ["cursor", "offset", "pagination"]
sources: [["Use The Index, Luke: paging through results", "https://use-the-index-luke.com/no-offset"], ["Google AIP-158: pagination", "https://google.aip.dev/158"]]
checked: "2027-01-01"
---

You read a thick book and somebody adds pages at the front every minute. “I was on page 40” is useless the next day. A **bookmark** at the last sentence still works. This is the difference between an offset and a cursor.

## Offset: easy, and wrong twice
`GET /orders?page=3&size=50` becomes `LIMIT 50 OFFSET 100`.

**It gets slow.** The database reads all skipped rows and throws them away. Page 40,000 reads 2,000,000 rows to show 50.

**It moves.** Ann has seen orders 100 to 51 on page 1. Before she opens page 2, three new orders arrive. Everything slides down by three. Page 2 begins with three orders that she has already seen. If orders are deleted, she misses some.

## Cursor: start behind the last one
```
GET /orders?limit=50
→ { "items": […], "next": "eyJ0IjoiMjAyNi0wMy0wMSIsImlkIjo4MX0" }

GET /orders?limit=50&after=eyJ0IjoiMjAyNi0wMy0wMSIsImlkIjo4MX0
```

Inside the cursor are the sorting values of the last row. The query:

```sql
SELECT * FROM orders
WHERE customer_id = 7 AND (created_at, id) < ('2026-03-01', 81)
ORDER BY created_at DESC, id DESC
LIMIT 51;
```

With an index on `(customer_id, created_at, id)` each page costs the same: 51 rows. **51 and not 50**: if the last one exists, there is a next page.

Three rules:
- The order must be **unique**. Time alone is not enough, because two orders can have the same time. Add the id.
- The cursor is **closed**: coded as text, so that nobody builds their own. Then you can change its content later.
- Filters belong to the cursor. If the filter changes, the old cursor is refused with 400.

## What to choose

| Need | Choose |
|---|---|
| endless scrolling, export, an interface for programs | cursor |
| a small table in an admin page, jump to page 7 | offset, with a limit for the depth |
| everything, millions of rows | a file in the background |

**When a cursor does not fit:** people who want to jump to “page 12 of 30”, and sorting by a value that changes all the time, such as the number of likes. Then take a snapshot of the ids for some minutes.

## The total number
“1 to 50 of 8,213,904” needs a count over all rows, for each visit. Leave it out, estimate it, or show “more than 10,000”.

## Filters and sorting
Allow a fixed list. Each allowed combination needs an index, otherwise one customer can slow down everybody with one address. Set a maximum for `limit`, for example 200, and say it in the documentation.

## Common mistakes
- A cursor with only an id while the order is by time.
- Fetching the details of each row with its own query: 1 + 50 queries.
- An empty list answered with 404. It is 200 with `[]`.

## Interview questions
**Why is OFFSET slow if there is an index?** The index finds the start and the order, but the database must still walk over every skipped entry. It cannot know where entry 2,000,000 is without counting.

**How do you page through a list that is sorted by price?** The cursor holds price and id. The condition is `(price, id) > (19.90, 812)`. Without the id, all further products with the same price would be lost.

**A row is changed while somebody pages. What happens?** If its sorting value changes, it can appear twice or not at all. For most screens that is fine. For an export it is not: then read from one snapshot.

**How do you page over ten divided databases?** Ask each part for the next 50 behind the cursor, merge the ten sorted lists, and return the first 50. Each part is read a little too much, but the cost does not grow with the page.
