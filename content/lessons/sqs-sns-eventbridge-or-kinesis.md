---
sources: [["AWS: SQS visibility timeout", "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"], ["AWS Lambda: settings for an SQS queue", "https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html"]]
---

| | SQS | SNS | EventBridge | Kinesis |
|---|---|---|---|---|
| Picture | to-do list | loudspeaker | sorting office | conveyor belt |
| A message goes to | **one** worker | all subscribers | everybody whose rule fits | all readers, each at their own speed |
| Afterwards it is | deleted | gone | gone, archive possible | kept for 1 day to 1 year |
| Order | only FIFO | only FIFO | no | per partition key |
| Typical | work in the background | one event, many queues | events between teams, AWS and SaaS | clicks, sensors, logs |

## The most useful pattern: SNS to SQS
"Order placed" must go to invoicing, shipping and statistics.

If the shop called all three directly, it would have to wait for all three, and a failure in statistics would stop orders. So: the shop sends **one** message to a topic, and each team has **its own queue** behind it. If shipping is down for two hours, its queue fills up, and nobody else notices anything.

## Visibility, step by step
SQS does not delete a message when it is fetched. It only **hides** it, 30 seconds by default.

1. Worker A fetches message 7. It becomes invisible.
2. A needs 45 seconds.
3. After 30 seconds, 7 is visible again. Worker B fetches it as well.
4. Both send the invoice. **The customer gets two.**

Solutions, and you need both: set the time well above the longest normal duration (for Lambda, AWS recommends six times the **time-out** of the function), or extend it while working. **And** make processing idempotent: a table with the message id as a unique key. A standard queue may in rare cases deliver twice even without an error.

## Worked example: how many workers?
600 messages per second arrive, each needs 200 ms. One worker manages 5 per second with one thread. So 120 threads are needed, plus reserve: 160.

Scale by the **age of the oldest message** and not by the length of the queue. 10,000 waiting messages are nothing if they are gone in 20 seconds.

## When something fails
**The poisoned message.** One message crashes every worker. It returns again and again. So after, for example, 5 attempts, it goes to a **dead letter queue** with an alarm. After the repair, SQS can move the messages back.

**One bad one in a batch of ten.** Lambda gets ten messages, and the seventh fails. Without a setting, all ten come back. With `ReportBatchItemFailures`, only the seventh.

**FIFO becomes a traffic jam.** In a FIFO queue, a stuck message blocks **its group**. So choose the group small: per order and not "all".

## Interview questions
**SQS or Kafka?** SQS if each message is work for one worker and may be gone afterwards. Kafka (MSK) or Kinesis if several teams read the same data, if you want to play it again, or if the order of many messages per key counts.

**How do you make sure that the event is sent when the order was saved?** With the [outbox](/lessons/transactional-outbox-and-change-data-capture): write both in one transaction. With DynamoDB, the stream takes over this task.

**What is EventBridge better at than SNS?** At richer rules (SNS can filter by content too, but with fewer possibilities), at events from AWS services and other companies, at schemas, an archive and playing back. SNS is faster and better for very many recipients.

**When do you use Step Functions?** When the order of several steps matters, with waiting times, repetitions and undo steps. A chain of queues does the same, but nobody can see where order 77 is stuck.
