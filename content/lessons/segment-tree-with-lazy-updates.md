---
sources: [["CP-Algorithms: segment tree", "https://cp-algorithms.com/data_structures/segment_tree.html"]]
---

A normal [segment tree](/topics/segd) changes **one** value and answers questions about ranges. If a whole range changes, it would have to touch every leaf. With 100,000 values and 100,000 changes, that would be 10 billion steps.

The idea: a boss gets the order "everybody in departments 1 to 4 gets 5 euros more". He does not go to each person. He writes it on **one** note and puts it on the door of the department head. Only when somebody asks about a single team does the head pass the note on.

## What stays true
Two numbers at each node:

- `sum[k]`: the right sum of its range, **including** the note at this node, but not the notes above it.
- `add[k]`: what still has to be passed on to the children.

Before anybody goes to a child, the note is passed down (`push`). So nobody ever sees a wrong sum.

## The code
```
class Lazy{constructor(n){this.n=n;this.sum=Array(4*n).fill(0);this.add=Array(4*n).fill(0)}
  update(l,r,v,k=1,a=0,b=this.n-1){
    if(r<a||b<l)return;
    if(l<=a&&b<=r){this.sum[k]+=v*(b-a+1);this.add[k]+=v;return}
    this.push(k,a,b);
    const m=(a+b)>>1;
    this.update(l,r,v,2*k,a,m);this.update(l,r,v,2*k+1,m+1,b);
    this.sum[k]=this.sum[2*k]+this.sum[2*k+1];
  }
  push(k,a,b){
    const v=this.add[k];if(!v)return;
    const m=(a+b)>>1;
    this.sum[2*k]+=v*(m-a+1);this.add[2*k]+=v;
    this.sum[2*k+1]+=v*(b-m);this.add[2*k+1]+=v;
    this.add[k]=0;
  }
  query(l,r,k=1,a=0,b=this.n-1){
    if(r<a||b<l)return 0;
    if(l<=a&&b<=r)return this.sum[k];
    this.push(k,a,b);
    const m=(a+b)>>1;
    return this.query(l,r,2*k,a,m)+this.query(l,r,2*k+1,m+1,b);
  }}
```

## Worked example
Values `[0,0,0,0]`, and "add 5 to positions 0 to 2".

1. The root (0 to 3) is only partly covered. Go to both children.
2. Left child (0 to 1) is completely covered: sum = 10, note = 5. **Stop.** Its leaves still say 0.
3. Right child (2 to 3): partly. Leaf 2 becomes 5. The right child has the sum 5.
4. Root: 10 + 5 = 15.

Question: position 1 alone. On the way, the note 5 is passed on from (0 to 1) to both leaves. Answer: 5.

Each step stops at 2 nodes per level at most, so an update costs about 4 · log n steps: for 100,000 values about 70 and not 100,000.

## Where people go wrong
**The sum forgets the width.** A note of 5 over 8 values raises the sum by **40** and not by 5. For a maximum, on the other hand, it is exactly 5.

**Two kinds of notes.** "Set to 7" and "add 3" together: the order counts. A new "set" deletes an older "add". An "add" after a "set" changes the value of the set. Write down for each pair what comes out, before you write code.

**Zero is not "no note".** With "set to 0", 0 is a real order. Use a separate mark for "nothing".

**Values are too large.** 100,000 numbers up to 10⁹ make sums up to 10¹⁴. In C++, use `long long`.

## Which tool when?

| Change | Question | Tool |
|---|---|---|
| never | range | prefix sums |
| range, all before the questions | point | difference array |
| point | sum of a range | Fenwick tree |
| point | min, max, anything | segment tree |
| **range** | **range** | segment tree with notes |

## Interview questions
**When does this appear in interviews?** Rarely, and then at companies with difficult algorithm rounds: My Calendar III (732), falling squares, or painting ranges. Often, a simpler tool is enough. First look at the table above.

**What must an operation fulfil so that it works?** Two things. Combining two halves must give the whole. And for the note, you must be able to calculate the new result from the old one **and the width alone**, without looking at the individual values.

**The positions go up to 10⁹. What do you do?** Only the positions that appear matter. Sort them and give them numbers from 0 (coordinate compression). Or create nodes only when they are needed.
