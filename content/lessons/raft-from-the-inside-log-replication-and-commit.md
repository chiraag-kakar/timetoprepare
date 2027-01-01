---
tags: ["term", "leader election", "log matching", "commit index", "ReadIndex"]
sources: [["The Raft paper", "https://raft.github.io/raft.pdf", "2014"]]
---

**Raft** makes sure that several servers keep exactly the same list of commands, even if some of them fail. You find the basics on the page about consensus. Here we look at the details that interviewers like to ask about.

## How an entry becomes final
1. The leader appends a command to its log.
2. It sends it to the others, together with the number and the **term** (election period) of the entry before it.
3. A follower checks: "Do I have exactly this previous entry?" If not, it refuses. The leader then goes back step by step until both agree, and from there on overwrites the log of the follower.
4. As soon as a **majority** has the entry, it is **committed**. Only now is it carried out.

With this check, the following is always true: if two logs have the same entry at the same place, everything before it is also the same.

## An election, with numbers
Five servers. Heartbeat every 50 ms, time limit between 150 and 300 ms at random.

1. 0 ms: leader S1 dies. S2 has entries up to 12, S3 up to 12, S4 up to 11, S5 up to 12.
2. 160 ms: S4 is the first to lose patience. Term 6. It asks for votes. S2, S3 and S5 **refuse**: their logs are longer.
3. 210 ms: S2 begins with term 7. S3, S4 and S5 agree: 4 of 5 votes.
4. 215 ms: S2 writes an empty entry with term 7. Once a majority has it, everything before it is final.

So the interruption lasts about 0.2 seconds. Why random? If all began at the same time, each would vote for itself, and nobody would win.

**Number of servers**: 3 survive one failure, 5 survive two. 4 are no better than 3, because the majority of 4 is 3.

## Interview questions
**A leader crashes after it has copied an entry to two of five servers (including itself). Is the entry safe?** No. Two of five are not a majority. Perhaps a server that has it becomes the new leader. Then it survives. But perhaps it is one that does not have it. Then it is overwritten. The client did not get a confirmation, so it must ask again. If it had been on three, every new leader would have it: a majority must vote for it, and at least one of these voters has the entry and would refuse a candidate with an older log.

**Why may a leader not commit entries of an earlier term just by counting the copies?** This is the most famous trap in Raft. An old entry can lie on a majority and still be overwritten, because another server with a **newer** last term can win the next election. So a leader only counts copies of entries from **its own** term. If one of these is committed, all entries before it are safe as well. This is why a new leader often begins by writing an empty entry.

**How do you answer a read that is guaranteed to be up to date?** The leader may already have been replaced without knowing it. **ReadIndex**: it notes how far it has committed, asks a majority "Am I still the leader?", and then answers. With a **lease**, it saves this question for a short time, but relies on the clocks.

**What happens if the network splits?** The side with the majority chooses a new leader and continues. The old leader on the smaller side can no longer commit anything. When it comes back, it gives up its unfinished entries.

**Why does the log not grow forever?** Each server stores a **snapshot** of its state from time to time and deletes the log before it.

**How does it scale?** One group does not. Divide the data into many ranges, each with its own Raft group.
