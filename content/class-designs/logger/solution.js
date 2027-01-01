const DEBUG = 0, INFO = 1, WARN = 2, ERROR = 3;
const NAMES = ["DEBUG", "INFO", "WARN", "ERROR"];

class Plain {                                 // a format: line(level, text)
  line(level, text) { return `${NAMES[level]} ${text}`; }
}

class Tagged {
  line(level, text) { return `level=${NAMES[level].toLowerCase()} msg=${text}`; }
}

class Sink {                                  // one place to write to
  constructor(level, form) {
    this.level = level;
    this.form = form;
  }
  take(level, text) {
    if (level >= this.level) this.write(this.form.line(level, text));
  }
}

class Console extends Sink {
  write(line) { console.log(line); }
}

class Memory extends Sink {                   // the last lines only
  constructor(level, form, size) {
    super(level, form);
    this.size = size;
    this.lines = [];
  }
  write(line) {
    this.lines.push(line);
    if (this.lines.length > this.size) this.lines.shift();
  }
}

class Logger {
  constructor(level, ...sinks) {
    this.level = level;
    this.sinks = sinks;
  }

  log(level, text) {
    if (level < this.level) return;           // the cheapest check comes first
    for (const sink of this.sinks) {
      try {
        sink.take(level, text);
      } catch {}                              // one broken sink stops nobody
    }
  }

  debug(text) { this.log(DEBUG, text); }
  info(text) { this.log(INFO, text); }
  warn(text) { this.log(WARN, text); }
  error(text) { this.log(ERROR, text); }
}

// try it
const memory = new Memory(INFO, new Tagged(), 2);
const log = new Logger(INFO, new Console(WARN, new Plain()), memory);
log.debug("not even looked at");
log.info("start");
log.warn("slow");
log.error("broken");
console.log(memory.lines.join("\n"));
