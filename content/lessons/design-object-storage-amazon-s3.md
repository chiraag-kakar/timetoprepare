---
tags: ["erasure coding", "durability", "metadata", "garbage collection"]
sources: [["Amazon S3: maximum object size 50 TB", "https://aws.amazon.com/about-aws/whats-new/2025/12/amazon-s3-maximum-object-size-50-tb", "2025"]]
---

**The question.** Design a store for objects from 1 byte to 5 TB, like Amazon S3 (which has allowed up to 50 TB since December 2025). It holds 100 PB, serves 100,000 requests a second, and promises 99.999999999% (eleven nines) durability. A read directly after a write shows the new object.

## What eleven nines means
Of 10 million objects, you may lose one every 10,000 years on average. Disks break constantly. So you have to store with spare parts and repair faster than new things break.

## The basic idea: two separate systems
- **Metadata**: "bucket photos, name cat.jpg, 2 MB, lies in block 812". Small, sorted, strictly correct.
- **Data**: the bytes themselves. Huge, simple, never changed.

It is like a library: the catalogue is separate from the shelves.

## The numbers
- 100 PB with an average of 1 MB = 100 billion objects.
- 500 bytes of metadata each = **50 TB**. So the catalogue alone has to be distributed over many machines.

## The design

```diagram
u (0,1) Client
g (1,1) Front
m (1,0) Metadata
p (2,1) Placement
d (3,1) Data nodes
r (3,2) Repair
c (2,0) Cleaner
u -> g
g -> m
g -> p
p -> d
r -> d
c -> m
p -> c
p -> r
```

**Storing**
1. The request reaches a front server, which checks the rights.
2. It asks the **placement**: which disks have room, in different racks and zones?
3. It divides the data into pieces and writes them there, and calculates a checksum.
4. Only when all are safe does it write the entry in the catalogue. **From this moment**, the object exists.
5. It answers "saved".

If it crashes before step 4, there are pieces that nobody knows. A cleaner removes them later.

**Reading**: look in the catalogue, fetch the pieces, check, deliver.

Because everything goes through the catalogue, and it is strictly correct for each key, a read directly after a write sees the new object.


## The interface and the data

### The interface

```wrap
PUT /{bucket}/{key}
GET /{bucket}/{key} with Range
GET /{bucket}?prefix&after&limit
POST ?uploads, PUT part, POST complete
DELETE
```

### Data tables

```wrap
object(bucket, key, version, size, checksum, etag, layout, created) PK (bucket, key, version desc)
chunk(id, volume, offset, length, crc)
upload(id, bucket, key, parts)
```

## A failure, step by step
Deleting is more dangerous than losing disks.

1. A job looks for pieces that no longer belong to any object, and deletes them.
2. It compares the list of pieces with the metadata, but reads the metadata from a copy that is 10 minutes behind.
3. All objects of the last 10 minutes look like orphans. Their pieces are deleted, on all disks at the same time.

Eleven nines protect against broken hardware and not against your own program. So: delete nothing that is younger than some days, first only mark it, delete after a further waiting time, and stop if today's amount is ten times higher than usual. And read the pieces back at random every day, compared with their check sums.

## Common wrong answers
- Storing small files as single files on disk. The list of files becomes the problem.
- Three copies as the only way, without calculating the price of erasure coding.
- Forgetting that disks lose data silently: who checks?

## Interview questions
**Three copies or erasure coding?** With three copies, 100 PB need 300 PB of disks. With **erasure coding 8+3**, you cut data into 8 pieces and calculate 3 additional ones. Any 8 of the 11 are enough to restore everything, so three may be lost, and you need only 137.5 PB. The price: more computing, and if a piece is missing, 8 others have to be read. So: copies for small and frequently read objects, erasure coding for large and rarely read ones.

**How do you list a bucket with a billion keys?** Listing needs **sorted** order. If you distributed the catalogue by hash, the order would be destroyed. So divide by ranges: server 1 has "a" to "f", server 2 "g" to "m". A list "everything beginning with 2026/05/" is then in one place. You get 1,000 and a marker for continuing. Ranges that are too busy are divided automatically.

**How does a 5 TB upload survive a broken line?** In parts (**multipart upload**). You begin an upload, send parts of, for example, 1 GB each, several at the same time, and each one is confirmed. If one fails, you repeat only this one. At the end you say "these 5,000 parts together make the object", and only then does it become visible.

**How do you find a bit that flipped two years ago?** Disks sometimes change data without saying so (**bit rot**). Each piece has a checksum. A program in the background slowly reads through everything, about once a month, and compares. If something is wrong, it rebuilds the piece from the others. It is also checked with each read.

**Where does the durability really come from?** From the **speed of repair**. If a disk with 10 TB fails, its pieces are distributed over hundreds of others. All of them help with rebuilding, so it takes under an hour and not days. In this short time, three more would have to fail for data to be lost.

## What is expected at each level

**Mid.** Separates names from content and uses copies and multipart uploads.

**Senior.** Explains erasure coding, repair time, ordered metadata and the commit order.

**Architect.** Works out durability and cost together, plans storage classes, tenants, and operations on ten thousand failing disks.
