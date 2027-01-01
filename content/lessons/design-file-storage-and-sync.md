---
tags: ["chunking", "deduplication", "metadata", "object storage"]
sources: [["Amazon S3: maximum object size 50 TB", "https://aws.amazon.com/about-aws/whats-new/2025/12/amazon-s3-maximum-object-size-50-tb"], ["Azure Architecture Center: valet key: upload directly", "https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key"]]
---

**The question.** Design Dropbox or Google Drive: upload files, keep them the same on several devices, share them, and see old versions.

## What we need
**Functions**
- Upload and download files, also very large ones.
- If a file changes on one device, it changes on the others.
- Share with others. Restore older versions.

**Qualities**
- A file must **never** get lost.
- Transfer only what has changed.
- An interrupted upload continues where it stopped.

## The numbers
10 million people with 10 GB each = **100 PB**. The files are huge, but the information about them is small: 1 KB each. With 1,000 files per person: 10 TB. So we store the two separately.

## The basic idea: cutting into pieces
Each file is cut into pieces of about 4 MB. For each piece, a **fingerprint** (a hash) is calculated from its content. The same content always gives the same fingerprint.

A file is then only a list: "report.pdf, version 3 = [a1, b7, c9]". This solves three problems at once: only new pieces are uploaded, an interrupted upload continues with the missing ones, and equal pieces are stored only once.

## The design

```diagram
c (0,1) Client
m (1,0) Files
d (2,0) Metadata
b (2,2) Pieces
n (1,1) Changes
e (1,2) Edge
c -> m
m -> d
c -> e
e -> b
m -> n
n -> c
```

**Uploading**
1. The program on the computer cuts the file and calculates the fingerprints.
2. It asks the server: "I have a1, b7, c9. Which ones are missing?" Answer: "c9."
3. It uploads c9 **directly** to the object storage, with a temporary signed address. Our servers do not have to pass on the data.
4. It reports: "Version 3 consists of a1, b7, c9 and is based on version 2."
5. The server checks that all pieces are there and that version 2 is still the newest. Then it stores version 3 in one transaction.

**The other devices**
1. They have an open connection and hear "something has changed".
2. They ask: "What is new since change 812?"
3. They fetch the new list and only the missing pieces.


## The interface and the data

### The interface

```wrap
POST /files/{id}/commit {base_version, block_hashes} → missing blocks
PUT /blocks/{hash}
GET /changes?cursor=…
```

### Data tables

```wrap
files(id, namespace_id, path, version, deleted)
versions(file_id, version, block_hashes)
blocks(hash PK, size, ref_count, location)
```

## Going deeper
**Cutting at the right place.** If you cut exactly every 4 MB and insert one letter at the beginning, all borders move and all pieces are new. With **content-defined chunking**, the content decides where to cut, for example wherever a calculated value ends with certain bits. Then only the piece around the change is new.

**First the pieces, then the version.** In the other order, a version could point to a piece that does not exist. The entry of the version is the moment from which everything counts.

**Cleaning up.** Pieces that no version uses any more are deleted, but only after some days, because an upload that is just running might need them.

## When something fails
- **A disk breaks**: each piece lies on several machines, or is stored with **erasure coding**. That means it is divided into parts and additional check parts, and can be rebuilt if some are missing, with only about 1.5 times the space.
- **The notification is lost**: devices also ask by themselves from time to time.

## Common wrong answers
- Uploading the entire file again after a small change.
- Last writer wins. Somebody loses an hour of work without a message.
- Hashing blocks without saying who may ask for a hash: then people can find out which files others have.

## Interview questions
**A 5 GB upload fails at 90 percent.** Nothing is lost. The 1,150 pieces that arrived stay. When it starts again, the program asks which ones are missing and sends only the remaining 130. As long as the version was not entered, nobody sees a half-finished file.

**Two devices change the same file offline.** Both began with version 2. The first one that comes online creates version 3. The second one says "based on version 2", but the newest is 3. The server refuses. The program then stores its file as "report (conflict copy of Ann).pdf". An additional file is annoying, but lost work is worse. We do not merge automatically, because we do not understand the content of most files.

**How do you share a folder?** With an entry "folder 12, group sales, may read". The check goes up through the parent folders. Links for others contain a long random text and can expire.

**Is storing equal pieces only once a danger?** Across different users, yes: by asking "do you already have this piece?" somebody could find out whether a certain file exists. So only do it within one account or company, or demand proof that the client really has the content.

## What is expected at each level

**Mid.** Metadata apart from content, blocks by hash, and upload of only what is missing.

**Senior.** Explains commit order, conflicts, the change journal, and garbage collection that never deletes a block still in use.

**Architect.** Weighs deduplication across customers against privacy, plans storage classes and cost, and moves namespaces between shards while people work.
