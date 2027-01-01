---
tags: ["WebRTC", "SFU", "simulcast", "TURN", "jitter buffer"]
sources: [["WebRTC for the curious", "https://webrtcforthecurious.com/"], ["MDN: WebRTC", "https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API"]]
---

**The question.** Design video calls for up to 1,000 people, with screen sharing, recording and poor networks. 10 million people are in calls at the same time. The delay from mouth to ear should be under 200 ms.

## Why 200 ms
If the delay is longer, people start to interrupt each other. This limit determines almost everything. Data that arrives too late is worthless.

## The numbers
In a call with ten people, you see nine small pictures of 300 kbit/s each: 2.7 Mbit/s arriving. 10 million people · 2.7 = **27 terabits per second** that our servers have to send. So the number of servers is determined by the network and not by computing.

## The design

```diagram
a (0,0) Ann
b (2,0) Ben
s (1,1) SFU
g (1,0) Signalling
t (0,1) TURN
e (2,1) SFU far
r (1,2) Recorder
a -> g
g -> b
a -> s
a -> t
t -> s
s -> b
s -> e
s -> r
```

1. Ann opens the link. The **signalling** service checks whether she may join, and assigns a media server near most of the participants.
2. Ann sends her picture **once** to this server.
3. The server (**SFU**, a forwarding unit) passes it on to the others. It does not decode it, but only forwards packets. So it can handle many people.
4. If people are far apart, there is one server per region, and they pass it on to each other once.
5. The recording is a silent participant that writes everything into storage.


## The interface and the data

### The interface

```wrap
POST /rooms
POST /rooms/{id}/join → server, token
socket: offer, answer, candidate, mute, layout
POST /rooms/{id}/recording
```

### Data tables

```wrap
room(id, host, region, policy)
participant(room_id, user_id, sfu, tracks)
recording(id, room_id, blob, duration)
```

## A failure, step by step
A forwarding server with 800 people in 60 meetings fails.

1. All 800 lose picture and sound at the same moment.
2. Their programs notice it after 2 to 5 seconds, because no packets arrive.
3. All of them ask the signalling server for a new place, and all within the same second.

So each client already knows a **second** server at the start of the meeting, and keeps the address ready. It waits a random time between 0 and 2 seconds. Sound first, then the picture. After about 4 seconds, people can hear each other again. Practise it: switch off one server a week during the day. And before a planned restart, move the meetings one by one, which nobody notices.

## Interview questions
**Peer to peer, mixing server or forwarding server?** **Direct** (each to each): with 10 people, each would have to send 9 times. Good for two, impossible above about four. **Mixing** (MCU): the server turns everything into a single picture. Very easy for the phone, but extremely expensive for us, and it adds delay. **Forwarding** (SFU): each sends once and receives several. This is the usual choice. For calls between two, connect directly if possible.

**How do you send good video to one and poor video to another?** Ann's phone sends her picture in three sizes at the same time (**simulcast**): 180p, 360p, 720p. The server measures each recipient's connection and chooses the suitable one for each. Whoever has Ann large in the picture gets 720p, all others 180p. If the connection becomes worse, it changes to a smaller size within a second.

**Two people sit behind strict firewalls.** Normally the devices try with the help of a **STUN** server to find their public address and connect directly. If the firewall does not allow this, everything goes through a **TURN** server that both can reach, if necessary on port 443, which is almost always open. This costs us bandwidth, but it works.

**Why not TCP?** If a packet is lost, TCP holds back everything after it until it has been sent again. With 100 ms to the server, the picture freezes. In a conversation, a small gap is better than a delay. So **UDP**: what is missing is missing. The audio program guesses the missing 20 ms, and nobody hears it. Important packets are sent again only if there is still time.

**What about 1,000 participants?** Nobody looks at 1,000 pictures. Show the last few speakers and the visible tiles, and send only these. Of the sound, only the three loudest.

**The network gets bad. What goes last?** The sound. First reduce the picture size, then the pictures per second, then switch off the video. People can continue without a picture, but not without sound.

**A media server crashes.** The devices notice it within two seconds, get a new server from the signalling and connect again. A short interruption, then it continues.

## What is expected at each level

**Mid.** Chooses an SFU and explains signalling apart from media.

**Senior.** Explains simulcast, loss, jitter, TURN and linked servers.

**Architect.** Weighs traffic cost, own network against cloud, encryption against features, and law about recordings.
