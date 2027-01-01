class Topic {
  constructor(keep) {
    this.keep = keep;                    // how many messages stay
    this.messages = [];
    this.first = 0;                      // number of the oldest one we still have
    this.bookmark = new Map();           // group -> next number to read
  }

  publish(message) {
    this.messages.push(message);
    if (this.messages.length > this.keep) {
      this.messages.shift();
      this.first++;
    }
    return this.first + this.messages.length - 1;
  }

  poll(group, count) {                   // reading does not move the bookmark
    const start = Math.max(this.bookmark.get(group) ?? 0, this.first);
    const i = start - this.first;
    return this.messages.slice(i, i + count).map((m, k) => [start + k, m]);
  }

  commit(group, number) {                // done with everything up to this number
    this.bookmark.set(group, Math.max(this.bookmark.get(group) ?? 0, number + 1));
  }
}

class Broker {
  constructor(keep = 1000) {
    this.keep = keep;
    this.topics = new Map();
  }

  topic(name) {
    if (!this.topics.has(name)) this.topics.set(name, new Topic(this.keep));
    return this.topics.get(name);
  }

  publish(name, message) { return this.topic(name).publish(message); }
  poll(name, group, count = 10) { return this.topic(name).poll(group, count); }
  commit(name, group, number) { this.topic(name).commit(group, number); }
}

// try it
const show = found => console.log(found.map(([i, m]) => `${i}:${m}`).join(" ") || "nothing");

const b = new Broker(3);
for (const m of ["a", "b", "c"]) b.publish("orders", m);
show(b.poll("orders", "mail", 2));
show(b.poll("orders", "mail", 2));       // not confirmed, so it comes again
b.commit("orders", "mail", 1);
show(b.poll("orders", "mail", 2));
b.publish("orders", "d");                // "a" is dropped
show(b.poll("orders", "stats"));
b.commit("orders", "stats", 3);
show(b.poll("orders", "stats"));
