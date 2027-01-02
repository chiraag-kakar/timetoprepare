# Time to prepare

A study portal for mid-level, senior and staff engineering interviews: <https://timetoprepare.github.io>

It is a static site. Nothing is compiled: the browser loads the modules in `src` and the texts in `content` as they are. GitHub Actions publishes every push to `main` on GitHub Pages, if `npm run check` finds no mistake (`.github/workflows/publish.yml`).

```
npm start               the site at http://127.0.0.1:8123
npm run check           the quality gate: texts, links, order, and all tests of all problems (30 seconds)
npm run build           writes the folder dist with one file for each address, as it is published
npm run lint            code rules
npm run format          formatting
npm run preload         writes the list of modules into index.html, after an import changed
npm run test:browser    uses the site like a reader (needs Python, playwright and Chrome, and a running site)
npm run test:cpp        compiles all C++ solutions (needs g++)
```

## Where things are

| Folder | What |
|---|---|
| `content/catalog` | the index: lessons, problems, and `curriculum.json` with their order |
| `content/lessons`, `content/problems` | one text per page, and the tests of each problem |
| `content/class-designs`, `sql`, `toolkit`, `drills`, `mock-interviews` | programs, data sets and practice |
| `src/config.js` | choices: names, limits, defaults |
| `src/routes.js` | every address and the module that draws it |
| `src/pages` | one module per page. It exports `render(params, data)`, and `load(params)` if it needs data |
| `src/components` | parts that several pages use |
| `src/state` | what is stored in the browser: marks, plans, drafts, settings |
| `src/lib` | small tools without knowledge of this site: HTML, Markdown, dates, storage |
| `src/judge`, `src/sql` | run the reader's code in workers, and compare the answers |
| `tools`, `tests` | the quality gate and the tests |

Imports go in one direction: `pages` → `components` → `state` → `catalog` → `lib`.

## How to add something

**A lesson.** Write `content/lessons/<slug>.md`, add a line to `content/catalog/lessons.json`, and put the slug into a module in `curriculum.json`. That is all: lists, search, tests, tracker and neighbours follow.

**A problem.** Write `content/problems/<slug>/problem.md` and `tests.json`, add a line to `problems.json`, and put the slug into a group in `curriculum.json`. The C++ tests are generated.

**A module, track or area.** Only `curriculum.json`.

**A page.** A module in `src/pages` and a line in `src/routes.js`. With a title it appears in the search.

**A button.** `data-action="name"` in the markup, and `onClick({ name: button => … })` in the module that owns it.

## The content format

Files begin with a header of `name: value` lines, where each value is JSON. The text is Markdown with two additions:

- `[[name argument]]` on its own line calls a slot: `[[solution two-sum]]`, `[[template heap]]`, `[[class-design]]`, and in problems `[[cost O(n) | O(1)]]` and `[[example 1]]`.
- Fences with a name: ` ```diagram ` and ` ```classes ` are drawn, ` ```wrap ` breaks long lines. In problems, neighbouring `js`, `py` and `cpp` fences become one block with a language switch.

`tests.json` of a problem:

| Field | Meaning |
|---|---|
| `function`, `params`, `types`, `returns` | the signature, with C++ types |
| `mode` | how answers are compared: `any-order`, `any-order-nested`, `in-place`, `node-value`, `class`. Without it: exactly |
| `tests` | `[[arguments], expected]`. For classes: `[[methods, arguments], results]` |
| `large` | an expression for a large input of size `n`. The stored solution says what is right |
| `accepts` | a rule, if several answers are right |
| `script` | lines that call the solution, for problems that plain inputs cannot describe |
