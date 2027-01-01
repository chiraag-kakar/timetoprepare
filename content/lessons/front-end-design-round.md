---
sources: [["W3C: combobox pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/combobox/"]]
---

**The question.** Design a search field with suggestions for a shop with 5 million visitors a day. Afterwards: a table for the back office with a million rows. Both only from the point of view of the browser.

## A plan for every round of this kind
1. **Ask** (5 minutes): which devices, which languages, offline, how many results, who else will use the component?
2. **Component and data flow**: what is a part, where does each state live?
3. **Interface to the server.**
4. **Going deeper** into two points: speed, accessibility, errors.
5. **Operation**: what do you measure?

## Part 1: autocomplete
**Interface**: `GET /suggest?q=ber&limit=8` → `[{id, text, type}]`. With `Cache-Control: public, max-age=300`, because everybody gets the same for "ber".

**State**: text, list, marked place (−1 = none), open or closed, status.

**One keystroke, step by step**
1. The text appears immediately. Never wait here.
2. Is the answer for this text already in the cache? Show it at once.
3. Otherwise wait 150 ms (**debounce**). If another letter comes, begin again.
4. Cancel the previous request, and ask.
5. When the answer comes: does it still fit the current text? Otherwise only store it.

**Calculation**: without debounce, "berlin hotel" is 12 requests. With it, about 3. With the cache in the browser and in the CDN, most of these never reach your servers.

**Keyboard and screen reader**: the field has `role="combobox"`, the list `role="listbox"`. The focus **stays in the field**, and `aria-activedescendant` refers to the marked entry. Arrow keys mark, Enter chooses, Esc closes. "8 suggestions" is announced politely.

**Traps**
- Japanese and Chinese are typed in several steps. During this composition (`isComposing`), Enter means "take this character" and not "send".
- A click on a suggestion first takes the focus away from the field. If you close the list on `blur`, the click goes into nothing. Use `mousedown` or `pointerdown` with `preventDefault`.
- Bold parts: never put the text of the server in as HTML. Divide it into pieces and mark those.

## Part 2: a table with a million rows
A million rows with 10 cells are 10 million elements. The browser gives up at some ten thousand.

**Virtualisation**: only what is visible exists.
```
first  = floor(scrollTop / 40) - 5
amount = ceil(height / 40) + 10          // 800 px high: 30 rows instead of 1,000,000
```
A tall, empty element gives the scroll bar its length. The 30 rows are moved with `transform`.

**A limit nobody knows**: browsers permit an element only a certain height, depending on the browser about 16 to 33 million pixels. 1,000,000 · 40 = 40 million is **too much**. So scale the scroll position, or offer pages.

**Data**: load pages of 200 rows, keep the last 20, throw away the rest. Sorting and filtering are done by the **server**, because the browser does not have all rows. While scrolling fast, do not ask for every page that flies past, but only when it becomes calmer.

**What is lost**: Ctrl+F only finds visible rows, so offer your own search. A screen reader needs `aria-rowcount` and `aria-rowindex`.

Ask at the end: does a person really want to scroll through a million rows? Usually a good filter is the better answer.

## When something fails
- **Slow network**: show the old suggestions in grey instead of an empty list.
- **Error**: the field remains a normal search field. Suggestions are a help and never a condition.
- **Too slow on cheap phones**: measure INP with real users, separately by device class.

## Interview questions
**Where do you keep the cache, and how large?** In memory, by text, at most 100 entries, five minutes. Not in localStorage: prices and offers become old.

**How do you make it reusable for ten teams?** Logic and appearance separately: a hook with state, keyboard and roles, and each team draws it themselves. Few options, good defaults.

**How do you test it?** The logic with a clock that you control. The behaviour in the browser: type, arrow, Enter. One test in which answer 1 comes after answer 2.
