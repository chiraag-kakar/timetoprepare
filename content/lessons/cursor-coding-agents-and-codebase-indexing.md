---
tags: ["Merkle tree", "embedding cache", "speculative edits", "semantic search"]
sources: [["Securely indexing large codebases", "https://cursor.com/blog/secure-codebase-indexing"]]
checked: "2026-12-31"
---

**Cursor** is a code editor with AI. To answer questions about a project with a million lines, it has to find the right places, and the index must stay up to date while you type.

## What has changed?
Each file gets a hash value, a kind of fingerprint. Each folder gets one from the fingerprints of its contents. This is called a **Merkle tree**. If the value at the very top is the same, nothing has changed. If it is different, you go down only into the folder that differs. So a change in one file among 50,000 is found in a few steps.

## How the index is built
Files are cut by the **structure of the code**, for example by functions, and not simply after a number of lines. For each piece, an embedding is calculated (a list of numbers that describes the meaning). The result is stored by content. If a piece has not changed, nothing has to be calculated.

In a team, copies of a project are almost the same. A new colleague can therefore begin with an existing index. By means of the fingerprints, they prove which files they really have, so nobody sees code that they are not allowed to see. According to the company, this reduced the time for the largest projects from hours to seconds.

## Fast editing
When a file is changed, most of it remains the same. So the old file serves as a guess that the large model only confirms (**speculative decoding**). In 2024, they reported about 1,000 tokens per second with this.

## The numbers behind it
The company has published measurements. The time until the first search is possible in a project:

| | Without reuse | With the index of a colleague |
|---|---|---|
| Typical (median) | 7.87 s | 0.5 s |
| Slowest 1% | 4 hours | 21 s |

The reason why it works: copies of the same project within a company are on average 92% the same.

The interesting part is the protection. Ann starts with Ben's index, but may not see a file that she does not have. So her program sends the hash values of all of her files. Results are only shown for content whose hash she can present. This is a **proof of possession**: whoever knows the hash has the file.

The tree for 50,000 files has about 3.2 MB of names and hashes. So only the parts that differ are transferred.

**What you can copy**: use content as the key. Then sharing, reusing and recognising changes are the same operation.

**What not**: a semantic index for a small project. A search for words with ripgrep needs milliseconds for 5,000 files and is always up to date.

## Interview questions
**Keep a search index of a large repository fresh, at low cost.** 1. Merkle tree on the computer and on the server, compare from the top. 2. Transfer only changed files. 3. Cut by syntax, and calculate a fingerprint for each piece. 4. Calculate embeddings only for unknown fingerprints. 5. Remove pieces that no longer exist. 6. For the current open file, use the local text directly and do not wait for the index. 7. Combine the search by meaning with an exact search, because names of functions must be found exactly.

**Why not simply give the entire project to the model?** A million lines are more than 10 million tokens. This does not fit, would be expensive, and the model would find things less well.

**What is the general lesson?** Before you make something faster, ask what has **not** changed. The cheapest work is the work you leave out.
