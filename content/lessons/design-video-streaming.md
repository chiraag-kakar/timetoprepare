---
tags: ["transcoding", "adaptive bitrate", "HLS", "CDN"]
sources: [["MDN: live streaming web audio and video", "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Streaming"], ["MDN: live streaming of audio and video", "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/Live_streaming_web_audio_and_video"]]
---

**The question.** Design YouTube or Netflix: upload a video, convert it, and play it smoothly on any network.

## What we need
**Functions**
- Upload large videos.
- Convert them for all devices and connections.
- Play, pause, jump.

**Qualities**
- Start within two seconds.
- No interruptions, even on a train.
- Costs under control, because video is extremely much data.

## The numbers
- 1 million viewers at the same time · 5 megabits per second = **5 terabits per second**. No single data centre can manage this. So we need a CDN.
- One hour of video in five qualities: about 5 GB.
- 100,000 hours uploaded per day = 500 TB a day.

## The most important trick: small pieces in several qualities
Each video is cut into pieces of about 4 seconds. Each piece exists in several qualities, for example 240p, 480p, 720p and 1080p. A small text file, the **manifest**, lists all pieces.

The player loads one piece after the other and decides **each time** which quality suits. On the train in a tunnel, it takes 240p, and afterwards 1080p again. This is called **adaptive streaming**.

## The design

```diagram
u (0,0) Creator
s (1,0) Originals
t (2,0) Transcode
o (3,1) Pieces
e (1,1) CDN
v (0,2) Viewer
m (1,2) Info
u -> s
s -> t
t -> o
o -> e
e -> v
v -> m
```

**Uploading and converting**
1. The creator uploads the original directly to object storage, in parts, so that an interruption does no harm.
2. An event starts the processing. The video is divided into sections.
3. Hundreds of workers convert the sections at the same time into all qualities.
4. In parallel: preview pictures, subtitles, check for copyright and forbidden content.
5. When everything is ready, the manifest is written, and the video becomes visible.

**Playing**
1. The app asks for the video. The service checks the rights and returns the address of the manifest, with a signature that expires.
2. The player loads the manifest and the first pieces from the nearest CDN server.
3. If a piece is missing there, the CDN fetches it once from the storage and keeps it.


## The interface and the data

### The interface

```wrap
POST /uploads → signed URLs for parts
GET /videos/{id}/manifest
POST /playback-events (batches)
```

### Data tables

```wrap
videos(id, owner_id, state, duration)
renditions(video_id, codec, height, bitrate, prefix)
segments in object storage: video/rendition/number
```

## Going deeper
**How does the player choose the quality?** By two things: how fast the last pieces arrived, and how many seconds it has in reserve (**buffer**). It begins with low quality, so that it starts quickly. If the buffer is full, it goes up. If it falls below about 10 seconds, it goes down. Lower quality is less annoying than stopping.

**Making conversion cheaper.** Most videos are hardly watched. So only create the usual sizes at first. If a video becomes popular, calculate a more modern format that takes a lot of computing time but saves 30% of the data. This is worthwhile only with many viewers.

**Repeating without harm.** Each worker writes its result under a fixed name. If it crashes, another one does the same work again and overwrites it.

## When something fails
- **A big premiere at eight o'clock**: bring the pieces to the CDN servers the night before.
- **A CDN provider fails**: the player switches to a second one, whose address is also in the manifest.
- **A worker hangs**: after some minutes, its section goes back into the queue.

## Common wrong answers
- Sending video through the application servers.
- One quality for everybody.
- Forgetting that few videos get most of the views. This decides what belongs in the CDN.

## Interview questions
**What happens between upload and "ready to watch"?** The original is checked (is it really a video?), divided at suitable places, converted at the same time by many workers, checked for content, cut into pieces, and listed in the manifest. A tip: publish it as soon as the low qualities are ready, and add the higher ones a few minutes later.

**How do you save on CDN cost for rarely watched videos?** Most of the videos make up only a small part of the views. 1. Keep rare ones only in a few places and not everywhere. 2. Store fewer qualities. 3. A middle layer (**origin shield**) combines the requests of all CDN servers, so that the storage is asked only once. 4. Move old originals to cheaper storage. 5. At large sizes, use your own servers with the internet providers, as Netflix does.

**What changes for live streams?** You cannot prepare anything. The pieces become shorter (1 to 2 seconds), and conversion must be faster than real time. The delay is a few seconds. For video calls this is too much. They use a different method (WebRTC), which leaves out late data and does not wait for it.

**How do you count views?** Through events in a queue, summed up later. Only count if somebody has watched for a certain time, and filter out bots.

## What is expected at each level

**Mid.** Upload to object storage, encoding in the background, pieces through a CDN, several qualities.

**Senior.** Explains manifest, buffer rules, parallel encoding, signed addresses, and start time as the main measure.

**Architect.** Calculates cost of traffic, storage and encoding against each other, uses several CDNs, and has a plan for live events and rights by country.
