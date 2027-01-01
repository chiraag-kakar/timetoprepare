---
sources: [["CP-Algorithms: string hashing", "https://cp-algorithms.com/string/string-hashing.html"]]
---

Comparing two texts with 10,000 letters costs up to 10,000 steps. If each has a **number**, you compare only the numbers. For this to help, the number of the next window must be calculable from the previous one, in one step.

## The rolling number
Read the text as a number in the base B:
```
h("abc") = a·B² + b·B + c                 (everything modulo M)
next window "bcd":  (h − a·B²)·B + d
```
Example with B = 10 and digits: from 123 to 234: (123 − 100) · 10 + 4 = 234. One letter goes, one comes, and the length does not matter.

## The task: longest part that appears twice
Trying all lengths and all positions costs n³ or n². Two thoughts:

1. **If a part of length 7 appears twice, so does one of length 6** (leave out the last letter). So the answers to "is there a repeated part of length L?" are first yes, then no. That permits **binary search** over the length.
2. For a fixed length, one pass with the rolling number and a map is enough.

Together n · log n: for 30,000 letters, about 15 passes.
```
const M=2n**61n-1n;
function longestDuplicate(s,B=BigInt(Math.floor(Math.random()*1e9)+1000)){
  const find=len=>{
    let h=0n,top=1n;
    for(let i=1;i<len;i++)top=top*B%M;
    const seen=new Map();
    for(let i=0;i<s.length;i++){
      if(i>=len)h=(h-BigInt(s.charCodeAt(i-len))*top%M+M)%M;
      h=(h*B+BigInt(s.charCodeAt(i)))%M;
      if(i<len-1)continue;
      const a=i-len+1,old=seen.get(h);
      if(old!==undefined&&s.slice(old,old+len)===s.slice(a,a+len))return a;
      if(old===undefined)seen.set(h,a);
    }
    return -1;
  };
  let lo=1,hi=s.length-1,best='';
  while(lo<=hi){
    const len=(lo+hi)>>1,at=find(len);
    if(at>=0){best=s.slice(at,at+len);lo=len+1}else hi=len-1;
  }
  return best;
}
```

## How likely is an error?
Two different texts can have the same number (**collision**). With n windows there are about n²/2 pairs. Each hits with a probability of around L/M, but in practice you calculate with 1/M:

| M | 30,000 windows, chance of at least one collision |
|---|---|
| about 10⁹ | 36% |
| about 10¹² | 0.05% |
| 2⁶¹ − 1 | 0.00000002% |

This is the birthday effect, and it surprises most people: with a "large" number such as 10⁹, a collision is **normal** and not an exception.

So: a large M, a **random** B (otherwise somebody can build a test against your fixed one), and if a wrong answer would be bad, compare the real letters after a hit, as in the code above. The code stores only the first position for each number. With M = 2⁶¹ − 1 this is good enough.

## Where people go wrong
- **Overflow**: two numbers below 2⁶¹ multiplied need 122 bits. In JavaScript, `BigInt` (slow) or two moduli of about 2²⁶. In C++, `__int128`.
- **Negative remainder**: `(h - x) % M` can be negative. Add M first.
- **M = 2⁶⁴ by overflow**: seems convenient, but there are known texts that break it for every B.

## Where it appears in products
Finding equal blocks when synchronising files (rsync), recognising copied text, division into pieces by content for backups, and the search for the prefix that two prompts have in common.

## Interview questions
**When KMP and when hashing?** One pattern in one text: KMP or the Z function, exact and without chance. Many comparisons between **any** parts of the same text: hashing, because after one preparation each comparison costs one step.

**Is there an exact alternative?** A suffix array or a suffix automaton. Both exact and fast, but long to write. In 45 minutes, hashing with a check is the sensible choice. Say that you know the alternative.

**How do you compare two parts for order, and not only for equality?** Search for the length of the common beginning with binary search over the hashes, then compare the next letter. So log n steps for each comparison.
