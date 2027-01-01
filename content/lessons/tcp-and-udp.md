---
tags: ["three-way handshake", "congestion control", "head-of-line blocking"]
sources: [["RFC 9293: TCP", "https://www.rfc-editor.org/rfc/rfc9293", "2022"]]
---

The internet only promises to **try** to deliver a packet. Packets can be lost, arrive twice, or arrive in the wrong order. **TCP** makes a reliable connection out of this. **UDP** leaves everything as it is, and is faster for it.

## TCP
TCP is like a registered letter with numbered pages.

- **Handshake**: before anything is sent, both sides greet each other.
- **Numbers**: each byte has a number. The receiver can put everything into the right order.
- **Confirmation (ACK)**: the receiver confirms what has arrived. What is not confirmed is sent again.

The program at the other end receives all bytes, complete and in the right order.

## The three-way handshake
1. Client to server: **SYN**. "I would like to talk. My numbers begin at 100."
2. Server to client: **SYN-ACK**. "I have understood 100. My numbers begin at 500."
3. Client to server: **ACK**. "I have understood 500."

Why three messages and not two? After three, **both** sides know that the other one can send and receive.

## UDP
UDP is like a postcard. You send it, and that is all. There is no greeting, no confirmation and no order. This is good if a late packet is worthless anyway: telephone calls, video calls, games. DNS uses it too, because question and answer fit into one packet each.

## Two kinds of brakes
- **Flow control** protects the **receiver**. It says with each confirmation how much space it still has. A slow phone is not flooded by a fast server.
- **Congestion control** protects the **network** between them. The sender does not know how much the way can take. It begins slowly and doubles its speed with each round trip (slow start). If packets are lost, it takes this as a sign of a traffic jam and slows down. **Cubic** works in this way. The newer **BBR** measures the speed and the round-trip time of the way.

## Worked example: why distance costs speed
A sender may only have a certain amount of unconfirmed data on the way, the **window**. So: speed = window / round-trip time.

| Window | 1 ms (same city) | 100 ms (India to Europe) |
|---|---|---|
| 64 KB | 64 MB/s | **0.64 MB/s** |
| 1.25 MB | limited by the line | 12.5 MB/s = 100 Mbit/s |

A line with 100 Mbit/s and 100 ms needs a window of 100 Mbit/s · 0.1 s = 1.25 MB. This is called the **bandwidth-delay product**.

**Slow start in numbers.** It begins with about 14 KB and doubles with each round trip: 14, 28, 56, 112 KB. A page of 200 KB needs four round trips. At 100 ms, that is 0.4 seconds, plus one for TCP and one for TLS. This is why the first 14 KB of a page are so valuable, and why a CDN nearby helps so much.

## Interview questions
**TCP or UDP for a video call?** UDP. A picture from two seconds ago is of no use to anybody. With TCP, everything after a lost packet would have to wait until it has been sent again, and the picture would freeze. It is better to skip it. Real systems use RTP over UDP and repair small losses themselves.

**Explain the three-way handshake.** SYN, SYN-ACK, ACK, as above. It costs one round trip before the first data can be sent.

**What is the difference between flow control and congestion control?** Flow control considers the receiver, congestion control considers the network. The sender obeys the smaller of the two limits.

**Why is a new connection slow at first?** Because of slow start. For this reason it is worth keeping connections open and using them again.
