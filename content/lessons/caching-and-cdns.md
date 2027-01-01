---
tags: ["cache-aside", "write-through", "TTL", "invalidation", "stampede"]
sources: [["MDN: HTTP caching", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching"]]
---

A **cache** is a copy of data in a place where you can reach it more quickly. A **CDN** (content delivery network) consists of servers in many cities that keep copies of your files close to the people who use them.

## Where copies can live
From near to far: in the **browser**, in the **CDN** in the next large city, in a **reverse proxy** in front of your servers, and in a **memory store** such as Redis next to the database. The nearer, the faster, but the harder it is to update.

With the header `Cache-Control`, your server says who may keep a copy and for how long. For files such as `app.js` there is a good trick: put a version into the name, `app.8f3a.js`, and allow it to be kept for a year. When the content changes, the name changes, and everybody automatically loads the new file.

## Three ways to use a cache
**Cache-aside**: the program asks the cache. If there is nothing, it asks the database and stores the answer in the cache. This is the most common way. The first request is always slow, and data may be a little old.

**Write-through**: every change is written to the cache and to the database at once. The cache is always fresh, but writing takes longer.

**Write-back**: the change is written only to the cache, and to the database later. This is very fast, but if the cache crashes, the change is lost.

## Why a few per cent make a big difference
If 90% of the requests are answered from the cache, 10% go to the database. With 99%, only 1% does. This is **ten times less** load.

## The stampede, second by second
The front page takes 2 seconds to calculate and is kept for 60 seconds. 500 requests arrive per second.

1. Second 60: the copy expires.
2. In the next 2 seconds, 1,000 requests find nothing and **all** calculate it themselves.
3. The database, used to one such query per minute, gets 1,000.
4. Now each one takes 40 seconds. In the meantime, 20,000 more arrive.

Three things help, and all three are cheap:
```
Cache-Control: public, s-maxage=60, stale-while-revalidate=300, stale-if-error=86400
```
- `stale-while-revalidate`: the old copy is delivered immediately, and **one** request fetches the new one in the background.
- `stale-if-error`: if your server is down, visitors see yesterday's page and not an error.
- Combine equal requests in the CDN (request coalescing).

**The dangerous one**: the CDN stores a page with "Hello Ann" and shows it to everybody. The key was only the address. Personal answers get `private, no-store`. Test it: log in, load the page, and open the same address in a private window.

## Interview questions
**Compare cache-aside, write-through and write-back.** See above. In short: cache-aside for most cases, write-through when readers must see fresh data, write-back when a very high write rate is more important than the last few seconds.

**A popular key expires and 10,000 requests hit the database at once. What do you do?** This is called a **cache stampede**. Let only **one** request load the new value, with a short lock, while the others wait or get the old value for a moment. You can also renew popular keys before they expire, and add a random part to the lifetimes, so that not everything expires at the same time.

**How do you invalidate a cache?** There are three ways: a limited lifetime (simple, a little old), deleting the key when the data changes (fresh, but you must not forget any place), or a new name for each version (perfect for files). Often you combine the first two. Then a forgotten deletion heals itself after some minutes.

**What does not belong into a CDN?** Personal data, such as an account page, unless the key contains the user and the time is very short. Otherwise somebody sees the page of somebody else.
