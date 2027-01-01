---
tags: ["TLS", "OAuth", "CORS", "DDoS", "firewall"]
sources: [["RFC 8446: TLS 1.3", "https://www.rfc-editor.org/rfc/rfc8446", "2018"]]
---

Data travels through many networks that do not belong to you. This page explains how it stays secret, how a server knows who is asking, and how you protect an interface from abuse.

## TLS: the S in HTTPS
TLS does three things: it **encrypts** the data, it makes sure that nobody has **changed** it, and it proves **who the server is**.

How can two computers agree on a secret while everybody is listening? Think of mixing colours. Both agree publicly on yellow. Each one secretly mixes in their own colour and sends the result. Each now mixes their secret colour into the mixture of the other. Both have the same final colour. Somebody who listened saw only the two mixtures, and cannot take them apart. With numbers, this is called **Diffie-Hellman**.

The steps:

1. The client sends a greeting with its half of the key exchange.
2. The server sends its half, its **certificate** and a signature.
3. The client checks that a known authority has signed the certificate, that it belongs to this name, and that the signature is right.
4. Both calculate the same key and use it to encrypt everything that follows.

## Who are you, and what may you do?
- **Authentication**: who are you? For example with a password.
- **Authorization**: what may you do? It must be checked with **every** request.
- An **API key** identifies a program. **OAuth** lets you allow an app something without giving it your password. A **JWT** is a signed note that every server can check itself. Because it is hard to take back, it should be valid for only a few minutes.

## Who stands at the door?
A **firewall** blocks unwanted connections. An **API gateway** receives all requests, checks the identity, limits the number, and passes them on. **Zero trust** means: check calls inside your own network too, because an attacker may already be there.

## Three failures from practice
**1. The certificate expires on a Sunday.** Nobody renewed it, and every visitor sees a warning. Renew automatically and set an alarm 21 days before the end, measured from **outside**:
```
echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | openssl x509 -noout -enddate
```

**2. Works in the browser, not in the app.** The server sends only its own certificate and not the one in between. Browsers often find it themselves, a program does not. The command above shows the chain with `-showcerts`: there should be at least two.

**3. `verify=False`.** Somebody switched off the check in the test environment "for a moment". The connection is then still encrypted, but you do not know **with whom**. An attacker in the middle can read everything. Search for it in your code today.

**In numbers**: TLS 1.3 needs one round trip, TLS 1.2 two. The encryption itself costs almost nothing today: a core manages several gigabytes per second. "Too slow for TLS" is no longer a reason, not even inside your own network.

## Interview questions
**How does TLS set up a secret over an open line?** With a key exchange: both send a public half, and keep a private one. From this, both calculate the same key, but a listener cannot. The certificate makes sure that you are talking to the right server and not to somebody in the middle.

**How do you protect an API from abuse?** In several layers: login for every call, a limit for each user and address (**rate limiting**), a check of the size and form of each input, a check of the rights to each object, a firewall against large attacks, and logs with an alarm for unusual behaviour.

**What is the difference between 401 and 403?** 401: I do not know who you are. 403: I know who you are, but you may not do this.
