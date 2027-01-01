---
tags: ["WebSocket", "presence", "message ordering", "push notification"]
sources: [["MDN: WebSockets", "https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API"]]
---

**The question.** Design WhatsApp: one-to-one and group chat, delivery and read receipts, online status, and delivery to people who were offline.

## What we need
**Functions**
- Send and receive text messages between two people and in groups.
- Show: sent, delivered, read.
- Show who is online.
- Deliver missed messages later.

**Qualities**
- No confirmed message may get lost.
- Within a chat, everybody sees the same order.
- Delivery normally in well under a second.

## The numbers
- 50 million people a day · 40 messages = 2 billion a day = **23,000 per second**.
- 100 bytes each = 200 GB a day.
- Open connections at the same time: about 10 million. With 200,000 per server, that is **50 servers** just for the connections.

## How a server can reach a phone
Normally a client asks and a server answers. Here the server has to speak first. So each phone holds an open connection (**WebSocket**) to a **gateway**. A table in memory remembers: "Ben is connected to gateway 17."

## The design

```diagram
a (0,0) Ann
b (0,2) Ben
w (1,1) Gateways
m (2,1) Messages
d (3,1) Store
o (2,0) Presence
n (2,2) Push
a -> w
b -> w
w -> m
m -> d
m -> o
m -> n
```

**Ben is online**
1. Ann's phone gives the message its own unique id and sends it to her gateway.
2. The message service gives it the **next number in this chat**, for example 58, and stores it.
3. Only now does Ann get the confirmation: one tick, "sent".
4. The service looks up Ben: gateway 17. It sends the message there, and from there to Ben's phone.
5. Ben's phone confirms: "delivered". Ann sees two ticks.
6. When Ben opens the chat, his phone reports "read up to 58".

**Ben is offline**
1. Up to step 3 everything is the same.
2. There is no gateway for Ben. So a push message goes out through Apple or Google.
3. When Ben comes online, his phone says: "In this chat I have everything up to 41." The service sends 42 to 58.


## The interface and the data

### The interface

```wrap
WebSocket: send {client_id, chat_id, text} → ack {seq}
GET /chats/{id}/messages?after=seq
read {chat_id, seq}
```

### Data tables

```wrap
messages(chat_id, seq, sender_id, client_id, body, sent_at) PK (chat_id, seq)
members(chat_id, user_id, last_read_seq)
sessions: user_id → gateway, in memory
```

## Going deeper
**Why a number for each chat?** Clocks of phones are wrong. So one place assigns the order. If Ben's phone has 41 and receives 43, it knows that 42 is missing, and asks for it.

**Duplicates.** Ann's phone gets no confirmation because of bad reception, and sends again. Because the id is the same, the server recognises it and does not store it a second time. So we have "at least once" plus sorting out duplicates.

**Data.** The key is (chat, number). All messages of a chat lie next to each other, sorted. "The newest 50" is one quick read. A database such as Cassandra suits this well: a lot of writing and always the same type of reading.

**Online status.** Each phone sends a sign of life about every 30 seconds. If it is missing, the status expires by itself. Only tell the people who are looking at the chat at this moment, otherwise it becomes a flood.

## When something fails
- **A gateway crashes**: 200,000 phones connect again. Each waits a random time first, so that they do not all come at once. No message is lost, because they are stored.
- **The table of connections is wrong**: the message cannot be delivered, so a push goes out, and the phone fetches it.

## Common wrong answers
- Storing messages sorted by the clock of the phone. Clocks are wrong.
- One database row “unread” per message and person in large groups.
- No word about what happens after a tunnel: how does the phone learn what it missed?

## Interview questions
**How do you keep messages in order?** With the number per chat, assigned by one responsible place. There is an order within a chat, but none between different chats. Nobody needs that.

**How does a group with 100,000 members change the design?** Up to a few hundred members, we send to each one. With 100,000, one message would cause 100,000 deliveries. So we store it once, and only inform gateways with members who have the group open at the moment. Everybody else gets a number "new messages" and loads them when they open the group. Read receipts for each person are switched off.

**Where does end-to-end encryption fit?** On the phones. Each phone has a key pair, and the server only knows the public keys. Ann's phone encrypts for Ben's phone, and the server stores something unreadable. Consequences: no search on the server, no preview in the push, and a new phone does not get the old history without a special transfer. For several devices, it encrypts once for each device.

**How do you store read receipts cheaply?** Not one row per message and person, but one number for each person and chat: "read up to 58".

## What is expected at each level

**Mid.** Persistent connections, messages stored before they are confirmed, and history for people who were offline.

**Senior.** Gives order per chat, safe repeats with a client id, many devices per person, presence that does not flood the system.

**Architect.** Discusses end-to-end encryption and what it takes away from the server, regions, retention rules, and the failure of a whole gateway site.
