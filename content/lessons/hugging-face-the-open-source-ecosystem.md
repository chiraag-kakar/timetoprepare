---
tags: ["model hub", "transformers", "datasets", "PEFT", "safetensors"]
sources: [["Hugging Face documentation", "https://huggingface.co/docs"]]
---

**Hugging Face** is to AI models what GitHub is to code: a place where people publish models, data sets and small demos. If you want to use a model without training your own, you usually begin here.

## What is there
Each model has a **model card**: what it is intended for, what it was trained with, its licence and its limits.

The most important libraries:

- `transformers`: load and run models
- `datasets`: load data
- `peft`: fine-tune cheaply (LoRA)
- `trl`: train with people's preferences
- `accelerate`: spread work over several graphics cards

**Safetensors** is a file format that contains only numbers. Older formats could carry out hidden code when opened. This is a real danger with files from strangers.

If you want to serve many people, do not use a simple script but an **inference server** such as vLLM. It handles many requests at the same time.

## Before you use a model from the internet: six questions
1. **Licence**: may you earn money with it? "Open" does not always mean this.
2. **File format**: safetensors, yes. A `pickle` file can run any code when it is loaded.
3. **Does it want to run its own code?** `trust_remote_code=True` carries out a stranger's Python on your machine. Read it first, and fix the version by its commit hash.
4. **Who** has published it? The original, or somebody's copy with a similar name?
5. **What was it tested with?** Marks in public tests say little about your task. Test 50 of your own cases.
6. **Size**: parameters · bytes per number = memory. 8 billion · 2 bytes = 16 GB, plus space for the KV cache.

Store the model in your own storage. A model that is deleted or changed tomorrow must not stop your service.

**What you can copy**: the model card for your **own** models. Purpose, data, limits, date. In a year, nobody will remember.

**What not**: always taking the newest from the top of the list. A model that is half a year old, with a good inference server and known weaknesses, is often the better choice for operation.

## Interview questions
**You must classify German support tickets, on your own servers. Where do you start?** 1. Define the categories, and have 300 to 500 tickets labelled by people. Two people label the same part. If they disagree often, the categories are unclear. 2. Simplest start: a multilingual **embedding model** and a small classifier on top. This runs on a normal processor. 3. Search the hub for models that know German, have a suitable licence and are widely used. 4. Compare: the simple version, a small fine-tuned model such as a BERT for German, and a general language model with instructions. 5. Decide by accuracy per category, speed and cost. 6. If the model is uncertain, a person decides, and this becomes new training data.

**What do you check before you use a model?** The licence (is commercial use allowed?), who published it, the languages, the size, the file format, and your **own** test cases. Rankings on the web measure tasks that are not yours.

**When is a small model better than a large one?** For clearly limited tasks: sorting, finding, extracting. It often reaches the same quality, costs perhaps a hundredth, answers in milliseconds, and the data stays with you.

**How much memory does a model need?** Number of parameters times bytes per parameter. 7 billion with 2 bytes each are 14 GB, with 4 bits about 3.5 GB. In addition, there is room for the KV cache.
