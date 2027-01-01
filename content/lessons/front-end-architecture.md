---
sources: [["MDN: using service workers", "https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers"], ["MDN: tree shaking", "https://developer.mozilla.org/en-US/docs/Glossary/Tree_shaking"]]
---

## What a bundler does
Your project consists of 3,000 files. Loading 3,000 files one after the other would take minutes. A **bundler** (Vite, Rollup, webpack, esbuild) turns them into a few.

1. **Follow** all `import`s from the beginning.
2. **Leave out** what nobody uses (tree shaking).
3. **Divide** by page, so that the first page does not load the settings (code splitting).
4. **Shrink**, and give each file a name with a hash: `app.8f3a.js`.

The hash is the reason why the file may be stored for a year: if the content changes, so does the name. Only `index.html` must always be fresh.

## Where do the 2 MB come from? An example

| Part | Size | What to do |
|---|---|---|
| date library with all languages | 300 KB | `Intl.DateTimeFormat`, already in the browser |
| `import _ from 'lodash'` | 70 KB | import the single function |
| chart library on the home page | 400 KB | load it only when the chart becomes visible |
| editor for administrators | 600 KB | a page of its own |
| the same library in two versions | 150 KB | settle on one |

Together 1.5 MB. Look at it with the visualiser of your bundler, and set a limit in the build: "more than 200 KB for the first page fails". Without this limit it is back after half a year.

**Why does tree shaking not remove it?** Because the bundler has to be sure that leaving it out changes nothing. A file that does something **while being imported** has to stay. `"sideEffects": false` in the package says: you may.

## Working without a network
A **service worker** is a small program between your page and the network. It can answer from a store.

| What | Strategy |
|---|---|
| files with a hash | store first, never ask |
| list of articles | store first, and update in the background |
| account balance | network first, otherwise "as of 10:42" |
| sending a form | into a queue, send later, with a key against doubling |

**The trap that everybody falls into once**: a new version is ready, but the old service worker keeps delivering the old one until **all** tabs are closed. Some people see last month's version. So show "A new version is there: reload", and build in an emergency switch: a service worker that deletes itself.

## Micro front ends
Five teams, one page. Each one wants to publish without waiting for the others.

| Way | For | Against |
|---|---|---|
| packages, one common release | simple, consistent | everybody waits for everybody |
| **by page**: `/shop` and `/account` are separate apps | clear border, hardly any new technology | switching loads anew |
| put together at runtime (module federation) | independent releases on **one** page | versions, size, difficult to trace errors |

Take the second one for as long as possible. The third is worth it from about five teams that really disturb each other. Its price: React loaded twice if you are not careful, a common design system that never fits exactly, and "who is responsible for this button?".

## Interview questions
**Monorepo or many?** A monorepo makes changes across several packages possible in one step, and everybody uses the same version. It needs tools that only build what has changed. For fewer than three teams, almost always the simpler way.

**Which files get which cache rule?** With a hash: `max-age=31536000, immutable`. `index.html`: `no-cache`, so ask every time. The service worker itself: `no-cache` as well.

**An old tab asks for `chunk.8f3a.js`, but after the release it no longer exists. What happens?** White page. So keep the old files for some days, and if loading fails, reload the page once.

**Do you still need a bundler with HTTP/2?** Yes. Many small files are cheaper than before, but the browser discovers imports only one level after another, and small files compress worse. During development, though, you can do without: that is why Vite starts so quickly.
