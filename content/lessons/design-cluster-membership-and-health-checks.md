---
tags: ["heartbeat", "gossip", "failure detector"]
sources: [["Amazon Builders' Library: implementing health checks", "https://builder.aws.com/content/3Ev53O39izHCtWLzp4XU6t8PC1O/implementing-health-checks"], ["Amazon Builders' Library: leader election", "https://builder.aws.com/content/3Ev0vH0hfkcUizISUWYTvHibtcp/leader-election-in-distributed-systems"]]
---

**The question.** How do 1,000 servers in a cluster agree on who is alive? And how do you avoid removing healthy servers by mistake?

## Why this is hard

```diagram
a (0,0) Server A
b (2,0) Server B
c (1,1) Server C
l (3,0) Everybody
a -> b
a -> c
c -> b
a -> l
```

If a server does not answer, there are at least four possibilities: it is dead, it is slow, the network between you is broken, or you yourself are the one with the problem. From the outside, they all look the same.

It is like a friend who does not answer the phone. You would not organise a funeral after one unanswered call. You call again, and ask others whether they have heard from them.

## The simple solution and its limit
Each server sends a sign of life (**heartbeat**) to a central place every few seconds. If three are missing, it is considered dead.

With 1,000 servers that works well. But the central place is a single point of failure, and one bad network cable at this place makes everything look dead.

## A better design
**1. Checking each other (SWIM).** Each second, each server asks **one** random other one: "Are you there?" If no answer comes, it asks three others to try it. Only if they also fail does it mark the server as **suspected**.

**2. Time to object.** The news "server 17 is suspected" spreads. If 17 is alive, it hears it and objects. Only after a few seconds without an objection is it considered dead.

**3. Spreading by gossip.** Each server passes on news to a few random others, like rumours. With 1,000 servers, everybody knows after about 10 rounds, so 10 seconds. Nobody has to know everybody, and the effort for each server stays the same, no matter how large the cluster is.

**4. Decisions need agreement.** Gossip means that for a moment two servers can have different opinions. This is enough for "who do I send requests to?". For "who is the leader?" it is not. For this, take a small group of three or five with **consensus** (etcd, ZooKeeper).


## The interface and the data

### The interface

```wrap
join(node, address)
members() → list with state and incarnation
subscribe(change)
POST /repair/pause {scope, reason, until}
GET /repair/log?node=…
```

### Data tables

```wrap
member(node_id, address, state alive|suspect|dead, incarnation)
view(version, members) kept by consensus where agreement is needed
repair_log(time, node, signals, rule, actor, action, result), only appended
```

## Going deeper
**Two questions, not one.** "Are you running?" (**liveness**) and "Are you ready for work?" (**readiness**). A server that has just started and is still loading data is alive but not ready. If you confuse the two, it is restarted again and again and never gets ready.

**Fast or certain?** After 2 seconds without an answer: quick, but a short pause for garbage collection is enough for a false alarm. After 30 seconds: certain, but users get errors for 30 seconds. Middle way: stop sending traffic after 3 seconds (easy to undo), and replace the server only after minutes.

**A "dead" server may still be writing.** It might only have been cut off. So work with rising numbers (**epochs**): storage refuses writes with an old number.

**Who may repair, and who may stop it?** Detecting a failure is half the task. The other half is a program that restarts and replaces servers by itself. It needs limits:

| Step | Who decides | Why |
|---|---|---|
| Send no more traffic | the program, at once | easy to undo |
| Restart the service | the program, at most 2 times an hour per server | a third time does not help either |
| Replace the server | the program, at most 2% of the cluster at once | costs capacity |
| Delete data, switch to another region | **a person confirms** | cannot be undone |

**The stop switch.** One command pauses all automatic repair, for the whole cluster or for one group. It must work even when the cluster is ill, so it may not depend on it. A pause **ends by itself** after two hours, for example, because otherwise somebody forgets it and nothing is repaired for weeks. A person can also mark one server as "do not touch" while looking for the cause.

**The record.** Each action writes one line **before** it happens: when, which server, which signals led to it, which rule, who (program or name), and later the result. Lines are only added and never changed. At 3 a.m., this answers the first question of everybody who is called: "Did a person do this, or the machine?"

And measure the repair itself. If the same server was restarted 14 times this week, the repair works, but it is **hiding** a fault.

## When something fails
- **A third of all servers suddenly look dead**: this is almost certainly the network. Automatic repair **stops** and calls a person.
- **Repair does more harm than the failure**: never replace more than a few percent at the same time.

## Interview questions
**How do 1,000 nodes agree on who is alive?** For daily operation: SWIM and gossip, as described. It is robust, has no centre, and is "nearly the same" everywhere after a few seconds. For decisions that must be unique, a small consensus group. Many real systems use both.

**Why not let everybody ask everybody?** 1,000 · 1,000 = 1 million messages in each round. With random partners, it is 1,000.

**What does a health check test?** Whether the server can do **its own** work. If you also check the database and it fails, all servers report "ill" at the same time, and the load balancer has nobody left.

**The automatic repair makes an incident worse. What did you plan for this?** A limit for how much it may replace at once, a switch that pauses it, and a record of what it did and why. Steps that cannot be undone always wait for a person.

## What is expected at each level

**Mid.** Heartbeats, a timeout, and removal from the load balancer.

**Senior.** Explains false alarms, suspicion, gossip against consensus, and why a dead node may still be writing.

**Architect.** Tunes the speed of detection against wrong decisions, stops automatic action when many nodes fail at once, and tests network splits, with a stop switch and a record of every automatic action.
