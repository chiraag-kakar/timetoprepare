---
tags: ["multiplexing", "REST", "gRPC", "WebSocket", "status codes"]
sources: [["RFC 9110: HTTP semantics", "https://www.rfc-editor.org/rfc/rfc9110", "2022"], ["RFC 9114: HTTP/3", "https://www.rfc-editor.org/rfc/rfc9114", "2022"]]
---

**HTTP** is the language in which browsers and servers talk: the client sends a request with a method and an address, the server answers with a number (the status) and content. On this page you will find the versions of HTTP and the styles in which you can build an API on it.

## The three versions
**HTTP/1.1** sends text, and on one connection only one answer at a time. If the first answer is slow, the others wait behind it. Browsers help themselves with about six connections at the same time.

**HTTP/2** sends many requests at the same time over **one** connection (multiplexing) and makes the headers smaller. But underneath it is still TCP. If one packet is lost, all the answers have to wait for it.

**HTTP/3** replaces TCP with **QUIC**, which is based on UDP. Each answer is its own stream. A lost packet stops only the stream it belongs to. The connection is also established faster, because the handshake and the encryption happen together. And it survives the change from Wi-Fi to mobile data.

## Four styles for an API
**REST** thinks in things. The address names the thing, and the method says what to do: `GET /orders/7`, `DELETE /orders/7`. Everybody understands it, and answers can be cached. Good for public interfaces.

**GraphQL** has one address, and the client writes down exactly which fields it wants. Good if many different screens need different data from many sources.

**gRPC** calls functions on another computer, for example `placeOrder(...)`. The messages are small and binary, with a fixed contract. Good between your own services.

**WebSocket** keeps a connection open, over which both sides may send at any time. Good for chat and games. If only the server sends news, **server-sent events** are simpler.

## One lost packet, three versions
A page loads 6 files at the same time, and one packet of the first file is lost. A repetition takes 100 ms.

- **HTTP/1.1** with 6 connections: only the first file waits. The other five continue.
- **HTTP/2** with one connection: TCP must deliver everything in order. So **all six** wait 100 ms, although five are complete.
- **HTTP/3** over QUIC: the order holds only within each file. Again only one waits.

So HTTP/2 can be slower on a bad mobile network. At home by cable, you will not notice a difference.

**The error that repeats itself**: gRPC uses HTTP/2, so one long connection. A layer 4 load balancer distributes **connections** and not requests. You start 10 new servers, and they get nothing: all clients stay connected to the old ones. Solutions: a load balancer for layer 7, distribution in the client, or closing each connection after some minutes.
```
curl -sI --http2 https://example.com | head -1
curl -sI https://example.com | grep -i alt-svc     # does the server offer HTTP/3?
```

## Interview questions
**What did HTTP/2 change, and what did HTTP/3?** HTTP/2 solved the waiting at the level of HTTP, with many streams on one connection. HTTP/3 also solved the waiting at the level of TCP, by using QUIC.

**When would you choose which style?** REST for public APIs. GraphQL when clients with very different needs use the same data. gRPC between services that exchange a lot. WebSocket when the server has to report news immediately and the client sends often too.

**Which methods are idempotent?** Idempotent means: doing it twice has the same effect as doing it once. This is true for GET, PUT and DELETE. It is not true for POST: sending it twice may create two orders. This is why POST needs a unique key if it is repeated.

**How do you change an API without breaking anything?** Add new fields, but never remove or rename any. If the meaning changes, start a new version next to the old one, watch who still uses the old one, and switch it off only then.
