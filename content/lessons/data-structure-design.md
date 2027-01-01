---
sources: [["Python: collections", "https://docs.python.org/3/library/collections.html"]]
---

Sometimes you do not have to solve a problem, but to build a **tool**: a class with several functions that all have to be fast. The art is to combine known structures so that each one covers the weakness of the other.

## The method
1. Write down all operations and how fast each must be.
2. For each operation, find a structure that can do it quickly.
3. Combine them, and make sure that they always stay **consistent**: each change must be made in all of them.

## What each structure is good at
- **Hash map**: find by key, O(1). It has no order.
- **Array**: element number i, O(1), and a random element. Removing from the middle is slow.
- **Doubly linked list**: remove and move a known node, O(1). Searching is slow.
- **Heap**: the smallest or largest, O(1), adding O(log n).
- **Trie**: everything that begins with certain letters.

## Example: an LRU cache
A cache has room for only a few entries. If it is full, the entry that has **not been used for the longest time** must go. get and put should take O(1).

- Finding a key quickly: a hash map.
- Knowing which one is the oldest, and moving an entry to the front: a doubly linked list.

Neither of them can do it alone. Together: the map stores for each key a pointer **to its node in the list**. On each access, take the node out of its place and put it at the front. If the cache is full, delete the last node, and also its key in the map.

## A second example: insert, delete, random
All three in O(1). An array can give a random element, but it cannot delete quickly from the middle. The trick: swap the element with the **last** one, and then remove the last. A map remembers the position of each element.

## Common mistakes
- Updating only one of the structures. For example, the node is deleted, but the key remains in the map.
- Beginning to write before the list of operations with their costs is complete.


## Choose by the operations: a table

| Needed in O(1) | Combination |
|---|---|
| find by key + know the oldest | map + doubly linked list |
| add, remove, random | map + array; move the last one into the gap |
| push, pop, minimum | stack + second stack of minimums |
| value at a time | map + sorted list for each key (log n) |
| top of changing scores | map + heap with lazy deletion (log n) |

## A failure, traced
“Insert, delete, random” with [10, 20, 30] and the map {10: 0, 20: 1, 30: 2}. Delete 20:

1. Move the last value into the gap: [10, 30].
2. Remove 20 from the map.
3. **Forgotten:** the map still says 30 is at place 2.

Next, delete 30: the program reaches outside of the array. With two structures, every change has two halves. Write them in one private function, so that nobody can call only one half.

## The test that finds such mistakes
Write a slow, obviously right version (a simple list). Run 10,000 random calls on both and compare after each. This takes five minutes and finds more than ten examples thought up by hand.

**When not to combine:** if the numbers are small. For a cache with 20 entries, a simple list is easier to read and just as fast.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Design HashMap](/problems/design-hashmap): know what happens inside every map you use.
2. [Min Stack](/problems/min-stack): store the answer beside each item.
3. [LRU Cache](/problems/lru-cache): combine a map and a list so each covers the other.
4. [Insert Delete GetRandom O(1)](/problems/insert-delete-getrandom-o1): delete from an array in constant time.
5. [LFU Cache](/problems/lfu-cache): break ties with a second order.

## The code to know by heart

[[template build-a-heap-from-scratch]]

## Interview questions
**How do you begin?** Write down the operations with their desired costs. Take the simplest structure and ask which **single** operation it makes slow. Add a second structure only for this one.

**What should you ask about?** The number of elements, whether several threads access it at the same time, and what should happen in special cases, such as an unknown key.

**Your LRU cache is used by 16 threads at the same time. What changes?** Even reading changes the order, so a lock for reading only is not enough. Simple: one lock around everything. Faster: divide by the hash of the key into 16 small caches with a lock each. Or give up exactness: write down accesses and update the order from time to time, as Caffeine does.

**How do you test such a structure?** Against a slow, obviously right version (a list), with thousands of random calls and **small** capacities. Size 1 and 2 find more errors than size 1,000.
