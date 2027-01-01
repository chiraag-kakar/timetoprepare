---
tags: ["fan-out", "preference", "deduplication", "provider failover"]
sources: [["Azure Architecture Center: publisher and subscriber", "https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber"], ["Azure Architecture Center: queue-based load leveling", "https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling"]]
---

**The question.** Design a service that sends push messages, SMS and emails to 100 million users, and respects their settings.

## What we need
- Other services say: "Tell Ann that her parcel has arrived."
- We choose the channel by her settings, and keep to quiet hours.
- Login codes arrive within seconds.
- Nobody gets the same message twice.
- We know whether it arrived.

## The numbers
100 million people · 5 messages a day = 500 million = **6,000 per second** on average. An advertising campaign to 10 million people should be finished within an hour: 3,000 more per second.

## The design

```diagram
s (0,0) Services
i (1,0) Intake
w (2,0) Worker
q (3,0) Queues
h (3,1) Senders
p (2,1) Providers
s -> i
i -> w
w -> q
q -> h
h -> p
```

1. A service calls our interface: person, type, data, and a **unique key**.
2. We store the request and confirm.
3. A worker looks up the settings: does Ann want this type? Through which channel? Is it night for her?
4. It fills in the template in her language.
5. The message goes into the queue for **its channel**: push, SMS or email.
6. Senders for each channel call the providers (Apple, Google, an SMS company) and keep to their limits.
7. The provider reports later whether it was delivered. We note it.


## The interface and the data

### The interface

```wrap
POST /notifications {user, template, data, dedupe_key, priority}
PUT /users/{id}/preferences
POST /providers/{name}/callback
```

### Data tables

```wrap
notifications(id, dedupe_key unique, user_id, category, state)
deliveries(notification_id, channel, provider, attempt, state)
preferences(user_id, category, channel, allowed)
devices(user_id, token, last_ok)
```

## Going deeper
**Decide as late as possible.** A message can wait in the queue for minutes. Check **directly before sending**: is the setting still the same? Has she already read it in the app? Is it still useful? A login code after 10 minutes is worthless, so give each message an expiry time.

**Priorities.** Separate queues with their own workers: *codes*, *important*, *advertising*. A campaign to 10 million must never delay a login code.

**Not twice.** The key is made of person, event and channel: `ann:parcel-77:push`. Before sending, we try to insert it. If it exists, skip. A small gap remains: if we crash exactly after sending but before noting it, it can go out twice. For most messages this is acceptable. Say it openly.

**"Accepted" does not mean "delivered".** The provider says "accepted" in milliseconds, and the truth comes later, sometimes twice or in the wrong order. States therefore may only go forward: sent, delivered, opened.

## When something fails
- **The SMS provider fails**: a **circuit breaker** recognises this and switches to a second provider.
- **Dead addresses**: if Apple reports that the app was deleted, remove the address. Emails that bounce again and again as well, otherwise your sender reputation suffers and you end up in spam.
- **Email is slow**: this does not disturb push, because each channel has its own queue.

## Common wrong answers
- One queue for everything. The advertising delays the login codes.
- Checking the settings only when the message enters the queue, hours before it is sent.
- No end date: a code from last night arrives in the morning.

## Interview questions
**How do you send to 10 million people without flooding the system?** The campaign is stored as **one** entry. A job goes through the recipients in portions of 1,000 and creates messages only as fast as the senders can keep up. It remembers its position, so it can pause and continue. First send to 1%, and check whether complaints come.

**A person gets 30 messages a day and uninstalls the app. Whose job is this?** Ours. All teams send through this service, so only we see the total. We set a limit per person and day. Less important ones are combined into a daily summary. Codes and security messages are excepted.

**How do you respect quiet hours?** Store the time zone of the person. If it is night, the message gets a new time: "8 a.m." Important ones go out anyway.

**How do you test a change to a template?** With example data in all languages, first to colleagues, then to a small part.

## What is expected at each level

**Mid.** A queue per channel, templates, user wishes, and retries.

**Senior.** Removes duplicates, uses priorities, handles callbacks, dead tokens and provider failure.

**Architect.** Offers one platform to all teams with a limit per person and day, consent by law, and a measure of whether messages help or annoy.
