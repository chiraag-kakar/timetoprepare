class Email {                                     // a channel: send(user, text), true if it worked
  send(user, text) {
    console.log(`mail to ${user}: ${text}`);
    return true;
  }
}

class Sms {                                       // this one fails now and then
  constructor(failures) { this.failures = failures; }

  send(user, text) {
    if (this.failures > 0) {
      this.failures--;
      console.log("sms failed");
      return false;
    }
    console.log(`sms to ${user}: ${text.slice(0, 20)}`);
    return true;
  }
}

class Retry {                                     // is a channel, and has a channel
  constructor(inner, times) { Object.assign(this, { inner, times }); }

  send(user, text) {                              // in real life, wait a little longer each time
    for (let i = 0; i < this.times; i++) if (this.inner.send(user, text)) return true;
    return false;
  }
}

class Wishes {
  table = new Map();                              // "user kind" -> names of channels
  want(user, kind, ...channels) { this.table.set(`${user} ${kind}`, channels); }
  of(user, kind) { return this.table.get(`${user} ${kind}`) ?? []; }
}

class Notifier {
  constructor(channels, wishes) {
    Object.assign(this, { channels, wishes, done: new Set() });
  }

  send(event, user, kind, text) {
    const failed = [];
    for (const name of this.wishes.of(user, kind)) {
      const key = `${event} ${user} ${name}`;     // never twice on one channel
      if (this.done.has(key)) continue;
      if (this.channels[name].send(user, text)) this.done.add(key);
      else failed.push(name);
    }
    return failed;
  }
}

// try it
const wishes = new Wishes();
wishes.want("Ann", "parcel", "mail", "sms");
wishes.want("Ben", "parcel", "mail");
const n = new Notifier({ mail: new Email(), sms: new Retry(new Sms(3), 2) }, wishes);
console.log(n.send(1, "Ann", "parcel", "On its way").join(" "));
console.log(n.send(1, "Ann", "parcel", "On its way").length);
n.send(1, "Ben", "parcel", "On its way");
n.send(2, "Ben", "advert", "Buy more");
