class Board {
    int n;
    vector<vector<int>> cells;
    vector<int> rows, cols;
    int down = 0, up = 0;                     // the two diagonals

public:
    int left;                                 // free places

    explicit Board(int n)
        : n(n), cells(n, vector<int>(n)), rows(n), cols(n), left(n * n) {}

    bool put(int r, int c, int sign) {        // sign is +1 or -1
        if (r < 0 || c < 0 || r >= n || c >= n || cells[r][c])
            throw invalid_argument("not possible");
        cells[r][c] = sign;
        left--;
        rows[r] += sign;
        cols[c] += sign;
        if (r == c) down += sign;
        if (r + c == n - 1) up += sign;
        int full = n * sign;                  // did this move win?
        return rows[r] == full || cols[c] == full || down == full || up == full;
    }
};

class Game {
    Board board;
    string first, second;
    int sign = 1;
    bool over = false;

    const string& player() const { return sign == 1 ? first : second; }

public:
    Game(int n, string a, string b) : board(n), first(a), second(b) {}

    string play(int r, int c) {
        if (over) return "The game is over";
        bool won;
        try {
            won = board.put(r, c, sign);
        } catch (const invalid_argument&) {
            return "Not possible";
        }
        if (won) {
            over = true;
            return player() + " wins";
        }
        if (board.left == 0) {
            over = true;
            return "A draw";
        }
        sign = -sign;
        return player() + " is next";
    }
};

// try it
int main() {
    Game g(3, "Ann", "Ben");
    vector<pair<int, int>> moves = {{0, 0}, {0, 0}, {1, 0}, {1, 1}, {2, 0}, {2, 2}, {0, 1}};
    for (auto [r, c] : moves) cout << g.play(r, c) << "\n";
}
