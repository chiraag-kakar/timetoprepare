---
tags: ["relational", "document", "key-value", "wide-column", "graph"]
sources: [["Azure Architecture Center: index table", "https://learn.microsoft.com/en-us/azure/architecture/patterns/index-table"], ["Azure Architecture Center: materialized view", "https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view"]]
---

The first decision about a database is its **model**: in what form is the data stored? The most important rule is: decide by the **questions** you will ask, not by what is modern.

## The four most common models
**Relational (SQL)**, such as PostgreSQL or MySQL. Data is in tables with fixed columns. Customers are in one table, orders in another. When you ask, you join them. The database watches over rules, for example that each order belongs to an existing customer. This is the best choice to begin with.

**Key-value**, such as Redis or DynamoDB. For one key you get one value, very quickly, like in a cloakroom. But you can ask only by the key.

**Document**, such as MongoDB. Everything that belongs together is in one document, for example a profile with addresses and settings. Good if you almost always read the whole thing, and if the fields differ from case to case.

**Columnar**, such as ClickHouse or BigQuery. All values of one **column** lie next to each other. A report that needs 3 of 50 columns reads only these three. Equal values next to each other can also be compressed well. Good for analysis, bad for changing single rows.

## Example: a shop
- Customers, orders, payments: relational. Money needs firm rules and transactions.
- Shopping carts and sessions: key-value. Quick access by one key.
- Product details with very different properties: document, or a JSON column in PostgreSQL.
- Sales reports over years: columnar.

Do not begin with four databases, though. Each one has to be operated, backed up and understood. Begin with one relational database, and add another only when you can measure that it is necessary.

## Normalize or denormalize?
**Normalized** means: each fact is stored in exactly one place. The name of the customer is only in the customer table. A change is easy and there are no contradictions, but reading needs joins.

**Denormalized** means: you store copies on purpose, for example the name directly in the order. Reading is faster, but you must update all copies when something changes.

## The models compared by what goes wrong

| Model | Good at | You will regret it when |
|---|---|---|
| Relational | connected data, firm rules, new questions | one table takes more writes than one machine can do |
| Key-value | one key, very fast | somebody asks for anything other than the key |
| Document | one object, always read as a whole | the same fact stands in 1,000 documents and changes |
| Wide-column | huge amounts of writes, sorted by key | the question does not fit the key |
| Columnar | sums over billions of rows | single rows are changed often |

More about storing a fact once or several times: [normalisation](/lessons/normalisation-and-when-to-break-it).

## Interview questions
**SQL or NoSQL for this product?** Name the questions, the amounts and the rules. If data is connected and must be right, choose SQL. If you have an enormous number of simple accesses by one key, choose key-value. A good sentence: "I begin with PostgreSQL, because it is enough for the numbers we estimated, and I would change this part if writing exceeds X per second."

**When do you denormalize?** When you have measured that a frequent query is too slow because of its joins, and the copied data rarely changes. Sometimes the copy is even correct in terms of meaning: an order must show the price **at the time of the purchase**.

**The data has a different form for every customer. Is this a reason for a document database?** Not by itself. A JSON column in PostgreSQL can do this as well, with an index on single fields, and the firm parts (customer, amount, status) keep their rules. A document database is worth it if you always read and write the **whole** document, and it does not have to agree with others.

**What does choosing by key mean for later questions?** With key-value and wide-column stores, you must know the questions **before** you store. A new question ("all orders by city") needs a new table and copying everything. With SQL, it is a new line, perhaps an index. So ask in the interview: how certain are the questions?
