struct Channel {
    virtual bool send(const string& user, const string& text) = 0;   // true if it worked
    virtual ~Channel() = default;
};

struct Email : Channel {
    bool send(const string& user, const string& text) override {
        cout << "mail to " << user << ": " << text << "\n";
        return true;
    }
};

struct Sms : Channel {                            // this one fails now and then
    int failures;
    explicit Sms(int f) : failures(f) {}
    bool send(const string& user, const string& text) override {
        if (failures > 0) {
            failures--;
            cout << "sms failed\n";
            return false;
        }
        cout << "sms to " << user << ": " << text.substr(0, 20) << "\n";
        return true;
    }
};

struct Retry : Channel {                          // is a channel, and has a channel
    unique_ptr<Channel> inner;
    int times;
    Retry(unique_ptr<Channel> c, int n) : inner(move(c)), times(n) {}
    bool send(const string& user, const string& text) override {
        for (int i = 0; i < times; i++)           // in real life, wait a little longer each time
            if (inner->send(user, text)) return true;
        return false;
    }
};

struct Wishes {
    map<pair<string, string>, vector<string>> table;     // user, kind -> names of channels

    void want(const string& user, const string& kind, vector<string> names) {
        table[{user, kind}] = move(names);
    }
    vector<string> of(const string& user, const string& kind) const {
        auto it = table.find({user, kind});
        return it == table.end() ? vector<string>{} : it->second;
    }
};

class Notifier {
    map<string, unique_ptr<Channel>> channels;
    Wishes wishes;
    set<tuple<int, string, string>> done;

public:
    Notifier(map<string, unique_ptr<Channel>> c, Wishes w) : channels(move(c)), wishes(move(w)) {}

    vector<string> send(int event, const string& user, const string& kind, const string& text) {
        vector<string> failed;
        for (auto& name : wishes.of(user, kind)) {
            if (done.count({event, user, name})) continue;       // never twice on one channel
            if (channels.at(name)->send(user, text)) done.insert({event, user, name});
            else failed.push_back(name);
        }
        return failed;
    }
};

// try it
int main() {
    Wishes wishes;
    wishes.want("Ann", "parcel", {"mail", "sms"});
    wishes.want("Ben", "parcel", {"mail"});
    map<string, unique_ptr<Channel>> channels;
    channels["mail"] = make_unique<Email>();
    channels["sms"] = make_unique<Retry>(make_unique<Sms>(3), 2);
    Notifier n(move(channels), wishes);
    for (auto& name : n.send(1, "Ann", "parcel", "On its way")) cout << name << "\n";
    cout << n.send(1, "Ann", "parcel", "On its way").size() << "\n";
    n.send(1, "Ben", "parcel", "On its way");
    n.send(2, "Ben", "advert", "Buy more");
}
