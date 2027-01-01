---
tags: ["streaming", "tool loop", "provider abstraction", "structured output"]
sources: [["AI SDK, agents overview", "https://ai-sdk.dev/docs/agents/overview"]]
---

**Vercel** offers a library for building AI interfaces, the **AI SDK**. It solves a problem that everybody has who builds a chat: how does an answer appear word by word, although each provider sends it in a different way?

## The problem
A language model needs perhaps 20 seconds for a long answer. Nobody wants to look at an empty page for that long. So the text is **streamed**, in many small pieces. But every provider has its own format, and the interface must be able to display half-finished sentences, tool calls and errors.

## The solution
There is one set of functions for all models. `generateText` returns a complete answer, `streamText` a stream. A `ToolLoopAgent` runs the loop of model and tools, by default for at most 20 steps. In the browser, ready-made hooks keep the list of messages up to date.

Two things are worth copying, even if you do not use the library: tools are described by a **schema**, so the inputs are checked **before** your code runs. And the model is specified in one line, so you can change it.

## What happens when the stream breaks
The answer has been running for 12 seconds, then Ann's train goes into a tunnel.

1. The server does not notice immediately. It continues to generate, and you pay for it.
2. Ann sees half a sentence. She presses "again". A second answer begins, and you pay twice.
3. If the answer had called a tool ("send the email"), it might happen twice.

A robust structure: the answer is generated **independently** of the connection and stored piece by piece under a number. The browser asks: "number 81, from piece 340 on". So it can continue after the tunnel, even on another device.

And if somebody really presses "stop", this must reach the **provider**, otherwise it continues to calculate.

**What you can copy**: one interface for all providers, and a schema for every tool. Then a change of model is a test and not a rebuild.

**What not**: relying on all models behaving the same just because the interface is the same. Prompts, tool use and limits differ. The library makes the change easy to **write**. Whether it is good is shown by your [evals](/lessons/evaluation-evals-llm-judges-rag-metrics).

## Interview questions
**Build a chat interface that streams and can use tools.** 1. The browser sends the message to **your** server and never directly to the provider, because the key must stay secret. 2. The server checks who is asking, whether they still have quota, and loads the history. 3. It calls the model and forwards the pieces, usually by **server-sent events**. 4. If the model wants a tool, the server checks the inputs, carries it out, and gives the result back. The interface shows "Searching for your order...". 5. For actions with consequences, a button appears: "Really cancel?" 6. At the end, the message is saved. 7. A stop button ends the request and also stops the model, because otherwise you continue to pay.

**Why streaming, if the total time stays the same?** Because waiting **feels** shorter. After half a second something appears, and you can already read or stop. The most important number is the time to the first word.

**What makes displaying it difficult?** Half-finished formatting, for example a table or code without an end. Many small updates per second: collect them for a few hundredths of a second. And scrolling: only follow automatically if the person is at the bottom.

**What happens if the connection breaks in the middle?** The server continues and saves the answer. When the person comes back, it loads the finished part.
