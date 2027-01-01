---
sources: [["React: choosing the state structure", "https://react.dev/learn/choosing-the-state-structure"]]
---

"Where do I put this value?" Ask first: **who owns it, and who else needs it?**

| Kind | Example | Place |
|---|---|---|
| **Server data** | orders, profile | cache with loading, error and age (TanStack Query, SWR, RTK Query) |
| **Address** | filter, page, open tab | in the URL |
| **Form** | half-typed text | in the form itself |
| **Local** | menu open? | `useState` in the component |
| **Really global** | theme, language, logged-in person | context or a small store |

If you take the server data out of the global store, usually almost nothing is left in it. And whatever is in the URL survives reloading, can be shared, and works with the back button.

## Never store what you can calculate
```
const [items, setItems] = useState([]);
const [total, setTotal] = useState(0);        // wrong: two truths
const total = items.reduce((s, x) => s + x.price, 0);   // right
```
Two truths differ sooner or later.

The same applies to impossible states. `loading`, `error` and `data` as three separate values permit "is loading **and** has an error". Better: `status: 'loading' | 'error' | 'ready'`.

## A race, step by step
1. Ann types "ber". Request 1 begins.
2. She types "berlin". Request 2 begins.
3. Answer 2 arrives: hotels in Berlin.
4. Answer 1 arrives **later** and overwrites everything: hotels in Bern.

Solution: cancel request 1 with an `AbortController`, or only accept an answer if its question is still the current one. A query library does this through the key: `['hotels', 'berlin']` has a different place from `['hotels', 'ber']`.

## Showing it before it is certain (optimistic)
A click on "Like" should react at once.

1. Cancel running requests for this list, so that they do not overwrite the new value.
2. Remember the old value.
3. Show the new one: 41 → 42.
4. Send. If an error comes: return to 41 and say it.
5. At the end, load again in any case. The truth may be 45.

Use this only if an error is **rare and harmless**. For a payment, wait for the answer.

**Two quick clicks**: like, unlike. The answers may arrive in the wrong order. So send the desired **state** (`PUT liked=false`) and not "toggle", and only the last request may write.

## Where does it belong? A list
Go through it from top to bottom and stop at the first yes:

1. Can it be **calculated** from something else? Do not store it.
2. Does it come from the **server**? Query library.
3. Should it survive a **shared link**? Address.
4. Does only **one** component need it? `useState`.
5. Do a few **neighbours** need it? Put it into their common parent.
6. Does everybody need it and it rarely changes (language, theme)? Context.
7. Only what is left belongs in a global store.

## Interview questions
**When do you need a library such as Redux?** When many distant parts change the same complicated state on the client, for example in an editor, or when you need undo and a log of all actions. Not for data from the server.

**Everything renders again when the context changes. What do you do?** Divide it: what changes often and what changes rarely, into two contexts. Pass on stable values. Or use a store from which a component subscribes to only one part.

**How long is data "fresh"?** Decide per type: the list of countries for a day, a price for a minute, the account balance never from the cache alone. Show old data immediately, and load again in the background (stale-while-revalidate).

**What happens to a form if the connection fails?** The text stays. Never empty a form before the server has confirmed it. For long texts, also store a draft in the browser.
