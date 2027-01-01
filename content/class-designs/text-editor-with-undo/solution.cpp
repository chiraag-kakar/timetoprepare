struct Text {
    string s;
    void insert(size_t at, const string& piece) { s.insert(at, piece); }
    string remove(size_t at, size_t n) {          // gives back what was there
        string piece = s.substr(at, n);
        s.erase(at, n);
        return piece;
    }
};

struct Change {
    virtual void run(Text& text) = 0;             // "do" is a reserved word here
    virtual void undo(Text& text) = 0;
    virtual ~Change() = default;
};

struct Insert : Change {
    size_t at;
    string piece;
    Insert(size_t a, string p) : at(a), piece(move(p)) {}
    void run(Text& text) override { text.insert(at, piece); }
    void undo(Text& text) override { text.remove(at, piece.size()); }
};

struct Delete : Change {
    size_t at, n;
    string gone;
    Delete(size_t a, size_t n) : at(a), n(n) {}
    void run(Text& text) override { gone = text.remove(at, n); }      // remember it
    void undo(Text& text) override { text.insert(at, gone); }
};

struct Many : Change {                            // several changes, one undo
    vector<unique_ptr<Change>> changes;
    Many(unique_ptr<Change> a, unique_ptr<Change> b) {
        changes.push_back(move(a));
        changes.push_back(move(b));
    }
    void run(Text& text) override { for (auto& c : changes) c->run(text); }
    void undo(Text& text) override {
        for (auto c = changes.rbegin(); c != changes.rend(); ++c) (*c)->undo(text);
    }
};

class Editor {
    vector<unique_ptr<Change>> done, undone;

public:
    Text text;

    void run(unique_ptr<Change> change) {
        change->run(text);
        done.push_back(move(change));
        undone.clear();                           // a new change ends the redo
    }
    void undo() {
        if (done.empty()) return;
        done.back()->undo(text);
        undone.push_back(move(done.back()));
        done.pop_back();
    }
    void redo() {
        if (undone.empty()) return;
        undone.back()->run(text);
        done.push_back(move(undone.back()));
        undone.pop_back();
    }
};

// try it
int main() {
    Editor e;
    auto show = [&] { cout << (e.text.s.empty() ? "(empty)" : e.text.s) << "\n"; };
    e.run(make_unique<Insert>(0, "hello world")); show();
    e.run(make_unique<Delete>(5, 6)); show();
    e.undo(); show();
    e.redo(); show();
    e.run(make_unique<Many>(make_unique<Delete>(0, 1), make_unique<Insert>(0, "J"))); show();
    e.undo(); show();
    e.undo(); e.undo(); e.undo(); show();
    e.redo(); show();
    e.run(make_unique<Insert>(0, "> ")); e.redo(); show();
}
