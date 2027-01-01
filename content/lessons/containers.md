---
tags: ["namespace", "cgroup", "overlayfs", "CPU throttling", "OOM killer"]
sources: [["Linux kernel: control groups v2", "https://docs.kernel.org/admin-guide/cgroup-v2.html"]]
---

A container is not a small virtual machine. It is a completely normal **process** for which the kernel has limited two things: what it can **see**, and what it may **use**.

## Three building blocks
**1. Namespaces limit what it sees.** It has its own list of processes, its own network, its own files, its own host name. Inside, it believes it is process number 1 and alone. From outside, it is one process among many.

**2. Cgroups limit what it uses**: processor time, memory, disk, number of processes.

**3. Overlay file system.** An image consists of layers that can only be read, one for each building step. On top comes a thin layer for writing. If a file is changed, it is first copied into the upper layer. So ten containers of the same image share the same files on the disk.

Attention: if you delete a file in a later step, it still exists in the earlier layer. A password that was copied into an image once can still be found there.

## See it yourself
```
docker run -d --cpus=1 --memory=512m --name api my-api
docker exec api cat /sys/fs/cgroup/cpu.stat
  nr_periods 6000
  nr_throttled 1900
  throttled_usec 141000000
```
1,900 of 6,000 periods were stopped: almost a third, although the average use is only 60%. This is the picture from the question about CPU limits below.

**Memory, step by step.** The limit is 512 MB. The program believes that it has the 64 GB of the host and creates a cache of 1 GB. At 512 MB the kernel ends it with signal 9 (exit code 137). Kubernetes starts it again, the cache fills up again, and so on: `CrashLoopBackOff`. Solution: tell the runtime its limit, for example `-XX:MaxRAMPercentage=75` in Java or `--max-old-space-size` in Node.

## Interview questions
**What does the kernel do when you start a container?** 1. It creates a new process with its own namespaces. 2. It puts it into a cgroup with the limits. 3. It puts the layers of the image together as a file system and makes it the root directory. 4. It sets up the network. 5. It restricts the rights and the allowed system calls. 6. It starts your program.

**The service has a CPU limit and is slow, although the processor is not busy. Why?** The limit is a **quota for each period** of usually 100 milliseconds. Suppose the limit is 1 core, and your program has 8 busy threads. Together they use up the 100 milliseconds of processor time within 12.5 milliseconds. Then **all** of them stand still for 87.5 milliseconds. This is called **throttling**. The average looks harmless, but the slow requests are very slow. Look at the measurement for throttled time, use only as many threads as the limit allows, or raise or remove the limit.

**Container or virtual machine for code you do not trust?** All containers share one kernel. A single security hole in it opens all of them. For foreign code, take a virtual machine. Lightweight ones such as **Firecracker** start in a fraction of a second. **gVisor** is another way: it puts a second, small kernel in between.

**What does exit code 137 mean?** The process was killed from outside, usually because it used more memory than allowed (out of memory). Memory cannot be slowed down like processor time.

**Request and limit in Kubernetes?** The **request** is what is reserved for you, and is used to find a suitable machine. The **limit** is the hard upper border.

**Why does a container not react to being stopped?** Often a shell is process number 1 and does not pass the signal on. Start your program directly.
