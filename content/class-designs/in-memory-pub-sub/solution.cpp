using Found = vector<pair<long, string>>;    // number and message

class Topic {
    size_t keep;                             // how many messages stay
    deque<string> messages;
    long first = 0;                          // number of the oldest one we still have
    map<string, long> bookmark;              // group -> next number to read
    mutex lock;

public:
    explicit Topic(size_t k) : keep(k) {}

    long publish(const string& message) {
        lock_guard<mutex> g(lock);
        messages.push_back(message);
        if (messages.size() > keep) {
            messages.pop_front();
            first++;
        }
        return first + (long)messages.size() - 1;
    }

    Found poll(const string& group, size_t count) {      // does not move the bookmark
        lock_guard<mutex> g(lock);
        long start = max(bookmark[group], first);
        Found out;
        for (size_t i = start - first; i < messages.size() && out.size() < count; i++)
            out.push_back({first + (long)i, messages[i]});
        return out;
    }

    void commit(const string& group, long number) {      // done up to this number
        lock_guard<mutex> g(lock);
        bookmark[group] = max(bookmark[group], number + 1);
    }
};

class Broker {
    size_t keep;
    map<string, unique_ptr<Topic>> topics;
    mutex lock;

    Topic& topic(const string& name) {
        lock_guard<mutex> g(lock);
        auto& t = topics[name];
        if (!t) t = make_unique<Topic>(keep);
        return *t;
    }

public:
    explicit Broker(size_t k = 1000) : keep(k) {}
    long publish(const string& name, const string& message) { return topic(name).publish(message); }
    Found poll(const string& name, const string& group, size_t count = 10) {
        return topic(name).poll(group, count);
    }
    void commit(const string& name, const string& group, long number) {
        topic(name).commit(group, number);
    }
};

// try it
void show(const Found& found) {
    string out;
    for (auto& [i, m] : found) out += (out.empty() ? "" : " ") + to_string(i) + ":" + m;
    cout << (out.empty() ? "nothing" : out) << "\n";
}

int main() {
    Broker b(3);
    for (string m : {"a", "b", "c"}) b.publish("orders", m);
    show(b.poll("orders", "mail", 2));
    show(b.poll("orders", "mail", 2));       // not confirmed, so it comes again
    b.commit("orders", "mail", 1);
    show(b.poll("orders", "mail", 2));
    b.publish("orders", "d");                // "a" is dropped
    show(b.poll("orders", "stats"));
    b.commit("orders", "stats", 3);
    show(b.poll("orders", "stats"));
}
