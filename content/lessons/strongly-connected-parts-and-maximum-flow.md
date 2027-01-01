---
sources: [["CP-Algorithms: strongly connected components", "https://cp-algorithms.com/graph/strongly-connected-components.html"], ["CP-Algorithms: maximum flow", "https://cp-algorithms.com/graph/edmonds_karp.html"]]
---

## Part 1: strongly connected components
In a graph with directions, two nodes belong together if you can get from each one to the other **and back**. Such a group is called a strongly connected component (SCC).

**Where you meet it**: modules that import each other in a circle, services that cannot be released on their own, tasks that wait for each other.

If you shrink each group to **one** point, no circles are left. Then you can sort it topologically and use dynamic programming. This is the actual benefit.

**Tarjan's idea**: number the nodes in the order of the visit. For each one, remember `low`: the lowest number on the current stack that can be reached from its subtree. If `low === num`, nobody below gets back further up. So everything above it on the stack is one group.
```
function scc(n,next){
  const num=Array(n).fill(-1),low=Array(n).fill(0),on=Array(n).fill(false),stack=[],groups=[];
  let t=0;
  const visit=v=>{
    num[v]=low[v]=t++;stack.push(v);on[v]=true;
    for(const w of next[v]){
      if(num[w]<0){visit(w);low[v]=Math.min(low[v],low[w])}
      else if(on[w])low[v]=Math.min(low[v],num[w]);
    }
    if(low[v]===num[v]){
      const g=[];let w;
      do{w=stack.pop();on[w]=false;g.push(w)}while(w!==v);
      groups.push(g);
    }
  };
  for(let v=0;v<n;v++)if(num[v]<0)visit(v);
  return groups;
}
```

**The common mistake**: leaving out `else if (on[w])`. Then a link to a group that is already finished counts as a way back. Example: 0 → 1 and 2 → 1. The nodes 1 and 0 are finished as groups of their own. Then 2 looks at 1, gets the lower number 1, and is **never** reported as a group.

The groups come out in **reverse** topological order: whoever is depended on comes first. For a release plan, this is exactly the order you need.

[Critical connections](/problems/critical-connections-in-a-network) use the same two numbers in a graph without directions. There the test is `low[child] > num[me]`.

## Part 2: maximum flow
Pipes with a capacity. How much gets from the source to the drain per second?

**The idea**: find a way with free capacity, push as much as possible through it, repeat. The decisive trick is the **way back**: if 3 flow from a to b, you may later "take back" up to 3. So an early bad decision can be corrected.
```
function maxFlow(cap,s,t){
  const n=cap.length;let total=0;
  while(true){
    const from=Array(n).fill(-1);from[s]=s;
    const q=[s];
    for(const v of q)for(let w=0;w<n;w++)
      if(from[w]<0&&cap[v][w]>0){from[w]=v;q.push(w)}
    if(from[t]<0)return total;
    let f=Infinity;
    for(let v=t;v!==s;v=from[v])f=Math.min(f,cap[from[v]][v]);
    for(let v=t;v!==s;v=from[v]){cap[from[v]][v]-=f;cap[v][from[v]]+=f}
    total+=f;
  }
}
```

Because the breadth-first search always takes a shortest way (Edmonds-Karp), the number of rounds is limited: at most about V · E.

**Maximum flow = minimum cut.** The largest flow is exactly as large as the cheapest set of pipes whose removal separates the source from the drain. So "what is the cheapest way to separate the two?" is the same question.

## Worked example: people and shifts
Ann can do shifts 1 and 2, Ben only 1, Cem 2 and 3. Everybody does one shift.

Source → each person (1), person → possible shift (1), shift → drain (1).

1. Ann → 1. Flow 1.
2. Ben can only do 1, which is taken. But there is a way: Ben → 1 → **back** to Ann → 2 → drain. So Ann moves to 2. Flow 2.
3. Cem → 3. Flow 3. Everybody has a shift.

Without the way back, you would have stopped at step 2.

## How do you recognise it?

| Words in the question | Tool |
|---|---|
| "each can reach each other", circles, groups | SCC |
| "if this link fails" | bridges |
| "assign each X to at most one Y" | matching, so flow |
| "the least you must remove to separate" | minimum cut |
| "n ways that share no link" | flow with capacity 1 |

## Interview questions
**The recursion is too deep.** With 100,000 nodes in a row, the call stack overflows in JavaScript and Python. Write it with your own stack, or use Kosaraju's method: two simple searches, the second one in the reversed graph.

**Do interviews really ask for flow?** Seldom as code. More often, you should notice that a problem **is** a flow and say how you model it. If the assignment is small (up to about 15), a bitmask solution is shorter.

**How do you add costs, for example a preferred shift?** Then it is a minimum cost flow: in each round, take the cheapest way and not the shortest one. For a complete assignment, the Hungarian method.
