---
tags: ["decorator", "strategy", "idempotency"]
sources: [["Amazon Builders' Library: timeouts, retries and backoff with jitter", "https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter"], ["Java design patterns: decorator", "https://java-design-patterns.com/patterns/decorator/"]]
---

**The question.** Design the notification module of an app: several channels (email, SMS, push), settings for each user, and retries on failure. The same event must never arrive twice.

## Requirements
- `send(event, user, kind, text)`.
- Each user decides for each kind which channels they want.
- If a channel fails, try again.
- The same id is only sent once.
- New channels without changing existing code.

## The classes
- **Channel** (interface): `send(user, text)` returns whether it worked.
- **Email** and **Sms**. Push would be a third class of the same kind.
- **Retry**: itself a channel, and it contains another one.
- **Wishes**: who wants what, and how?
- **Notifier**: connects everything, and remembers what is done: event, user and channel together.

```classes
N (1,0) Notifier
W (0,0) Wishes
C (1,1) Channel
E (0,2) Email
S (1,2) Sms
R (2,1) Retry
N uses W
N has C
E is C
S is C
R is C
R has C
```

## How we get there
At first the order code itself sends an email. Then SMS is added, then push. Now the order code knows three companies, and every new channel changes it. With an interface `Channel`, it does not know any of them.

Then every channel needs retries. Instead of writing this in each one, one class **wraps** any channel: `Retry(Sms(), 3)`. From outside it looks like a channel. This is the **decorator pattern**.

## The complete code
[[class-design]]

## Walk through an example
Ann wants parcel messages by email and SMS. An event arrives: number 501, "Parcel on its way".

1. Wishes: email and SMS.
2. Is "501, Ann, email" done? No. Send it: works. Note it as done.
3. Is "501, Ann, SMS" done? No. Send it through `Retry`: the first attempt fails, the second works. Note it as done.

The same event arrives again: both entries are known, nothing happens.

## What typically breaks, and a test for it
The provider answers with a time-out. Was the message sent or not? If you repeat it, some people get it twice, if not, some never. So send a key along that the provider recognises. The second one: 100,000 failed messages are all repeated after exactly 60 seconds, and the provider goes down again. Add chance to the pause. The third one: do not repeat what can never work. "Invalid number" is final, "too many requests" is temporary. Test both, with a fake channel that fails twice and then succeeds.

## Interview questions
**The email worked, the SMS failed permanently. What do you note?** Do not note "501 done", but each channel separately: "501 + email done", "501 + SMS open". Otherwise either the email comes a second time when it is repeated, or the SMS never arrives. The code does exactly this, and returns the names of the channels that failed.

**How should the pauses between attempts be?** Growing, with a random part: 1, 2, 4 seconds. And **not every** error should be repeated: "address does not exist" will not get better.

**No messages at night.** Another decorator: `QuietHours(channel)`. It checks the user's local time and stores the message until the morning. Codes and warnings bypass it.

**What is the disadvantage of retrying directly in the class?** The caller waits. In a real system, a message goes into a queue, and a worker tries again later. The classes remain the same.

**Different texts for each channel?** A template for each kind and channel. The email has a subject and a layout, an SMS at most 160 characters.

## The same question at large scale
100 million messages a day.

```diagram
s (0,1) Services
a (1,1) Entry
p (1,0) Wishes
q (2,0) Urgent
b (2,2) Normal
w (2,1) Workers
x (3,1) Senders
r (3,2) Results
s -> a
a -> p
a -> q
a -> b
q -> w
b -> w
w -> x
x -> r
```

Separate queues for urgent (login codes) and normal messages, and for each channel. If the SMS company fails, a second one takes over. The detailed answer is on the page "Design a notification service".
