---
tags: ["virtual DOM", "reconciliation", "key", "hook", "memoization"]
sources: [["React: you might not need an effect", "https://react.dev/learn/you-might-not-need-an-effect"]]
---

**React** is a library with which you describe **how the screen should look** for a certain state. You do not say, "Change this text." You change the data, and React changes the screen.

## Components and state
A **component** is a function. It receives data (**props**), has its own memory (**state**), and returns a description of what should be visible.

```
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
```

After a click, `setN` changes the state. React calls the function again and gets a new description. It compares this with the old one (**reconciliation**), sees that only the number is different, and changes only this text on the page.

## Keys in lists
If a list changes, React must know which element is which. That is what `key` is for. Take a list with A, B, C, and an input field in each row. You insert X at the top.

- With the **index** as the key: row 0 was A and is now X. React thinks the content of each row has changed. A text that somebody typed next to A now stands next to X.
- With a **fixed id** as the key: React sees that A, B and C are the same and X is new.

## The most important hooks
- `useState`: a value that is visible on the screen. A change leads to a new rendering.
- `useRef`: a value that is remembered but not displayed, such as a timer number.
- `useEffect`: connects the component with something **outside** React, such as a WebSocket, a timer or a map. It returns a function that cleans up.

## Worked example: a list that freezes
A table shows 5,000 rows. With every letter in the search field, everything stops for 300 ms. The profiler shows: the parent has the text as its state, so all 5,000 rows are rendered again.

| Step | Time per letter |
|---|---|
| Beginning | 300 ms |
| Wrap the row in `memo`, and pass stable props | 40 ms |
| Show only the 30 visible rows (**virtualisation**) | 6 ms |
| Mark the filtering as less urgent with `useDeferredValue` | typing never stops |

The times are an example. The order is the lesson: first avoid unnecessary rendering, then render less, then change the priority.

**A classic error.** `useEffect(() => { fetch('/u/' + id).then(show) }, [id])`. You click on Ann and quickly on Ben. Ann's answer comes later, and Ben's page shows Ann. Solution: cancel the old request with `AbortController` in the clean-up function. More in [data fetching](/lessons/state-and-data-fetching-whose-data-is-it).

## Interview questions
**What makes a component render again?** A change of its own state, a new rendering of its parent, or a change of a context it uses. Rendering does not automatically mean that the page changes. React changes only the differences.

**Why do lists need keys, and why is the index bad?** See above. The index is acceptable only if the list never changes its order.

**When do you need useEffect, and when not?** Use it only to synchronise with something outside. Do **not** use it to calculate something from other state. Calculate that directly while rendering. A reaction to a click belongs in the click function.

**Should you use useMemo everywhere?** No. It costs memory and makes the code harder to read. Use it where you have measured a slow calculation. The newer React Compiler does much of this automatically.

**Where should state live?** As close as possible to where it is needed. If two components need it, move it to their common parent. Data from the server is really a cache. Use a library for it that knows about loading, errors and old data.
