# For AI assistants and new contributors

Read `README.md` first: structure, commands and how to add content.

- Never build HTML by joining strings. Use `html` from `src/lib/html.js`, which escapes every value.
- No listeners on single elements. Use `onClick`, `onInput` and `onChange` with a name.
- Page texts and lists belong in `content`, choices in `src/config.js`. Code does not know single lessons or problems.
- Everything that is stored in the browser goes through `stored()` in `src/state`. Changing a stored format needs a step in `migrate.js`, or readers lose their marks.
- A slug is an address and the key of the readers' marks. Do not change it.
- Names say what something is (`isCovered`, `minutes`). Comments say why.
- Before a commit: `npm run format`, `npm run lint`, `npm run check`. After a change of imports: `npm run preload`.
- House style of the texts: short sentences, simple English, numbers that are calculated, and no claims that were not checked.
