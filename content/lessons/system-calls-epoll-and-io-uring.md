---
tags: ["system call", "epoll", "edge-triggered", "thundering herd", "io_uring"]
sources: [["Linux manual: epoll", "https://man7.org/linux/man-pages/man7/epoll.7.html"]]
---

A server with 10,000 open connections must know at every moment which of them have sent something. This page explains how operating systems answer this question.

## System calls
A program cannot access the network itself. It has to ask the operating system, with a **system call**. Each one costs around a hundred nanoseconds or more. So it is worth making as few as possible.

## From select to epoll
Think of a teacher with 10,000 pupils.

- **select** and **poll**: the teacher goes from desk to desk and asks everybody, "Do you have a question?" Even if only ten have one, 10,000 are asked, every time.
- **epoll**: pupils who have a question put their name on a list. The teacher only reads the list.

Technically: you register each connection **once** with the kernel. When data arrives, the kernel puts the connection on a **ready list**. `epoll_wait` returns only this list. The effort depends on the number of events and not on the number of connections.

## io_uring
epoll says: "You can read **now**." You still have to read yourself, with another system call. **io_uring** goes further: you write your orders into a ring in shared memory, "Read this for me", and the kernel writes the finished results into a second ring. Many operations need only one system call, or none. It also works for files, which epoll does not offer.

## The connection that is forgotten
With **edge** triggering, the kernel reports only the change: "now something has arrived".

1. 10 KB arrive. epoll reports the connection.
2. Your program reads 4 KB, processes them and goes back to waiting.
3. 6 KB are still there. But nothing **new** arrives, so there is no report.
4. The client waits for the answer, you wait for a report. For ever.

So with edge triggering, always read until `EAGAIN` comes ("nothing more there at the moment"). With **level** triggering, it would be reported again. It costs a little more and forgives this error. That is why most use it.

**Two processes, one connection**: 8 workers wait at the same door. One new visitor comes, and all 8 wake up, and 7 go back to sleep (thundering herd). `EPOLLEXCLUSIVE` wakes one, and with `SO_REUSEPORT` each gets its own door.

**In numbers**: one system call costs about 0.1 to 0.5 microseconds. With 200,000 small messages per second and three calls each (wait, read, write), this is 0.06 to 0.3 seconds of a core per second only for changing sides. io_uring collects orders in a shared list, and one call hands over many.
```
strace -c -p <pid>      # counts the system calls and their time
```

## Interview questions
**Why does select become slow with many connections, and epoll does not?** With select, the entire list is handed over and checked with each call: O(all connections). With epoll the kernel remembers the list and reports only the active ones: O(active connections).

**What is the difference between level-triggered and edge-triggered?** **Level**: a connection is reported again and again as long as there is something to read. This is simple and safe. **Edge**: it is reported only once, when something **new** arrives. This saves calls, but you must read until nothing is left (`EAGAIN`). If you forget this, the rest is never reported again, and the connection hangs.

**What does io_uring improve?** Fewer system calls, because orders and results are exchanged through shared memory, and one common method for network and files. It is, however, a young and large part of the kernel with a history of security problems. So some hosts switch it off.

**What is a thundering herd?** Many threads wait for the same connection. One event wakes them all, but only one gets the work. With `EPOLLEXCLUSIVE` or a separate socket for each worker (`SO_REUSEPORT`) you avoid this.

**How do nginx and Node do it?** nginx starts one process with one event loop for each core. Node has one loop for JavaScript, and a small pool of threads for files and some calculations.
