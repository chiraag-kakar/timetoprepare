---
tags: ["object storage", "DAG of jobs", "thumbnail"]
sources: [["Azure Architecture Center: pipes and filters", "https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters"]]
---

**The question.** Users upload photos and videos. Design the pipeline that checks, resizes and publishes them.

## What we need
- Upload quickly and confirm immediately.
- Create several sizes and formats.
- Check for viruses and forbidden content.
- The user sees the state: "is being processed".
- Continue to work if a step fails.

## The numbers
10 million photos a day = 115 per second, 500 at peak. 3 MB each = 30 TB a day. If all sizes of a photo take 1 second of computing: at peak 500 cores. Videos take much more: a 10-minute film can need an hour of computing time.

## The design

```diagram
a (0,0) App
o (1,0) Storage
q (2,0) Plan
w (3,0) Workers
d (2,1) State
c (1,1) CDN
a -> o
o -> q
q -> w
w -> d
w -> o
c -> o
a -> c
```

1. The app asks for permission and gets a **signed address**. It uploads the file directly to the object storage and not through our servers.
2. The storage reports "new file". This starts the processing.
3. **Check**: is it really a picture? How large? Read the details such as the date, and remove the location if the user wishes.
4. **At the same time**: create sizes (200, 800, 1600 pixels), check the content, recognise things for the search.
5. **Publish**: when the necessary steps are done, set the state to "ready". Now it is visible.
6. A CDN delivers it.

The steps form a small plan: some have to wait for others, some run at the same time.


## The interface and the data

### The interface

```wrap
POST /media → {id, upload_url}
GET /media/{id} → state and versions
webhook media.ready
```

### Data tables

```wrap
media(id, owner_id, state, source_key, checksum)
tasks(media_id, step, params_hash, state, attempts) unique (media_id, step, params_hash)
outputs(media_id, kind, key, bytes)
```

## Going deeper
**Repeating without harm.** Each step writes its result under a name made of the content and the setting: `a1b2/800.webp`. If it already exists, the step is done. After a crash you can simply start again.

**Files from strangers are dangerous.** A picture can be built so that it crashes the program, or a tiny file unpacks into 50,000 · 50,000 pixels and fills the memory. So: process in a closed environment (**sandbox**) without network access, with limits for time, memory and pixels. Do not trust the ending `.jpg`, but look at the first bytes.

**The length of the queue misleads.** 10 films are more work than 1,000 photos. Estimate the seconds of work, and add machines accordingly. Separate queues for photos and videos, so that a photo does not wait behind a film.

**All sizes immediately or only when needed?** The three usual sizes immediately. Rare ones only at the first request, and then keep them in the CDN.

## When something fails
- **One step keeps failing**: after three attempts, a separate queue, and the user sees "could not be processed".
- **The content check fails**: do not publish until it works again. The user sees "is being checked".
- **Machines are taken away** (cheap spot machines): the work goes back into the queue.

## Interview questions
**How does the user know that it is finished?** The app shows its own local copy of the picture immediately, so nobody has to wait. The real state comes through an open connection or by asking every few seconds.

**A new format saves 30% of the space. Do you convert the whole archive?** Calculate. 1 billion photos · 1 second = 280,000 hours of computing. This can be more expensive than the storage saved. Usually: new ones immediately, old ones when they are requested, the rest slowly with cheap machines at night.

**How do you find "photos of my dog"?** A model calculates an embedding for each picture and also for the text. You search for those that are close together, only within the person's own photos.

**How do you delete a photo?** Hide it immediately, delete all sizes and the CDN copies in the background, and the original after 30 days. The embedding and the recognised faces too.

## What is expected at each level

**Mid.** Upload directly to storage, a queue, workers, states the user can see.

**Senior.** Makes steps repeatable, limits bad files, splits large videos, and scales on work and not on count.

**Architect.** Decides what to do at once and what on first request, calculates storage against computing, and plans a new run over the whole archive.
