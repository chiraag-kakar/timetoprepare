---
tags: ["DNS", "TCP", "TLS", "HTTP", "round trip"]
sources: [["MDN: how browsers work", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work"]]
---

"What happens when you type an address into the browser and press Enter?" is a classic interview question, because the answer touches almost every part of a network. Here is the complete way.

## The six steps
**1. The browser checks its memory.** Does it already have the page in its cache? Does it already know the address of the server?

**2. DNS: from the name to the number.** Computers find each other by numbers, the IP addresses. DNS is the telephone book of the internet. Your computer asks a **resolver**, usually that of your provider. If it does not know the answer, it asks one after the other: a root server ("who knows .com?"), the server for .com ("who knows example.com?"), and the server for example.com, which knows the address. The answer is kept for a certain time, the **TTL**.

**3. TCP: establish a connection.** Your computer and the server exchange three messages (the handshake). This takes one round trip.

**4. TLS: encrypt.** Both agree on a secret key, and the server proves its identity with a certificate. With TLS 1.3, this takes one more round trip.

**5. HTTP: the request.** The browser sends `GET /page`. On the server side, a load balancer usually receives it and passes it on to a server, which may ask a cache and a database. Then the answer comes back.

**6. Display.** The browser reads the HTML, loads styles, scripts and pictures, and draws the page.

## How the data travels
The data is divided into packets. Each has the target address on it, like an envelope. Routers pass it on from one to the next. The model with four layers helps you to keep order:

- **Link**: cable or Wi-Fi.
- **Network** (IP): where to?
- **Transport** (TCP, UDP): how reliably?
- **Application** (HTTP): what do I want?

IPv4 has only about 4 billion addresses. So all devices in a home usually share one, with the help of **NAT** in the router. IPv6 has more than enough.

## Where do the 430 milliseconds go?
Ann in Mumbai opens a page in Frankfurt for the first time. One round trip takes 120 ms.

| Step | Round trips | Time |
|---|---|---|
| DNS (nearby) | – | 20 ms |
| TCP | 1 | 120 ms |
| TLS 1.3 | 1 | 120 ms |
| Request and first byte | 1 | 120 ms + 50 ms of work |
| **Together** | | **430 ms** |

Only 50 ms of this are your program. If you make it twice as fast, you gain 25 ms. If a CDN in Mumbai accepts the connection (10 ms round trip) and keeps one open to Frankfurt, it is about 20 + 10 + 10 + 10 + 120 + 50 = 220 ms.

Measure it yourself:
```
curl -o /dev/null -s -w "dns %{time_namelookup} tcp %{time_connect} tls %{time_appconnect} first %{time_starttransfer} all %{time_total}\n" https://example.com
```
The numbers add up: subtract the previous one to get the single step.

**The typical failure**: a server moves, and DNS has a TTL of one day. Half of the users go to the old address until tomorrow. So **two days before**, set the TTL to 60 seconds, move, and then raise it again. Leave the old server running, because some resolvers ignore the TTL.

## Interview questions
**Where does the time go on the first request?** Mostly into round trips: DNS, one for TCP, one for TLS, and one for the request itself. If one round trip takes 100 milliseconds, you have waited 300 to 400 before the first byte arrives. Then come the time on the server and the download.

**How do you reduce it?** Bring the server closer to the people with a CDN. Keep connections open, so that the handshakes are needed only once. Send less data. Load the important things first. You cannot make the light faster: through a cable it needs about 5 milliseconds for 1,000 kilometres in one direction.

**Why is the second click faster?** The name is known, the connection is open, and the keys have been agreed on. Pictures and styles are in the cache.

**How can DNS send people to a near data centre?** It can give different answers in different places. With a short TTL you can change the address quickly, but there are more requests.
