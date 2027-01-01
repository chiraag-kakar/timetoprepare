using Place = pair<int, int>;
const vector<Place> LINES = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
const vector<Place> DIAGONALS = {{1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
const vector<Place> STAR = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}, {1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
const vector<Place> JUMPS = {{1, 2}, {2, 1}, {-1, 2}, {-2, 1}, {1, -2}, {2, -1}, {-1, -2}, {-2, -1}};

struct Board;

struct Piece {
    bool white;
    explicit Piece(bool w) : white(w) {}
    virtual vector<Place> reach(const Board& b, Place at) const = 0;   // where can it go?
    virtual bool isKing() const { return false; }
    virtual ~Piece() = default;
};

struct Board {
    map<Place, shared_ptr<Piece>> at;                                  // place -> piece

    const Piece* get(Place p) const {
        auto it = at.find(p);
        return it == at.end() ? nullptr : it->second.get();
    }
    static bool inside(Place p) {
        return p.first >= 0 && p.first < 8 && p.second >= 0 && p.second < 8;
    }
    bool reaches(Place a, Place b) const {
        auto places = get(a)->reach(*this, a);
        return find(places.begin(), places.end(), b) != places.end();
    }
    bool kingInDanger(bool white) const {
        Place king;
        for (auto& [p, x] : at) if (x->isKing() && x->white == white) king = p;
        for (auto& [p, x] : at) if (x->white != white && reaches(p, king)) return true;
        return false;
    }
};

struct Walker : Piece {                       // a list of directions, once or on and on
    const vector<Place>& ways;
    bool slides;
    Walker(bool w, const vector<Place>& d, bool s) : Piece(w), ways(d), slides(s) {}

    vector<Place> reach(const Board& b, Place at) const override {
        vector<Place> out;
        for (auto [dr, dc] : ways) {
            Place p{at.first + dr, at.second + dc};
            while (Board::inside(p)) {
                const Piece* other = b.get(p);
                if (!other || other->white != white) out.push_back(p);
                if (other || !slides) break;
                p = {p.first + dr, p.second + dc};
            }
        }
        return out;
    }
};

struct Slider : Walker { Slider(bool w, const vector<Place>& d) : Walker(w, d, true) {} };
struct Stepper : Walker { Stepper(bool w, const vector<Place>& d) : Walker(w, d, false) {} };
struct Rook : Slider { explicit Rook(bool w) : Slider(w, LINES) {} };
struct Bishop : Slider { explicit Bishop(bool w) : Slider(w, DIAGONALS) {} };
struct Queen : Slider { explicit Queen(bool w) : Slider(w, STAR) {} };
struct Knight : Stepper { explicit Knight(bool w) : Stepper(w, JUMPS) {} };
struct King : Stepper {
    explicit King(bool w) : Stepper(w, STAR) {}
    bool isKing() const override { return true; }
};

struct Pawn : Piece {                         // walks straight, takes sideways
    using Piece::Piece;
    vector<Place> reach(const Board& b, Place at) const override {
        auto [r, c] = at;
        int step = white ? 1 : -1, home = white ? 1 : 6;
        vector<Place> out;
        if (Board::inside({r + step, c}) && !b.get({r + step, c})) {
            out.push_back({r + step, c});
            if (r == home && !b.get({r + 2 * step, c})) out.push_back({r + 2 * step, c});
        }
        for (int side : {-1, 1}) {
            const Piece* other = b.get({r + step, c + side});
            if (other && other->white != white) out.push_back({r + step, c + side});
        }
        return out;
    }
};

struct Game {
    Board board;
    bool white = true;

    string move(Place a, Place b) {
        const Piece* piece = board.get(a);
        if (!piece || piece->white != white) return "Not your piece";
        if (!board.reaches(a, b)) return "It cannot go there";
        auto before = board.at;                          // small: at most 32 pointers
        bool taken = board.get(b) != nullptr;
        board.at[b] = board.at[a];                       // try it
        board.at.erase(a);
        if (board.kingInDanger(white)) {
            board.at = before;                           // take it back
            return "Your king would be in danger";
        }
        white = !white;
        return taken ? "Taken" : "Fine";
    }
};

// try it
int main() {
    Game g;
    g.board.at[{0, 4}] = make_shared<King>(true);
    g.board.at[{1, 4}] = make_shared<Rook>(true);
    g.board.at[{1, 0}] = make_shared<Pawn>(true);
    g.board.at[{7, 4}] = make_shared<Rook>(false);
    g.board.at[{7, 0}] = make_shared<King>(false);
    cout << g.move({7, 4}, {6, 4}) << "\n";
    cout << g.move({1, 4}, {2, 5}) << "\n";
    cout << g.move({1, 4}, {1, 7}) << "\n";
    cout << g.move({1, 0}, {3, 0}) << "\n";
    cout << g.move({7, 0}, {7, 1}) << "\n";
    cout << g.move({1, 4}, {7, 4}) << "\n";
}
