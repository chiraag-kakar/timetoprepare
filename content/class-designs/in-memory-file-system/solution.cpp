struct Node {
    string name;
    explicit Node(string n) : name(move(n)) {}
    virtual size_t size() const = 0;
    virtual ~Node() = default;
};

struct File : Node {
    string text;
    File(string n, string t) : Node(move(n)), text(move(t)) {}
    size_t size() const override { return text.size(); }
};

struct Folder : Node {
    map<string, unique_ptr<Node>> children;
    using Node::Node;
    size_t size() const override {                // it does not care what they are
        size_t sum = 0;
        for (auto& [name, child] : children) sum += child->size();
        return sum;
    }
};

class FileSystem {
    Folder root{""};

    static vector<string> split(const string& path) {
        vector<string> parts;
        stringstream in(path);
        for (string part; getline(in, part, '/');) if (!part.empty()) parts.push_back(part);
        return parts;
    }
    static Folder& asFolder(Node& node) {
        if (auto* folder = dynamic_cast<Folder*>(&node)) return *folder;
        throw runtime_error(node.name + " is a file");
    }

    Node& walk(const vector<string>& parts, bool create = false) {   // follows a path
        Node* node = &root;
        for (auto& name : parts) {
            auto& children = asFolder(*node).children;
            if (!children.count(name)) {
                if (!create) throw runtime_error(name + " is not there");
                children[name] = make_unique<Folder>(name);
            }
            node = children[name].get();
        }
        return *node;
    }
    Folder& parent(vector<string> parts, string& name, bool create = false) {
        if (parts.empty()) throw runtime_error("that is the root");
        name = parts.back();
        parts.pop_back();
        return asFolder(walk(parts, create));
    }

public:
    void write(const string& path, const string& text) {
        string name;
        Folder& folder = parent(split(path), name, true);
        auto it = folder.children.find(name);
        if (it != folder.children.end() && dynamic_cast<Folder*>(it->second.get()))
            throw runtime_error(name + " is a folder");
        folder.children[name] = make_unique<File>(name, text);
    }
    string read(const string& path) {
        Node& node = walk(split(path));
        if (auto* file = dynamic_cast<File*>(&node)) return file->text;
        throw runtime_error(node.name + " is a folder");
    }
    vector<string> list(const string& path) {
        Node& node = walk(split(path));
        auto* folder = dynamic_cast<Folder*>(&node);
        if (!folder) return {node.name};
        vector<string> out;
        for (auto& [name, child] : folder->children) out.push_back(name);
        return out;
    }
    size_t size(const string& path) { return walk(split(path)).size(); }

    void remove(const string& path) {
        string name;
        Folder& folder = parent(split(path), name);
        if (!folder.children.erase(name)) throw runtime_error(name + " is not there");
    }
};

// try it
int main() {
    FileSystem fs;
    fs.write("/home/ann/notes", "milk, eggs");
    fs.write("/home/ann/work/plan", "rest");
    fs.write("/home/ben/song", "la la");
    string line;
    for (auto& name : fs.list("/home/ann")) line += (line.empty() ? "" : " ") + name;
    cout << line << "\n";
    cout << fs.read("/home/ann/notes") << "\n";
    cout << fs.size("/home/ann") << " " << fs.size("/") << "\n";
    fs.remove("/home/ann/work");
    cout << fs.size("/") << "\n";
    for (string path : {"/home/ann/work/plan", "/home/ann/notes/x"}) {
        try {
            fs.read(path);
        } catch (const runtime_error& e) {
            cout << e.what() << "\n";
        }
    }
}
