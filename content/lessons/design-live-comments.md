---
tags: ["WebSocket", "pub/sub", "sampling"]
sources: [["MDN: server-sent events", "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events"]]
---

**The question.** Design the comments under a live stream with 1 million viewers.

## What we need
- Write a comment, and others see it within about 2 seconds.
- Load the last comments when joining.
- Remove insults, everywhere and quickly.
- Survive huge peaks, for example when a goal is scored.

## The numbers
1 million viewers, and 1 in 100 writes something per minute: 10,000 per minute, about 170 per second. If each goes to all: 170 · 1 million = **170 million deliveries per second**. This is impossible, and nobody could read it either. A person can read perhaps 2 to 5 comments per second.

The most important insight: at this size, **not everybody has to see everything**.

## The design

```diagram
a (0,0) Writer
s (1,0) Comments
c (2,0) Channel
g (3,0) Gateways
v (3,1) Viewers
a -> s
s -> c
c -> g
g -> v
```

**Writing**
1. The comment goes to the service by a normal request. Quick filters check length, frequency and forbidden words.
2. It gets a number and is stored.
3. It is published in the channel of this stream.

**Reading: distribution in two stages**
4. Each viewer is connected to one of about 20 **gateways**, with up to 50,000 connections each.
5. A gateway subscribes to the stream **once**, no matter how many of its viewers are watching. So 170 comments per second go to 20 gateways: 3,400 messages, easily possible.
6. Every half second, each gateway chooses a few comments and sends them to its viewers as **one** package.

Since viewers only receive, **server-sent events** are enough. That is simpler than WebSockets.


## The interface and the data

### The interface

```wrap
GET /streams/{id}/comments?after=…
WebSocket or server-sent events /streams/{id}
POST /streams/{id}/comments
```

### Data tables

```wrap
comments(stream_id, seq, user_id, body, state, created_at)
rooms in memory: stream → connected clients per gateway
subscriptions: stream → gateways
```

## Going deeper
**Which ones does it choose?** Always: your own (otherwise you think it is broken), from the streamer, from friends and moderators. The rest at random. With few viewers, show all.

**Slow phones.** Somebody is in a tunnel and does not receive anything. If the gateway kept everything for them, its memory would overflow. So each has a small buffer. If it is full, the oldest ones are thrown away. Nobody misses them.

**Moderation.** Three stages: a list of words immediately, a model within a second, and people for reported ones. If something is deleted later, a "delete number 812" is sent to all screens. A comment in doubt is shown at first only to its author.

## When something fails
- **A gateway crashes**: 50,000 viewers reconnect, spread over random times. They load the last 50 comments. It does not matter if some are missing in between.
- **A star asks "Where are you from?"**: suddenly 50,000 comments per second. Limit: one per person every few seconds. The service may also simply refuse some. We accept this loss on purpose.

## Interview questions
**What is the difference from a chat system?** In a chat, no message may be lost and the order must be right. Here it is about the feeling of being there. We consciously give up completeness. This makes the design much cheaper.

**How do people who watch the recording later see the comments?** Every comment also stores the second of the video. When playing, blocks of, for example, 30 seconds each are loaded. They no longer change and come from the CDN.

**How do you prepare for an event with 100 times the load?** Start gateways beforehand, because automatic scaling is too slow. Test with artificial viewers. Have switches ready: a higher share of omitted comments, slower packages, writing only for subscribers.

**Could you use a CDN instead of open connections?** Yes: a file with the newest comments, renewed every two seconds, and all viewers fetch it. This is a very cheap solution for extremely many viewers.

## What is expected at each level

**Mid.** Push over an open connection, storing the comment, and loading recent ones on entry.

**Senior.** Describes the two levels, sampling, limits per connection, and moderation before or after sending.

**Architect.** Plans for one event with a hundred times the usual load, places gateways near viewers, and accepts loss on purpose.
