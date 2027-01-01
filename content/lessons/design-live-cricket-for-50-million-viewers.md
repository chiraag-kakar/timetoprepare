---
tags: ["low-latency HLS", "pre-scaling", "thundering herd", "graceful degradation"]
sources: [["Google SRE book: addressing cascading failures", "https://sre.google/sre-book/addressing-cascading-failures/"], ["Amazon Builders' Library: using load shedding to avoid overload", "https://builder.aws.com/content/3Eun1EEyX6p2e3VYNyRLSJzLuMV/using-load-shedding-to-avoid-overload"]]
---

**The question.** Design the live stream of a World Cup final: 50 million viewers at once, a million joining each minute, less than 20 seconds behind, with the score, chat and advertising. It happens once, and it must work.

## The numbers
- 50 million · 3 Mbit/s = **150 terabits per second**. No single CDN has this much free. So we need several and have to book them months in advance.
- Each player fetches a list and a piece every 4 seconds: 25 million requests per second at the edge.
- 1 million new viewers per minute = 17,000 per second. Each makes about 10 calls when starting the app: **170,000 per second** for our own services. This is the more dangerous number.

## The design

```diagram
c (0,0) Stadium
e (1,0) Encoders
o (2,0) Origin
n (2,1) CDNs
v (1,1) Viewers
a (0,1) App API
t (2,2) Steering
c -> e
e -> o
o -> n
n -> v
v -> a
t -> n
v -> t
```

**Video**
1. Two separate lines bring the signal from the stadium to two separate encoders.
2. They create several qualities in pieces of about 4 seconds.
3. Several CDNs fetch the pieces and distribute them.
4. A control service tells each player which CDN to use, and adjusts this every minute.

**Everything around it**
5. When starting the app: login, check the right to watch, page contents. As much as possible comes prepared from the CDN or a cache.
6. Score, chat and advertising are separate. If one of them fails, the video continues.

**The basic rule**: the video must depend on as few things as possible. If the login service fails, everyone who is already watching continues to watch, and new ones are let in and checked later.


## The interface and the data

### The interface

```wrap
GET /play/{match} → signed address and CDN
GET master.m3u8, GET segment
socket /score/{match}
POST /beacon (quality of play)
```

### Data tables

```wrap
segment(match, quality, n) → file
entitlement(user, plan, until), cached
cdn_share(region, cdn, weight)
beacon(session, stall_ms, bitrate, cdn)
```

## Rollout, cost and end
- **Rollout**: use smaller matches as a rehearsal, with the same path. Two weeks before, a load test with several times the expected number of logins. From two days before, nobody changes anything.
- **Cost**: almost everything is data traffic, and it is booked in advance, whether people watch or not. Preparing for 50 million when 20 million come is expensive. The other way round, it is on the front page.
- **Owner**: on the day, **one** person decides about switching off functions, and everybody knows who it is. The list with the order (first the chat, then the high quality) was agreed upon before.
- **It stops making sense** for normal evenings. The reserve would be unused on 360 days. Rent it for the event, and run the normal service with an ordinary design.

## A failure, step by step
The player asks for the scores every 5 seconds. During a break in the match, the service for scores has a short interruption.

1. 50 million players get an error and try again **immediately**.
2. 10 million requests per second become 100 million.
3. The service comes back and is crushed at once. This repeats itself for 20 minutes.

The error lies in the client, and you cannot change it during the match. So it must be built in beforehand: growing pauses with chance, and a value that the server sends along ("ask again in 30 seconds"). The server can then calm everybody down with **one** setting. And the scores come from the CDN as a file, one second old. This way, 50 million become a few thousand for the original server.

## Interview questions
**The star is out, and 10 million people press "back" at the same moment.** They all leave the video and load the home page. Its services had been bored until then, and suddenly get 10 million requests in a few seconds. This kills more live events than the video itself. Prepare: during the match, the home page is a finished file, the same for everybody, in the CDN. Personal recommendations are loaded afterwards or not at all. The app waits a random 0 to 5 seconds before it loads additional things. And keep the servers for the home page large, even if they look idle.

**Autoscaling needs four minutes. The crowd needs one.** So do not react, but go **ahead**. A ladder is fixed beforehand: at 10 million viewers, this many servers; at 20 million, this many. Always be one step ahead of the current number. An hour before the match, everything is already running for the expected amount. Automatic shrinking is switched off, because a break in play looks like "less load", and five minutes later everybody is back.

**What do you switch off first?** There is a written list, agreed with the business: 1. personal recommendations, 2. chat, 3. detailed statistics, 4. personalised advertising (everybody gets the same), 5. the highest video quality, 6. registration of new users by slow ways. The very last thing is the video. Each point has a switch that has been tested. During the match, nobody should have to think about it.

**How do you rehearse something this large?** With artificial viewers from many regions who behave like real ones: joining in waves, all leaving at once. Test up to 1.5 times the expected number, in the **real** environment at night. Use smaller matches before as a rehearsal. On purpose, switch off a CDN and an encoder in the process. Stop all changes to the system a week before.

**A CDN fails in one region.** The player notices after two missing pieces and switches to the next one by itself. The control service reduces the share of the faulty one. The others need reserves for this.

**What happens at the same second?** Look for anything that everybody does simultaneously, for example login tokens that were all issued at the start and expire after exactly one hour. Spread them with a random part.

## What is expected at each level

**Mid.** Explains HLS, qualities and a CDN.

**Senior.** Plans several CDNs, scaling in advance, waves and retries with chance.

**Architect.** Runs it as an event: capacity contracts months before, rehearsals with real load, a degradation plan, one person who decides.
