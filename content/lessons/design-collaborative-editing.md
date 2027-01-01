---
tags: ["operational transformation", "CRDT", "presence"]
sources: [["crdt.tech", "https://crdt.tech/"], ["Yjs, a CRDT library", "https://github.com/yjs/yjs"]]
---

**The question.** Design Google Docs: several people edit one document at the same time, with visible cursors and offline support.

## Why this is hard
The text is "CAT". Ann inserts an "S" at the end (position 3): "CATS". At the same moment, Ben inserts "BIG " at the beginning: "BIG CAT". Now Ann's change "S at position 3" arrives at Ben's. Done naively, this gives "BIGS CAT". Position 3 means something different now.

Sending the entire document each time does not work either: the last one would delete the work of everybody else.

## What we need
- Your own typing appears immediately, without waiting for the server.
- In the end, everybody has exactly the same text.
- Cursors of the others, history, rights, continuing offline.

## The two methods
**Operational transformation (OT)**, as in Google Docs. A server puts all changes in one order. A change that is based on an older state is **converted**: because Ben inserted 4 characters before it, "position 3" becomes "position 7". Result: "BIG CATS".

**CRDT**, as in many newer editors. Each character has its own unchangeable name, and says "I come after character x". Positions are not needed, so nothing has to be converted. This works without a central server and very well offline, but needs more memory.

For an application with a server and little offline work, both are good. We choose OT here, because the server is needed anyway for rights and storage.

## The design

```diagram
a (0,0) Ann
b (0,1) Ben
s (1,0) Doc server
l (2,0) Log
p (2,1) Snapshot
a -> s
s -> b
s -> l
l -> p
```

1. Ann opens the document. The load balancer sends all people with **this** document to the **same** server.
2. The server loads the last snapshot and the changes since then.
3. Ann types. It appears immediately. The change goes to the server: "based on version 87: insert S at 3".
4. The server converts it if necessary, gives it number 89, stores it in the log, and sends it to everybody.
5. The others convert it to match their own changes that have not been confirmed yet, and show it.


## The interface and the data

### The interface

```wrap
WebSocket: op {doc, base_revision, client_op_id, changes} → ack {revision}
GET /docs/{id}?revision=…
presence {cursor}
```

### Data tables

```wrap
operations(doc_id, revision, client_op_id, author, changes) PK (doc_id, revision)
snapshots(doc_id, revision, content)
doc_owner(doc_id, server, epoch)
```

## Going deeper
**Snapshots.** Nobody wants to replay a million changes when opening. So store the complete state after every 100 changes, for example. Opening = last snapshot + a few changes.

**Undo is personal.** Ctrl+Z should undo **my** last change and not Ben's. So each person has their own list, and the reverse change is converted like any other.

**Cursors** are unimportant and short-lived. Send them at most ten times per second, and do not store them.

## When something fails
- **The server crashes**: another one loads the snapshot and the log. The clients send unconfirmed changes again. Each has a number, so nothing is entered twice.
- **Two servers believe they own the document**: each change needs the next version number in the database. Only one can have it.

## Common wrong answers
- Locking the document for one person.
- Sending the entire text at every letter.
- Saying “CRDT” without explaining who decides the order.

## Interview questions
**Somebody was offline for a day. What happens?** Their changes were stored on the device, based on version 87. Now the document is at 412. All changes in between are used for converting, and then their changes are entered. Everybody has the same text. But whether the **content** still makes sense is another matter, for example if both rewrote the same sentence. So show what was changed.

**Why is "the last one wins" not enough?** Because work is silently lost. For the title of the document it is acceptable, for the text it is not.

**A document has 10,000 readers.** Only the few editors are connected to the document's server. Readers get the changes through separate distribution servers, slightly delayed and combined.

**How do you handle rights that change?** Check when opening and with every change. If somebody loses the right, the server closes the connection immediately.

## What is expected at each level

**Mid.** Live connections, changes and not whole documents, and a history.

**Senior.** Explains one of the two merge methods well, with order, reconnect, snapshots, and why last write wins is not enough.

**Architect.** Chooses by product need, such as offline work or audit, moves documents between servers, and covers rights that change while people type.
