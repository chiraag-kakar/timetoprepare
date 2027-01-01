---
tags: ["DOM", "CSSOM", "layout", "paint", "hydration"]
sources: [["MDN: critical rendering path", "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path"]]
---

The server sends text: HTML, CSS and JavaScript. The browser turns it into a picture that you can click on. The way to it is called the **critical rendering path**.

## The steps
1. **HTML becomes the DOM**: a tree of all elements.
2. **CSS becomes the CSSOM**: a tree with all rules for the appearance.
3. Both together give the **render tree**. It contains only what is visible.
4. **Layout**: how large is everything, and where is it?
5. **Paint**: fill in colours, text and pictures.
6. **Compositing**: put the layers on top of each other.

If you later change the width of an element, the browser must begin again at step 4. This is expensive, because other elements may move. If you change only the colour, it begins at 5. If you change only `transform` or `opacity`, step 6 is often enough. So use these for animations.

## Scripts can block
If the browser meets a normal `<script>`, it stops reading the HTML, loads the script and runs it. It must do so, because the script could change the page. There are two solutions:

- `defer`: load in the background, run after the HTML has been read, in the right order. Good for your own scripts.
- `async`: load in the background, run as soon as it is there, in any order. Good for independent things such as statistics.

## Where is the HTML created?
- **CSR** (client-side rendering): the server sends an almost empty page and JavaScript, which builds everything. Simple, but the first view is slow.
- **SSR** (server-side rendering): the server builds the HTML for each request.
- **SSG** (static generation): the HTML is built once in advance and served from a CDN. Very fast, but the same for everybody.
- **Streaming**: the server sends the finished parts first and the slow ones later.

After SSR, you can see the page, but buttons do nothing yet. During **hydration**, JavaScript connects itself to the finished HTML. **React Server Components** run only on the server. Their code is never sent to the browser.

## Accessible from the beginning
The browser builds a second tree next to the DOM: the **accessibility tree**. Screen readers use it. A `<button>` appears there with its name and role, a `<div onclick>` as nothing at all. How to build this correctly is shown in [accessibility](/lessons/accessibility-pages-that-everybody-can-use). Which way of rendering fits which page is compared in [rendering strategies](/lessons/rendering-strategies-where-is-the-html-made).

## The page that calculates its layout 1,000 times
```
for (const el of items) {
  const w = box.offsetWidth;      // read: the browser must calculate the layout now
  el.style.width = w / 2 + 'px';  // write: the layout is invalid again
}
```
With 1,000 elements, the browser calculates the layout 1,000 times: about 400 ms in which nothing reacts. Better, first read everything, then write everything:
```
const w = box.offsetWidth;
for (const el of items) el.style.width = w / 2 + 'px';
```
Now it is calculated once: about 1 ms.

**What does a change cost?** For 60 pictures per second, you have 16.7 ms each.

| Change | Layout | Paint | Compositing |
|---|---|---|---|
| `width`, `top`, `font-size` | yes | yes | yes |
| `color`, `background` | no | yes | yes |
| `transform`, `opacity` | no | no | yes |

So move things with `transform` and not with `top`. In the developer tools, under "Performance", purple is layout and green is paint. A long purple bar with a warning is exactly the loop above.

## Interview questions
**What happens between receiving the HTML and seeing the page?** The six steps above. CSS blocks the display, and normal scripts block the reading.

**Which method for a shop, and which for a dashboard?** Shop: product pages with SSG or SSR, because search engines and a fast first view are important. Dashboard behind a login: CSR is fine, because nobody searches for it and the data is personal.

**Why does a script in the head block the display?** Because the browser stops reading the HTML until it has loaded and run. Use `defer`.

**What is a hydration mismatch?** The server and the browser have created different HTML, for example because of the current time or a random number. The framework then has to throw work away and build it again.
