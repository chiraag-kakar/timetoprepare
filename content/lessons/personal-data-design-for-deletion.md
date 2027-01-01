---
sources: [["EDPB: pseudonymised data", "https://edpb.europa.eu/news/news/2025/edpb-adopts-pseudonymisation-guidelines-and-paves-way-improve-cooperation_en", "2025"], ["OWASP cheat sheet: logging", "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html"]]
---

*This page explains the technology. It is not legal advice, and rules differ from country to country.*

## What counts as personal?
Not only the name. Everything that can be connected to a person: email, IP address, device number, position, order history. If you replace the name by a number and keep the table that translates it, the data is **pseudonymised** and still personal.

## The best protection: not having it
For each field, ask three questions: What do we need it for? How long? Who has to see it?

| Field | Needed | Better |
|---|---|---|
| date of birth | "is the person 18?" | store yes or no |
| exact position | "which city?" | round to 10 km |
| complete card number | paying | the token of the payment provider |
| full IP address in logs | recognising abuse | delete after 14 days |

## "Delete everything about me", step by step
Ann, customer 42.

1. **Find it.** Without a map this takes weeks. So each table notes: which columns are personal, who is responsible, how long it stays.
2. **The main database**: delete or replace. The order stays, because the tax office wants to see it for years. But the name becomes "deleted".
3. **Copies**: search index, cache, warehouse, spreadsheets that somebody exported, email provider, support tool. Send an event `person.deleted {id: 42}`. Every system confirms. Whoever has not confirmed after 7 days triggers an alarm.
4. **Backups.** You cannot cut one person out of a backup of last month. Two ways: the backups expire after 30 days, and after each restore, a list of the deleted people is applied again. Or: **crypto-shredding**.
5. **Proof**: note the time and the systems, without the data itself.

## Crypto-shredding
Encrypt the personal fields of each customer with a key of their own. All copies, logs and backups only contain the encrypted text. To delete, destroy **one** key.

```
people_keys: 42 -> key K42        (separate, small, with its own backup rules)
orders, events, backups: name = encrypt(K42, "Ann ...")
```
The price: you can no longer search or sort by these fields, and the key store must never be lost. It is worth it for event logs that must not be changed (Kafka, event sourcing). For a normal database, deleting is simpler.

## Where data leaks without an attack
- **Logs**: `log.info("request", body)` writes passwords and addresses into a system that 200 people can read. Permit fields by a list, and do not forbid single ones.
- **Test environments** with a copy of production. Use invented data, or replace it while copying.
- **Addresses**: `/reset?email=ann@example.com` ends up in every log on the way.
- **AI services**: a prompt with customer data is a transfer to another company. Mask it before.

## Interview questions
**How do you store consent?** As events and not as a yes or no: who, when, for what, with which version of the text. Withdrawing is another event. So you can prove at any time what was valid on a certain day.

**Is hashed data anonymous?** No. There are only so many email addresses and phone numbers. Whoever hashes all of them finds yours. With a secret key (HMAC) it is better, but still pseudonymous.

**The analysts need the data, though.** Give them groups in place of people: at least 20 per group, rounded. And a separate, protected way for the rare case in which single rows are necessary, with a log.

**Data must stay in the EU. What does this mean for the design?** The region belongs to the tenant from the first day on. Also for backups, logs, support access and every service you send data to. Adding it later is one of the most expensive changes there is.
