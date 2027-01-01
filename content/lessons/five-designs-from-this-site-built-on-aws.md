---
sources: [["AWS Well-Architected Framework", "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html"]]
---

An interviewer often asks after the drawing: "And how would you build this on AWS?" The services are quickly named. What counts is the sentence that follows: **why this one, and what does it not do?**

## 1. URL shortener ([design](/lessons/design-a-url-shortener))
CloudFront → API Gateway or load balancer → Lambda → **DynamoDB** (key: short code). Clicks: Kinesis → S3 → Athena.

- *Why DynamoDB*: only one question, always by key.
- *Add yourself*: do not let CloudFront cache the redirect for long, otherwise you lose the clicks. A lock list for harmful targets.

## 2. Chat ([design](/lessons/design-a-chat-system))
Phones → **API Gateway WebSocket** or your own gateways on ECS behind an NLB → DynamoDB (key: chat, number) → SNS for push messages.

- *Why your own gateways from a certain size*: API Gateway charges per message and per minute of connection. With 10 million permanent connections, your own servers are far cheaper.
- *Add yourself*: the running number per chat, as a conditional write.

## 3. Payments ([design](/lessons/design-a-payment-system))
ECS → **Aurora PostgreSQL** (ledger, idempotency keys, outbox) → a small worker (or DMS through Kinesis) → EventBridge → other teams. The daily comparison as a Step Functions run.

- *Why not DynamoDB*: here you want transactions over several rows, sums and free questions from accounting.
- *Add yourself*: no service brings reconciliation. It is your code.

## 4. Event pipeline ([design](/lessons/design-an-event-ingestion-pipeline))
Apps → Kinesis or **MSK** → Firehose writes Parquet or Iceberg into **S3** → Athena or Redshift.

- *Kinesis or MSK*: Kinesis if you only use AWS and want little work. MSK if teams already use Kafka tools or the amount is very large and steady.
- *Add yourself*: removing duplicates. Firehose delivers at least once.

## 5. Gateway for language models ([design](/lessons/design-an-llm-serving-platform-with-a-gateway))
Teams → ALB → gateway on ECS → **Bedrock** and other providers. Budgets in DynamoDB, logs in S3, knowledge in OpenSearch or Aurora with pgvector.

- *Why a gateway of your own*: budgets per team, data classes and switching between providers are your rules.
- *Add yourself*: masking personal data before the call, and tests before every change of model.

## What AWS never does for you

| Topic | AWS gives | You add |
|---|---|---|
| Availability | several zones | timeouts, repetitions, a tested switch |
| Security | IAM, encryption | narrow rights, checks per object |
| Correctness | delivery at least once | idempotency |
| Data | backups | the **test** of restoring |

This is called the **shared responsibility model**: AWS is responsible for the security **of** the cloud, you for what you do **in** it.

## Interview questions
**Should you name AWS services at all in a design interview?** First the function, then the product: "a queue, for example SQS, because each message is work for exactly one worker." If you only say "SQS", it sounds learned by heart.

**Are you afraid of being tied to AWS?** Partly. Containers, PostgreSQL and Kafka can be moved. DynamoDB, Step Functions and IAM cannot. Take the special service if it saves months, and keep your **data** in open formats. A complete change of provider almost never happens. A change of price does.

**Which part would you build differently at a tenth of the size?** Almost always simpler: one PostgreSQL, one container, S3 and a queue. Say this in the interview. It shows judgement.
