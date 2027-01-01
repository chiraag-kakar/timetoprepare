---
tags: ["LCP", "INP", "CLS", "bundle size", "lazy loading"]
sources: [["web.dev: Web Vitals", "https://web.dev/articles/vitals"]]
---

A page can load quickly according to the technician and still feel slow. The **Core Web Vitals** measure what people notice.

## The three numbers
- **LCP** (largest contentful paint): when is the most important thing visible, usually a large picture or heading? Good: at most **2.5 seconds**.
- **INP** (interaction to next paint): how quickly does the page react to a click? Good: at most **200 milliseconds**.
- **CLS** (cumulative layout shift): do things jump around while loading? You know this: you want to press a button, an advertisement loads, and you press on something else. Good: at most **0.1**.

What counts is the value of the 75th percentile of real visits. So three quarters of the visits must be at least this good. Measure on real phones, not only on your fast laptop.

## How to improve them
**LCP:** a faster answer from the server or a CDN. Load the most important picture with priority, and in the right size. Fewer styles and scripts that block. Create the HTML on the server.

**INP:** less JavaScript. Divide long tasks into pieces. Move calculations to a worker. Show a reaction immediately, and do the rest afterwards.

**CLS:** give pictures, videos and advertisements a fixed width and height. Never insert something above content that is already visible.

## From 4.1 to 1.9 seconds, step by step
The largest element of a shop page is the product picture. LCP 4.1 s on a middle-class phone. Divide it into its four parts:

| Part | Before | Action | After |
|---|---|---|---|
| Until the first byte | 0.8 s | HTML from the CDN | 0.2 s |
| Until the picture begins to load | 1.9 s | was only added by JavaScript: now directly in the HTML, `fetchpriority="high"` | 0.3 s |
| Loading the picture | 0.9 s | AVIF in the right size, 400 KB → 90 KB | 0.4 s |
| Until it is drawn | 0.5 s | a style sheet was blocking | 0.2 s |
| **Together** | **4.1 s** | | **1.1 s** |

Under good conditions, 1.1 s. For three quarters of the **real** visitors, 1.9 s. This is the number that counts, because it contains old phones and bad networks.

**The well-meant mistake**: `loading="lazy"` on **all** pictures. The most important one is then loaded only after the layout has been calculated, and LCP becomes worse by half a second. Lazy only for what lies below the first screen.

**CLS**: write `width` and `height` on every picture. The browser then reserves the space before the picture is there. For advertisements, reserve the height of the most frequent format.

## Interview questions
**The page has a bad LCP. How do you find the reason?** Divide the time into four parts: 1. How long until the first byte arrives? If long, look at the server, the cache, the CDN. 2. How long until the browser **discovers** the picture? If long, it is hidden in JavaScript or CSS. Put it into the HTML or use preload. 3. How long does loading take? If long, it is too large. Use modern formats such as WebP or AVIF. 4. How long until it is displayed? If long, scripts or fonts are blocking.

**How do you make a JavaScript bundle of 2 MB smaller?** 1. Look at what is in it with a bundle analyser. Often it is a few large libraries. 2. Replace or remove them. 3. Divide by page (**code splitting**), and load rare things such as an editor only when needed. 4. Import only what you use, so that the build tool can remove the rest (**tree shaking**). 5. Compress with Brotli. 6. Set a limit in the build, so that it does not grow back.

**Debounce or throttle?** **Debounce** waits until it is quiet: only search when somebody has stopped typing for 300 milliseconds. **Throttle** allows at most one call in a certain time: when scrolling, calculate at most every 100 milliseconds.

**What is the most important rule?** Measure first, then change one thing, then measure again.
