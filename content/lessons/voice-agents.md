---
tags: ["STT", "turn detection", "TTFT", "TTS", "barge-in"]
sources: [["Optimizing latency for conversational AI", "https://elevenlabs.io/blog/how-do-you-optimize-latency-for-conversational-ai"]]
---

A **voice agent** talks on the telephone or through a loudspeaker. The most difficult thing is not understanding, but **time**. In a conversation, people usually answer after about 0.2 seconds. After more than one second, it feels as if something is broken.

## The chain
1. **Speech to text**: writes down while the person is still speaking.
2. **Turn detection**: has the person finished, or are they only thinking?
3. **Language model**: decides what to say.
4. **Text to speech**: speaks.

Each part passes its result on **continuously**. The voice begins with the first sentence, while the model is still writing the third.

**Barge-in**: if the person interrupts, the agent must stop immediately, and remember only what was really heard.

There are also models that turn speech directly into speech. They are faster and keep the tone of voice, but they are harder to check and to control.

## 850 milliseconds, divided up
In a conversation, a pause of about 200 ms is normal. From about one second on, people ask "Hello?".

| Step | Time |
|---|---|
| Recognise that the person has finished | 250 ms |
| Finish the text recognition | 100 ms |
| First sentence of the model | 300 ms |
| First sound of the voice | 100 ms |
| Network, both ways | 100 ms |
| **Together** | **850 ms** |

The largest part is the first one, and there you have to choose: with 150 ms you interrupt people who are thinking. With 600 ms, the assistant seems slow. Better than a fixed time is a small model that also looks at the text: "My number is 0 7 9 ..." is certainly not finished.

**Interrupting, step by step.** The assistant says: "Your appointment is on Tuesday at 10, please bring ...". After "Tuesday", Ann says "No, wait".

1. Stop the sound within 100 ms, also what is already in the buffer.
2. Shorten the conversation in memory to what was really **heard**: "Your appointment is on Tuesday". Otherwise, the model believes that it has already said the rest.
3. Not every noise is an interruption. "Mhm" means: go on.

Step 2 is almost always forgotten and leads to conversations that miss each other.

## Interview questions
**Design a voice agent for the telephone of a medical practice.**

- **What it may do**: make, move and cancel appointments, give opening hours. What it may **not** do: medical advice.
- **Emergency**: with words such as "chest pain", it says the emergency number immediately and connects to a person.
- **Flow**: greeting (with the information that it is an AI), concern, name and date of birth to identify the patient, look for free times with a tool, offer two, **repeat and confirm**, book, send an SMS.
- **Tools**: free times, book, connect. The booking has a unique key, so that nothing is booked twice.
- **Handover**: at any time on request, and after two misunderstandings, with a short summary for the employee.
- **Measure**: share of completed requests, share of handovers, response time, and wrong bookings.
- **Data protection**: consent for recordings, short storage, encryption.

**How do you get the pause under one second?** Count for each part: turn detection 200 ms, the first words from the model 300 ms, the beginning of the voice 150 ms, the network 100 ms. This makes 750 ms. To get there: stream everything, a small and fast model, a short prompt with caching, computers close to the telephone provider. If a tool takes longer, let it say: "One moment, I am looking."

**How do you test it?** With recordings: accents, noise, interruptions, long numbers. Measure whether the **task** was completed and not only whether each word was right.
