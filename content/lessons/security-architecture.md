---
tags: ["zero trust", "mTLS", "envelope encryption", "ReBAC", "tokenization", "threat model"]
sources: [["OWASP cheat sheet: zero trust", "https://cheatsheetseries.owasp.org/cheatsheets/Zero_Trust_Architecture_Cheat_Sheet.html"], ["OWASP cheat sheet: key management", "https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html"]]
---

In the past, a company built a wall around its network, and everybody inside was trusted. If an attacker got in once, they could go everywhere. **Zero trust** begins with the assumption that somebody is already inside.

## The basic ideas
- Being in the internal network proves nothing. Every call is checked.
- Everybody gets only the rights they need.
- The question is not only "How do we keep them out?", but also "How far would they get, and when would we notice?"

## Two pages that go deeper
[A complete threat model](/lessons/a-complete-threat-model-of-a-payment-page) goes through a payment system with the six STRIDE questions. [IAM: who may do what in AWS](/lessons/iam-who-may-do-what-in-aws) shows how a cloud decides about a single request.

## Example: how far would they get?
An attacker takes over the service that makes previews of pictures. Two designs:

| | Wall around everything | Zero trust |
|---|---|---|
| Network | can reach all 60 services | reaches only the storage |
| Identity | “comes from inside” is enough | has its own short-lived certificate |
| Rights | one database user for all | may read pictures and write previews |
| Secrets | passwords in the settings | none, rights come from its role |
| Who notices? | nobody | an alarm: previews asked for the customer table |
| **Damage** | 4 million customers | pictures |

The break-in was the same. What differs is the **blast radius**. This is the number to talk about.

## Keys: envelope encryption in four steps
1. A key service holds the **main key**. It never leaves it.
2. For each customer there is a **data key**. The data is encrypted with it.
3. The data key itself is encrypted with the main key and stored next to the data.
4. To read: ask the key service to decrypt the data key (this is logged), and then decrypt the data.

Why so complicated? 10 TB would have to be sent through the key service otherwise. Like this it only sees 32 bytes. And if a customer leaves, you delete **one** key, and all his data is unreadable, also in every backup.

## Changing a secret without an interruption
Database password, used by 40 servers:

1. Create a second user with the same rights.
2. Give the new password to the servers, step by step.
3. Look at the database: does anybody still log in with the old one?
4. Only then switch the old one off.

If you have never practised this, the day on which a password appears on GitHub will be long. Better still: passwords that live for an hour and are given out automatically.

## When it is too much
Five people, one program, one database: then a passkey for everybody, updates, encrypted backups and few rights are worth more than certificates between services. Put the effort where an attacker would begin: with the people and the forgotten test server.

## Interview questions
**How do services prove to each other who they are?** With certificates that are valid only for a short time, for example an hour, and are renewed automatically. Both sides show their certificate (**mutual TLS**, mTLS). In addition, there is a list: the order service may call the payment service, but the advertising service may not. If somebody breaks into the advertising service, they do not get any further.

**Design permissions for documents that can be shared, as in Google Drive.** Roles are not enough, because rights come from **relationships**. Store simple facts:

- document 7 is in folder 3
- folder 3 may be read by group "sales"
- Ann is a member of the group "sales"

The question "May Ann read document 7?" becomes a search for a path through these facts. This idea comes from Google's system **Zanzibar**, and there are open variants of it. The hard part is taking rights away: a "yes" in the cache must not be valid any longer once Ann has been removed. So each check carries the information of how fresh it must be.

**How do you store card data, or how do you avoid it?** Avoid it. The form of the payment provider receives the number directly and gives you a **token**, a replacement number that is worthless anywhere else. Your servers never see the card number, and most of the strict rules (PCI) no longer apply to you.

**What is envelope encryption?** Each file is encrypted with its own key. This key is itself encrypted by a **master key**, which never leaves a special service (**KMS**). Next to the file you store the encrypted key. Advantages: to change the master key, you only encrypt the small keys again. And if you block one master key, everything below it becomes unreadable.

**How do you change a secret without an interruption?** Accept two at the same time for a while. Add the new one, change all callers, wait until nobody uses the old one, and then delete it.

**What is threat modelling?** An hour at the whiteboard. Draw how data flows. Mark the places where it moves from a less trusted to a more trusted area. At each one ask: can somebody pretend to be someone else, change data, read along, or stop everything? Fix the largest risks first.
