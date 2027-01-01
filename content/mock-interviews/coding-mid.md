---
title: "Coding interview, mid level"
level: "Mid"
summary: "Two problems in 45 minutes, with questions in between."
grading: [["Understanding", "asked useful questions, wrote an example"], ["Solution", "found a good way and explained why it is right"], ["Code", "runs, clear names, no mess"], ["Testing", "found own mistakes"], ["Speaking", "you always knew what was being thought"]]
---


## 3 min: Begin

**Interviewer:** “Tell me in one minute what you are working on. Then we write code together. Please think aloud.”

## 17 min: First problem

**Interviewer:** “You get a list of meetings with start and end. Join those that overlap.”

Do not say whether touching meetings overlap. Wait for the question. If after 5 minutes there is no idea, say: “Would it help if they were in some order?”

Problem: [Merge Intervals](/problems/merge-intervals).

## 20 min: Second problem

**Interviewer:** “Now each meeting needs a room. How many rooms are enough?”

If a solution with n² comes, say: “There are 100,000 meetings. Is that fast enough?”

Problem: [Meeting Rooms II](/problems/meeting-rooms-ii).

## 5 min: End

**Interviewer:** “Which tests would you write? And what would you ask me?”

## Notes for the interviewer

- Asked about touching meetings **before** writing.
- Said why sorting by start is right, in one sentence.
- Named time and memory without being asked.
- In the second problem, saw that only starts and ends matter.
- Tested with one meeting, with none, and with equal times.
