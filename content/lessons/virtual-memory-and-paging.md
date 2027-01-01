---
tags: ["page table", "TLB", "page fault", "LRU", "thrashing"]
sources: [["Linux kernel: memory management concepts", "https://docs.kernel.org/admin-guide/mm/concepts.html"]]
---

Every program believes that it has the entire memory for itself, in one long, tidy row of addresses. This is an illusion that the operating system and the hardware create together. It is called **virtual memory**.

## How it works
Think of a hotel. Guests know only their room number. The hotel may have the rooms anywhere in the building, and the reception has a list that says where each one really is.

- The virtual memory is divided into **pages** of usually 4 KB. The real memory is divided into frames of the same size.
- The **page table** says for each page in which frame it lies.
- The processor would have to look into this table with every access. So it keeps the most recent translations in a small, very fast memory, the **TLB**.

## Why we need it
1. **Protection**: a program cannot access the memory of another one, because it has no entry for it in its table.
2. **Simplicity**: each program sees one continuous area, although the real pieces are scattered.
3. **Space**: pages that are not needed at the moment can be moved to the disk. All programs together can use more than the real memory.

## Page fault, step by step
1. The program accesses an address whose page is not in the real memory.
2. The processor stops the program and calls the operating system.
3. The system checks whether the access is allowed. If not, the program is ended ("segmentation fault").
4. If it is allowed, the system looks for a free frame. If there is none, it must remove another page. It often chooses one that has not been used for a long time (**LRU**, or the cheaper approximation **Clock**).
5. It loads the page from the disk, updates the table, and repeats the instruction.

This takes far longer than a normal access. If a computer does almost nothing else, because all programs together need too much memory, this is called **thrashing**.

## Stack and heap
- The **stack** contains local variables and return addresses. It is fast, small, and cleans itself up when a function ends. Too deep a recursion makes it overflow.
- The **heap** contains data that must live longer or whose size is known only at runtime. Somebody has to free it: you (in C), or a **garbage collector** (in Java, Python, JavaScript).

If memory of different sizes is requested and freed again and again, gaps are left that are too small for anything. This is called **fragmentation**.

## What the TLB saves, with numbers
Without help, each access would first need four further ones to go through the page table. The TLB remembers the last translations.

- Hit in the TLB: practically free. Miss: about 20 to 100 nanoseconds.
- 1,500 entries with pages of 4 KB cover 6 MB. A database with 60 GB in memory jumps around far outside of this.
- With **huge pages** of 2 MB, the same number covers 3 GB. That is why databases like them.

**The process that "suddenly" dies.** On a machine with 8 GB, a program reserves 4 GB three times. Linux says yes each time, although 12 GB do not exist. Memory is promised generously (**overcommit**). By default, only a single request that is larger than all memory and swap together is refused. Only when the program really writes does it become tight. Then the kernel looks for a victim and ends it: exit code 137, without an error message in your log.
```
dmesg | grep -i "killed process"
cat /proc/<pid>/status | grep -E "VmSize|VmRSS"   # promised, really used
```
In a container, the limit of the container counts and not the memory of the machine. So give the heap of Java or Node only about 75% of it. Stacks, buffers and code need the rest.

## Interview questions
**Stack or heap: what goes where?** Small values that are needed only within one function go onto the stack. Large objects, or objects that are returned or shared, go onto the heap.

**How can there be a memory leak in a language with garbage collection?** The collector removes only what nobody points to any more. If a global list or a cache keeps growing, all its entries can still be reached, so they are never removed.

**Why do programs reuse objects in a pool?** Because creating large objects, such as database connections or buffers, takes time and causes fragmentation. A pool lends them out and takes them back.
