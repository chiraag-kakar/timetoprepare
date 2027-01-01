---
tags: ["SYN queue", "accept queue", "TIME_WAIT", "Nagle", "BBR"]
sources: [["Linux kernel: TCP settings", "https://docs.kernel.org/networking/ip-sysctl.html"]]
---

"Customers get timeouts, but the server has nothing to do." The solution to this puzzle usually lies in the queues between the network and your program.

## Before your program notices anything
The kernel does the handshake for new connections by itself. There are two queues:

1. **SYN queue**: connections whose handshake is not finished.
2. **Accept queue**: finished connections that wait for your program to pick them up with `accept`.

If your program is too slow at picking them up, the second queue becomes full, and new connections are refused. The processor can be almost idle at the same time, for example because all threads are waiting for a database.

## Read the counters when connections fail
Under load, some clients get a time-out while connecting. Your program shows nothing.
```
ss -lnt                            # Recv-Q = waiting, Send-Q = size of the queue
nstat -az | grep -E "ListenDrops|ListenOverflows"
```
`Recv-Q 128, Send-Q 128`: the queue is full. The kernel throws away the new ones, and the client tries again after 1, 3 and 7 seconds. That is why the response times show strange steps at exactly one and three seconds.

The queue is as large as the **smaller** of two values: what your program asks for (`listen(fd, 1024)`) and `net.core.somaxconn`. But a larger queue only hides that the program accepts too slowly.

**40,000 connections in TIME_WAIT.** Whoever closes first has to wait 60 seconds. If your service opens a new connection to the database for every request, then at 500 per second there are 30,000. A client has about 28,000 ports for the **same** destination by default. So from 470 per second on: "cannot assign requested address".

The solution is not a kernel setting, but keeping connections open and using them again. The number then falls from 30,000 to 20.

## Interview questions
**Customers get timeouts under load, but processor and memory are fine. Where do you look?**

1. The accept queue: `ss -lnt` shows how full it is and how large it may be. If it is full, your program accepts too slowly.
2. The pools: are all threads or database connections in use? Then work is waiting inside your program.
3. Limits: the maximum number of open files (each connection counts as one).
4. Ports: are there very many connections in TIME_WAIT?
5. Firewall and load balancer, whose connection tables can be full too.

**What is TIME_WAIT good for, and when does it harm?** Whoever closes a connection first keeps it in the state TIME_WAIT for another 60 seconds (on Linux). So late packets of the old connection cannot get into a new one with the same numbers. This harms a program that opens a new connection to the same target for each request. There are about 28,000 ports for this by default. At 60 seconds each, that is fewer than 500 new connections per second. The solution is to **reuse** connections: keep-alive and a connection pool.

**A small request sometimes takes 40 ms longer. What could it be?** Two well-meant savings wait for each other. **Nagle's algorithm** holds back a small packet until the previous one has been confirmed. **Delayed ACK** holds back the confirmation for up to about 40 ms, in the hope of sending it together with data. Solution: set `TCP_NODELAY`, or send the whole request in one piece.

**A pool sometimes gives you dead connections. Why?** The server has closed an idle connection at exactly the moment you use it. Set the idle time in the client shorter than in the server, and repeat safe requests once.

**How do you update a server without breaking connections?** 1. Report "not ready". 2. Wait until the load balancer has noticed. 3. Accept no new requests. 4. Finish the current ones. 5. Exit.

**CUBIC or BBR?** CUBIC becomes faster until packets are lost. BBR measures the bandwidth and the round-trip time, and is often better over long or slightly faulty connections.
