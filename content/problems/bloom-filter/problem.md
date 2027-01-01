## The problem

A **Bloom filter** answers the question "Have I seen this text before?" with very little memory. It may be wrong in one direction: "No" is always right, but "Yes" only means "**probably** yes".

Write the class `BloomFilter(size, hashes)`. It has a row of `size` bits, all 0 at the beginning, and uses `hashes` different hash functions.

- `add(text)` sets the bit of each hash function to 1.
- `mightContain(text)` returns true if **all** these bits are 1, otherwise false.

Hash function number i (from 0 to hashes - 1) works like this: begin with h = i + 1. For each character, set h = (h · (31 + 2 · i) + character code) mod 1000003. The number of the bit is h mod size.

## Examples

### Example 1

[[example 1]]

The empty filter knows nothing. After "cat" was added, it is found. For "dog" at least one bit is 0, so it is certainly not contained.

### Example 2

[[example 2]]

For "c", at least one of the two bits is still 0.

## Limits

- 1 ≤ size ≤ 100000
- 1 ≤ hashes ≤ 10
- up to 1000 calls

[[try-first]]

## Understand it first

Imagine a wall with many lamps, all off. Each guest who arrives switches on three particular lamps, which are calculated from their name. If somebody asks "Was Anna here?", look at Anna's three lamps. If one of them is off, she was certainly not here. If all are on, she was probably here. But it is also possible that other guests have switched on exactly these lamps.

## The limit that decides

size bits for all. It never says “no” wrongly.

## Start simple: brute force

[[cost O(length) | O(all keys)]]

Store all texts in a set. The answers are always correct, but the memory grows with the number and the length of the texts. With a billion web addresses, this is far too much.

## The best way: the key idea

[[cost O(k · length) | O(bits)]]

Do not store the texts themselves, but only their **traces** in the bits. In practice, about 10 bits for each text and 7 hash functions are enough for about 1% wrong "yes" answers. This is useful in front of an expensive search: databases first ask a Bloom filter whether a file can contain a key at all, and save most of the disk accesses.

## The solution, step by step

1. Create an array of numbers with 32 bits each, enough for size bits.
1. spot(text, i): calculate the number of the bit for hash function i.
1. add: for each i, set this bit to 1.
1. mightContain: for each i, check the bit. If one is 0, return false at once. Otherwise return true.

## The full code

```js
class BloomFilter {
  constructor(size, hashes) {
    this.size = size;
    this.hashes = hashes;
    this.bits = new Uint32Array((size >> 5) + 1);
  }
  spot(text, i) {
    let h = i + 1;
    for (const c of text) h = (h * (31 + 2 * i) + c.charCodeAt(0)) % 1000003;
    return h % this.size;
  }
  add(text) {
    for (let i = 0; i < this.hashes; i++) {
      const b = this.spot(text, i);
      this.bits[b >> 5] |= 1 << (b & 31);
    }
  }
  mightContain(text) {
    for (let i = 0; i < this.hashes; i++) {
      const b = this.spot(text, i);
      if (!(this.bits[b >> 5] & (1 << (b & 31)))) return false; // surely not there
    }
    return true;
  }
}
```

```py
class BloomFilter:
    def __init__(self, size, hashes):
        self.size, self.hashes = size, hashes
        self.bits = 0                       # one large number is a fine bit array

    def spot(self, text, i):
        h = i + 1
        for c in text:
            h = (h * (31 + 2 * i) + ord(c)) % 1000003
        return h % self.size

    def add(self, text):
        for i in range(self.hashes):
            self.bits |= 1 << self.spot(text, i)

    def mightContain(self, text):
        return all(self.bits >> self.spot(text, i) & 1 for i in range(self.hashes))
```

```cpp
class BloomFilter {
    int size, hashes;
    vector<bool> bits;

    int spot(const string& text, int i) const {
        long long h = i + 1;
        for (char c : text) h = (h * (31 + 2 * i) + c) % 1000003;
        return (int)(h % size);
    }

public:
    BloomFilter(int size, int hashes) : size(size), hashes(hashes), bits(size) {}

    void add(string text) {
        for (int i = 0; i < hashes; i++) bits[spot(text, i)] = true;
    }
    bool mightContain(string text) {
        for (int i = 0; i < hashes; i++)
            if (!bits[spot(text, i)]) return false;   // surely not there
        return true;
    }
};
```

## Walk through an example

Imagine 8 bits and two hash functions. "a" has the bits 2 and 5, "b" the bits 3 and 5.
1. After adding both, the bits 2, 3 and 5 are on.
1. A text with the bits 2 and 6: 6 is off, so the answer is a certain "no".
1. A text with the bits 2 and 3: both are on, so the answer is "yes", although it was never added. This is a false alarm.

## Why it works, and what it costs

For k hash functions, each operation needs k passes over the text. The memory depends only on `size`, not on the length of the texts.

## What stays true at every step

Bits are only set and never deleted. So all bits of an added key stay set, and "no" is always true. "Yes" can be wrong, because other keys may have set the same bits together.

## Common mistakes

- Trying to delete a text by clearing its bits. Other texts may use the same bits. If you need this, use a counting filter with small numbers in place of bits.
- Making the filter too small. If almost all bits are 1, the answer is always "yes".

## An input that breaks a tempting shortcut

Remove "cat" by deleting its bits, and "dog", which shares one of them, disappears as well. The filter then says "no" to something that is in it, and its only promise is broken. For removing, you need counters in place of bits.

## What the interviewer asks next

- **How large must it be?** About 10 bits for each entry and 7 hashes give about 1 % false alarms.
- **Delete an entry?** Not possible, because bits are shared. Use counters in place of bits.

## Remember this

One bit off: certainly not there. All bits on: probably there.
