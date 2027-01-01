---
tags: ["turn-taking", "streaming TTS", "latency budget"]
sources: [["Optimizing latency for conversational AI", "https://elevenlabs.io/blog/how-do-you-optimize-latency-for-conversational-ai"]]
---

**ElevenLabs** builds voice agents: you talk on the phone, and a machine answers. The hardest part is not the voice, but a question that people solve unconsciously: **whose turn is it?**

## The parts
1. **Hearing**: speech becomes text.
2. **Turn-taking**: has the person finished?
3. **Thinking**: a language model writes the answer.
4. **Speaking**: text becomes speech.

If each part waited until the one before had completely finished, the delays would add up to several seconds. So everything overlaps. While the person is still speaking, it is already being transcribed. As soon as the first half-sentence of the answer exists, it is spoken.

## When has somebody finished?
Silence alone is not enough. "My number is... (pause) ...seventeen." If the machine interrupts here, it is annoying. So it judges the silence **and** the content: a sentence that is obviously incomplete gets more time.

By their own numbers, the transcription is ready about 150 ms after the end of the turn, and from about one second people begin to find it slow.

## The three ways in which a conversation breaks
1. **Too early**: the machine speaks during a pause for thought. People repeat themselves, speak louder, and hang up.
2. **Too late**: after a good second, they ask "Hello?". Now both speak at the same time.
3. **It does not stop**: the person interrupts, and the machine continues to read its paragraph.

Each has its own number. Measure them separately: share of interruptions by the machine, time from the last word to the first sound (p50 **and** p95), and time from the interruption to silence.

A tool that takes 3 seconds ruins the best value. Two ways out: say something true meanwhile ("I am looking up your order"), or start the query **before** the sentence is finished, if it is already clear what is meant.

**What you can copy**: let the stages overlap, and measure from the ear and not from the server.

**What not**: a voice for everything. Card numbers, addresses and lists of ten options are faster and safer on a screen. A good voice agent sends a link by message at this point. See [850 milliseconds, divided up](/lessons/voice-agents).

## Interview questions
**Where do the milliseconds go in a voice call?** An example: recognising the end 200 ms, transcription 150 ms, first words of the model 350 ms, first sound of the voice 100 ms, network and telephone 100 ms. Together 900 ms. The largest share is usually the time until the model's first word. Speaking is slower than writing, so only the **first** piece counts.

**How do you make it faster?** A smaller model. A short prompt, with a cached beginning. Servers near the user and near each other. Begin to think early, while the person is still speaking the last word, and discard it if they continue. If a tool takes longer, say something natural: "One moment, I am looking that up."

**The person interrupts the machine. What has to happen?** Stop speaking immediately, clear the buffer, cancel the model. And important: note in the history only what was really **heard** and not the entire planned answer.

**What do you test with voice?** Accents, background noise, names, numbers, email addresses and interruptions. Let important details be confirmed: "Was that seventeen, one seven?"
