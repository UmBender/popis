#include "test.h"
#include "graphs/reroot-dp.cpp"

// order-sensitive monoid: concatenation of hashed words
struct Word {
    uint64_t hash, power;
    bool operator==(const Word &) const = default;
};
Word join(Word a, Word b) { return {a.hash * b.power + b.hash, a.power * b.power}; }
Word letter(uint64_t x) { return {x * 0x9e3779b97f4a7c15ULL + 1, 1000003}; }

template <class T, class Merge, class AddVertex, class AddEdge>
void compare(const vector<vector<int>> &g, Merge merge, T e, AddVertex addVertex, AddEdge addEdge) {
    auto dp = [&](auto &&self, int v, int p) -> T {
        T acc = e;
        for (int u : g[v])
            if (u != p) acc = merge(acc, addEdge(self(self, u, v), v, u));
        return addVertex(acc, v);
    };
    vector<T> got = reroot<T>(g, merge, e, addVertex, addEdge);
    CHECK(got.size() == g.size());
    for (int v = 0; v < (int)g.size(); v++) CHECK(got[v] == dp(dp, v, -1));
}

int main() {
    using P = pair<long long, long long>;
    for (int it = 0; it < 2000; it++) {
        int n = (int)test::rnd(0, 30);
        vector<vector<int>> g = test::rndTree(n);
        if (it % 2)
            for (int v = 0; v < n; v++)
                if (test::rnd(0, 4) == 0 && !g[v].empty()) {
                    int u = g[v].back();
                    g[v].pop_back();
                    g[u].erase(find(g[u].begin(), g[u].end(), v));
                }
        // sum of distances: (vertices, sum)
        compare(
            g, [](P a, P b) { return P{a.first + b.first, a.second + b.second}; }, P{0, 0},
            [](P a, int) { return P{a.first + 1, a.second}; },
            [](P x, int, int) { return P{x.first, x.first + x.second}; });
        // height
        compare(
            g, [](int a, int b) { return max(a, b); }, 0, [](int a, int) { return a; },
            [](int x, int, int) { return x + 1; });
        // hash of the rooted tree with its labels, neighbor order and edge ends
        compare(
            g, join, Word{0, 1}, [](Word a, int v) { return join(letter(v), a); },
            [](Word x, int v, int u) { return letter(x.hash ^ (uint64_t)(v * 64 + u)); });
    }
}
