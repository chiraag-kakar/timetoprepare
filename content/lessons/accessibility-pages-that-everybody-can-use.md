---
sources: [["W3C: ARIA authoring practices", "https://www.w3.org/WAI/ARIA/apg/"], ["WCAG 2.2", "https://www.w3.org/TR/WCAG22/", "2023"]]
---

Some people use a screen reader, some only the keyboard, some enlarge everything to 200%. And everybody is affected sometimes: a broken arm, bright sunlight, a loud train.

## Rule 1: the right element
```
<div class="btn" onclick="save()">Save</div>      wrong
<button type="button">Save</button>               right
```
The `div` cannot be reached with the Tab key, does not react to Enter or Space, and a screen reader only says "Save", not that it is a button. The `button` brings all of this with it. **The first rule of ARIA is: do not use ARIA** if an element of HTML can do it.

## The five checks for every page

| Check | How | Good |
|---|---|---|
| Keyboard | put the mouse away, use only Tab, Enter, Esc, arrows | everything reachable, in a sensible order |
| Visible focus | look while tabbing | you always see where you are |
| Names | look into the accessibility tree of the browser | each field and each button with an icon has a name |
| Contrast | tool in the browser | text 4.5 : 1, large text 3 : 1 |
| Enlarged | zoom to 200% and 400% | nothing is cut off, no scrolling in two directions |

## Worked example: a dialog
What a person with a screen reader needs, and what does it:

1. When opening, the focus moves **into** the dialog. Otherwise they do not notice that something opened.
2. It is announced: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` with the heading.
3. Tab stays **inside**. The page behind it cannot be reached.
4. Esc closes it.
5. Afterwards, the focus returns **to the button** that opened it. Otherwise they are at the beginning of the page again.

`<dialog>` with `showModal()` gives you almost all of this. Use it instead of building it yourself.

## Say what has changed
Somebody presses "Add to cart". A small number at the top changes from 2 to 3. A person who sees it notices it, a blind person does not. So:

```
<p role="status">Added. 3 items in the cart.</p>
```
The element must already be on the page **before** the text changes. For errors in a form: connect the message to the field with `aria-describedby`, set `aria-invalid="true"`, and move the focus to the first field with an error.

## When something fails
**Red and green alone.** "Fields with an error are red." About 1 in 12 men cannot distinguish this well. Add a symbol and a text.

**The page changes without loading.** In an app with one page, nothing is announced after a click on a link. Set the title, and put the focus on the new heading.

**An infinite list.** With the keyboard, nobody ever reaches the footer. Offer a button "Load more".

## Interview questions
**How do you test it?** Automatic tools such as axe find perhaps a third to a half: missing names, contrast. The rest needs a person: once through with the keyboard, once with a screen reader (VoiceOver, NVDA). Put the automatic part into the build, and the manual part into the definition of "finished".

**A designer removes the frame around the focus because it is ugly. What do you say?** Without it, nobody can use the page with the keyboard. Suggest `:focus-visible`: it only appears when using the keyboard. And design a beautiful one together.

**How do you make an old product accessible?** First the three most important ways (login, search, buying). Then repair the shared components, because each correction there takes effect everywhere. Then a check in the build, so that nothing new gets worse.

**Is there a law?** In many countries, yes. In the EU, the European Accessibility Act has applied to many digital products and services since June 2025. The usual measure is WCAG, level AA.
