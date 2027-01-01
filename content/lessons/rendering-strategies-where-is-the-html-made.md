---
sources: [["web.dev: rendering on the web", "https://web.dev/articles/rendering-on-the-web"]]
---

There are two questions about each page: **who sees it** (everybody the same, or each their own?) and **how fresh must it be?**

| Page | Same for all? | Fresh | Choice |
|---|---|---|---|
| Blog, help | yes | days | **static**, built in advance |
| Product page | almost | minutes | static, renewed after a time (ISR), price loaded separately |
| Search results | no | seconds | **server**, in pieces |
| Cart | no | now | server for the frame, browser for the content |
| Editor behind the login | no | now | **browser** |

## What the time is made of
A product page on a phone with 100 ms round trip:

| | Browser only (CSR) | Server (SSR) | Server in pieces | Static from a CDN |
|---|---|---|---|---|
| First byte | 50 ms | 450 ms | 80 ms | 40 ms |
| Something visible | 1,900 ms | 700 ms | 350 ms | 250 ms |
| Product visible | 2,600 ms | 700 ms | 700 ms | 250 ms |
| Clickable | 2,600 ms | 1,800 ms | 1,300 ms | 1,300 ms |

The numbers are an example. What they show: SSR alone improves **seeing**, not **clicking**. For this you need less JavaScript.

## Hydration, and how to have less of it
The server sends finished HTML. Then the browser loads the program, runs **every** component again and connects the clicks. During this time, the page looks finished and does not react.

- **Islands**: only the interactive parts are loaded (the gallery, the button). The rest stays plain HTML.
- **Server components**: components that never go to the browser. They can ask the database directly and cost 0 KB there. A click needs a client component (`"use client"`).
- **Selective hydration**: what somebody clicks on comes first.

Put the border as **low** as possible: not the entire product page is a client component, but only the button "Add to cart".

## In pieces (streaming)
```
<Header/>
<Product id={7}/>
<Suspense fallback={<ReviewsSkeleton/>}>
  <Reviews id={7}/>          // slow: 800 ms
</Suspense>
```
The server sends the header and the product immediately. The reviews follow over the same connection. Without `Suspense`, everybody would wait 800 ms for the slowest part. The placeholder has the **same height** as the content, otherwise the page jumps (CLS).

## When something fails
**Everybody sees Ann's name.** A page with personal content was stored in the CDN. For personal answers: `Cache-Control: private, no-store`. Best of all, the frame is public and the name is loaded separately.

**"Text does not match".** The server writes 14:00, the browser 19:30, because of the time zone. Format the time only in the browser, or send the time zone along.

**A waterfall.** Component A loads, then B inside it, then C: 3 · 200 ms. Start all requests at the top and at the same time.

## Interview questions
**Does everything need SSR for search engines?** Public pages: the content should be in the HTML. Pages behind a login: no.

**What is your first step for a slow page?** Measure with real users: is the first byte slow, the largest picture, or the click? Each has a different cure. SSR does not help against 2 MB of JavaScript.

**What do server components cost?** More load on the server, a new border in the mind (what runs where?), and dependence on a framework. For an internal tool with 50 users, it is not worth it.

**How do you renew static pages when a price changes?** The shop system sends an event, and exactly this page is invalidated. In addition, a time limit, in case the event is lost.
