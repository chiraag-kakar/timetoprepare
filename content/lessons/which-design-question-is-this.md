---
tags: ["families of questions", "variations", "requirements"]
sources: [["System design primer", "https://github.com/donnemartin/system-design-primer"], ["Google SRE book", "https://sre.google/sre-book/table-of-contents/"]]
---

"Design Bitly", "design referral links" and "design Pastebin" are three questions, but only one design. Interviewers change the name and one requirement. This page lists 64 questions in 12 families, so that you find the design you already know, and see **what is different this time**.

## How to use it
1. Ask what is **difficult**, and not what the product is called: much reading, much writing, money, people at the same time, or something that takes long?
2. Find the family. Begin with the page that is marked as the base.
3. Say the difference aloud: "This is like a URL shortener, but each code may be used only once."

**An example.** "Design gift cards." A short code leads to a value, so you think of the URL shortener. But somebody spends the value. Two people enter the same code at the same moment, and the card has 50 euros. Now it is about **money**, so the [wallet](/lessons/design-a-digital-wallet-with-a-double-entry-ledger) is the better base, with one line changed: the code is the account. If you had stayed with the shortener, you would have put the amount into a cache, and both would have paid with the same 50 euros.

## A short key leads to a value
Small records, far more reading than writing. The cache does most of the work.

| The question | Start with | What is different |
|---|---|---|
| TinyURL, Bitly, links that are tracked | [URL shortener](/lessons/design-a-url-shortener) | the base |
| Referral or invitation links | [URL shortener](/lessons/design-a-url-shortener) | each code has an owner, a limit and an end, and a reward may be paid only once |
| Pastebin | [URL shortener](/lessons/design-a-url-shortener) | the text lies in object storage, only the address in the database |
| Session store, Redis, Memcached | [Distributed cache](/lessons/design-a-distributed-cache) | sessions must survive the failure of one server |
| Internal key-value store | [Multi-tenant key-value service](/lessons/design-a-multi-tenant-key-value-service) | many teams share it, so limits per team |
| Unique numbers for everything | [Unique ID generator](/lessons/design-a-unique-id-generator) | no central counter |

## How much is allowed?
A decision in a few milliseconds, for each request.

| The question | Start with | What is different |
|---|---|---|
| API rate limiter, limits per plan | [Distributed rate limiter](/lessons/design-a-distributed-rate-limiter) | the base |
| Login attempts | [Distributed rate limiter](/lessons/design-a-distributed-rate-limiter) | count by account **and** by address, otherwise an attacker locks out other people |
| Protection against floods of requests | [Content delivery network](/lessons/design-a-content-delivery-network) | most of it has to be stopped at the edge, before it reaches you |
| API gateway | [API gateway](/lessons/design-an-api-gateway) | the limit is only one of its tasks |

## One writes, many read
Distribute when writing, or collect when reading?

| The question | Start with | What is different |
|---|---|---|
| Feed of Twitter, Instagram, LinkedIn | [News feed](/lessons/design-a-news-feed) | the base |
| Feed sorted by a model | [Feed ranking with machine learning](/lessons/design-feed-ranking-with-machine-learning) | the order is the task, not the distribution |
| Push, e-mail, SMS | [Notification service](/lessons/design-a-notification-service) | outside providers that fail, and quiet hours |
| Likes, views, reactions | [Like counter](/lessons/design-a-like-counter) | very many writes on one row |
| Comments under a live video | [Live comments](/lessons/design-live-comments) | you may leave some out |
| Recommendations | [Recommendation system](/lessons/design-a-recommendation-system) | candidates first, then the order |

## People at the same time
Open connections, order, and what happens after a break.

| The question | Start with | What is different |
|---|---|---|
| WhatsApp, Messenger, Slack | [Chat system](/lessons/design-a-chat-system) | the base. In Slack, large channels are the difficulty |
| Customer chat on a website | [Chat system](/lessons/design-a-chat-system) | a queue assigns conversations to employees |
| Google Docs, a shared whiteboard | [Collaborative editing](/lessons/design-collaborative-editing) | two changes at the same place must be merged |
| Zoom, Google Meet | [Video conferencing](/lessons/design-video-conferencing-zoom-google-meet) | sound and picture, where late is worse than lost |
| Live location of a driver | [Live location and ETA](/lessons/design-live-location-and-eta) | only the newest point counts |

## Large files
The content goes one way, the description another.

| The question | Start with | What is different |
|---|---|---|
| Dropbox, Google Drive | [File storage and sync](/lessons/design-file-storage-and-sync) | the base: several devices and conflicts |
| S3 | [Object storage](/lessons/design-object-storage-amazon-s3) | you build the storage itself |
| Photo storage, processing of videos | [Media processing pipeline](/lessons/design-a-media-processing-pipeline) | many steps after the upload |
| YouTube, Netflix | [Video streaming](/lessons/design-video-streaming) | delivery from nearby, and quality that adapts |
| Live broadcast | [Live cricket for 50 million viewers](/lessons/design-live-cricket-for-50-million-viewers) | everybody comes in the same minute |
| A backup system | [Disaster recovery: RPO, RTO and backups](/lessons/disaster-recovery-rpo-rto-and-backups) | the restore is the product, not the copy |

## Finding
An index that is built before the question comes.

| The question | Start with | What is different |
|---|---|---|
| Autocomplete, product search | [Search and autocomplete](/lessons/design-search-and-autocomplete) | the base |
| Google Search | [Web search engine](/lessons/design-a-web-search-engine) | needs a [crawler](/lessons/design-a-web-crawler) and an order by quality |
| Restaurants nearby | [Nearby search](/lessons/design-nearby-search-yelp-google-places) | the key is a place |
| Search in logs | [Metrics and logging platform](/lessons/design-a-metrics-and-logging-platform) | nearly only writing, and old data may be slow |
| Trending topics, leaderboard | [Trending topics](/lessons/design-trending-topics-top-k) | for exact ranks of players see [leaderboard](/lessons/design-a-real-time-leaderboard) |

## A stream of events
Much writing, little reading, summaries.

| The question | Start with | What is different |
|---|---|---|
| Logging and metrics | [Metrics and logging platform](/lessons/design-a-metrics-and-logging-platform) | the base |
| Collecting events and clicks | [Event ingestion pipeline](/lessons/design-an-event-ingestion-pipeline) | nothing may be lost when the target is down |
| Ad clicks for the bill | [Ad click aggregation](/lessons/design-ad-click-aggregation) | money: count exactly once |
| Dashboards for the management | [Product analytics system](/lessons/design-a-product-analytics-system) | everybody must get the same number |
| Alarm when sales fall | [Anomaly detection for business metrics](/lessons/design-anomaly-detection-for-business-metrics) | what is normal at 3 a.m. on a Sunday? |
| One request through 20 services | [Distributed tracing](/lessons/design-distributed-tracing) | keep only the interesting ones |
| Calling somebody at night | [Alerting and on-call system](/lessons/design-an-alerting-and-on-call-system) | must work when everything else is down |

## Money and things that exist once
Never twice, never lost. Correct is more important than fast.

| The question | Start with | What is different |
|---|---|---|
| Payment gateway | [Payment system](/lessons/design-a-payment-system) | the base |
| Wallet, ledger of a bank | [Digital wallet with a double-entry ledger](/lessons/design-a-digital-wallet-with-a-double-entry-ledger) | two entries for each movement, and nothing is overwritten |
| Hotel, cinema, flight | [Booking system](/lessons/design-a-booking-system) | hold a seat for some minutes |
| Orders with stock | [Checkout with inventory](/lessons/design-checkout-with-inventory) | several services must agree |
| Flash sale | [Flash sale](/lessons/design-a-flash-sale) | a million people for 1,000 pieces |
| Detecting fraud | [Fraud detection for payments](/lessons/design-fraud-detection-for-payments) | 100 ms, and honest customers must not be stopped |
| Stock exchange | [Stock exchange matching engine](/lessons/design-a-stock-exchange-matching-engine) | strict order, microseconds |

## Work that runs later
Start it, repeat it, and prove that it ran.

| The question | Start with | What is different |
|---|---|---|
| E-mails and tasks in the background | [Background job queue](/lessons/design-a-background-job-queue) | the base |
| Cron for a company | [Distributed job scheduler](/lessons/design-a-distributed-job-scheduler) | the time is the difficulty |
| Steps over days | [Durable workflow engine](/lessons/design-a-durable-workflow-engine-temporal) | the state must survive every crash |
| Webhooks | [Webhook delivery platform](/lessons/design-a-webhook-delivery-platform) | the receiver is not yours, and often down |
| LeetCode | [Online judge](/lessons/design-an-online-judge-leetcode-hackerrank) | runs code that nobody trusts |
| CI/CD | [CI/CD platform](/lessons/design-a-ci-cd-platform) | dependencies between the steps |

## Bringing two sides together
Supply and demand change every second.

| The question | Start with | What is different |
|---|---|---|
| Uber, Ola | [Ride matching](/lessons/design-ride-matching) | the base |
| Swiggy, DoorDash | [Food delivery](/lessons/design-food-delivery-swiggy-zomato-doordash) | three sides, and the kitchen takes time |
| Ads in a feed | [Ad serving system](/lessons/design-an-ad-serving-system) | an auction in under 100 ms |
| Maps and arrival time | [Maps and routing](/lessons/design-maps-and-routing-google-maps) | the road network as a graph |

## Changing without stopping
Nothing new for the user, and that is the difficulty.

| The question | Start with | What is different |
|---|---|---|
| Moving data to another database | [Zero-downtime data migration](/lessons/design-a-zero-downtime-data-migration) | the base |
| Feature flags | [Feature flags and remote configuration](/lessons/design-feature-flags-and-remote-configuration) | a wrong setting reaches everybody at once |
| A/B tests | [A/B testing platform](/lessons/design-an-a-b-testing-platform) | each person always sees the same variant |
| Login for the whole company | [Single sign-on and authorization](/lessons/design-single-sign-on-and-authorization) | if it fails, nobody works |

## With a language model
Everything above still holds. New: the answer can be wrong, and each one costs money.

| The question | Start with | What is different |
|---|---|---|
| Assistant for company documents | [RAG knowledge assistant](/lessons/design-a-rag-knowledge-assistant) | the base |
| Support agent that can act | [Customer support agent](/lessons/design-a-customer-support-agent) | limits for refunds stand in code, not in the prompt |
| Copilot for the whole company | [Enterprise copilot](/lessons/design-an-enterprise-copilot) | each person may see only their own documents |
| Platform that serves models | [LLM serving platform with a gateway](/lessons/design-an-llm-serving-platform-with-a-gateway) | the graphics card is the scarce thing |

## Where the map does not help
- **Two families at once.** Food delivery is matching **and** money **and** live location. Say all three, and ask which one you should go into.
- **A requirement that turns everything round.** A chat that must be encrypted from end to end cannot search on the server. Then start from the requirement and not from the family.
- **The name of a famous product.** "Design Instagram" can be the feed, the upload or the stories. Ask first.

If you learn a finished drawing by heart, the first changed requirement shows it. Learn why each box is there.

## Interview questions
**You get a question that you have never heard. What do you do in the first two minutes?** Look for the difficult part: what is read or written most, what may never happen, what must be fast? Then name a system with the same difficulty and say what is different. This gives you a start, and the interviewer sees how you think.

**"Design a system for referral codes." Which design do you take, and what changes?** The URL shortener: a short key leads to a record. New are the rules: each new customer counts once, nobody may invite themselves, and the reward is a payment with a unique key for the pair of both people. So the reading part stays, and the writing part comes from the wallet.

**Why is "design Slack" not the same as "design WhatsApp"?** Both deliver messages over open connections. But WhatsApp has mostly small groups and keeps messages on the phone. Slack has channels with thousands of members, a history that everybody can search, and rights per company. So you store once per channel and not once per member, and you need a search index.
